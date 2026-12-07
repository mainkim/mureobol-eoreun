// The Supertonic inference stages follow Supertone's MIT-licensed web example.
// See warm-voice-LICENSE for attribution and the model license.
import {voiceAssets,voiceCacheName} from './warm-voice-model.js';

const runtimeRoot = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.24.3/dist/';
const modelBytes = voiceAssets.reduce((total,asset)=>total+asset.bytes,0);
const denoisingSteps = 8;
const speed = 0.96;
const receive = message=>self.postMessage(message);

async function loadAssets() {
  let bytesLoaded = 0;
  const cache = await self.caches?.open(voiceCacheName).catch(()=>undefined);
  let lastProgress = -1;
  function update(increment) {
    bytesLoaded += increment;
    const percent = Math.min(100,Math.floor(bytesLoaded/modelBytes*100));
    if (percent!==lastProgress) receive({type:'download',percent});
    lastProgress = percent;
  }
  const assetBytes = async({url,bytes})=>{
    const cached = await cache?.match(url);
    if (cached) {
      const data = new Uint8Array(await cached.arrayBuffer());
      if (data.length===bytes) {
        update(bytes);
        return data;
      }
    }
    const response = await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'});
    if (!response.ok||!response.body) throw Error('음성 모델을 내려받지 못했어요.');
    const reader = response.body.getReader();
    const data = new Uint8Array(bytes);
    let offset = 0;
    while (true) {
      const {value,done} = await reader.read();
      if (done) break;
      data.set(value,offset);
      offset += value.length;
      update(value.length);
    }
    if (offset!==bytes) throw Error('음성 모델 파일이 완전하지 않아요.');
    try {
      await cache?.put(url,new Response(data));
    } catch {
      // Small/private browser caches can still use the downloaded copy for this visit.
    }
    return data;
  };

  const runtimeUrl = runtimeRoot+'ort.wasm.min.mjs';
  const ort = await import(/* @vite-ignore */ runtimeUrl);
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = runtimeRoot;
  const decoder = new TextDecoder();
  const options = {executionProviders:['wasm'],graphOptimizationLevel:'all'};
  const json = async asset=>JSON.parse(decoder.decode(await assetBytes(asset)));
  const session = async asset=>ort.InferenceSession.create(await assetBytes(asset),options);
  const [config,indexer,style] = await Promise.all(voiceAssets.slice(0,3).map(json));
  // Load sequentially to avoid allocating all the model buffers at once.
  const models = [];
  for (const asset of voiceAssets.slice(3)) models.push(await session(asset));
  return {ort,config,indexer,style,models};
}

function sentences(text) {
  const normalized = text.replace(/[“”‘’]/g,'').replace(/[\p{Extended_Pictographic}\uFE0F]/gu,'');
  return normalized.split(/\n+|(?<=[.!?。])\s+/).flatMap(part=>{
    const remaining = part.trim();
    if (!remaining) return [];
    if (remaining.length<=110) return [remaining];
    return remaining.match(/.{1,110}(?:\s|$)|.{1,110}/g)??[];
  }).map(part=>/[.!?。…]$/.test(part)?part:part+'.');
}

async function synthesize(resources,line) {
  const {ort,config,indexer,style,models} = resources;
  const [predict,encode,estimate,vocode] = models;
  const input = '<ko>'+line.normalize('NFKD')+'</ko>';
  const tokenValues = Array.from(input,char=>BigInt(indexer[char.codePointAt(0)]??-1));
  const tensor = (values,dims)=>new ort.Tensor('float32',values,dims);
  const factor = config.ttl.chunk_compress_factor;
  const sampleRate = config.ae.sample_rate;
  const tokens = new ort.Tensor('int64',BigInt64Array.from(tokenValues),[1,tokenValues.length]);
  const textMask = tensor(new Float32Array(tokenValues.length).fill(1),[1,1,tokenValues.length]);
  const styleDP = tensor(Float32Array.from(style.style_dp.data.flat(Infinity)),style.style_dp.dims);
  const styleTTL = tensor(Float32Array.from(style.style_ttl.data.flat(Infinity)),style.style_ttl.dims);
  const {duration} = await predict.run({text_ids:tokens,text_mask:textMask,style_dp:styleDP});
  const {text_emb:textEmbedding} = await encode.run({text_ids:tokens,text_mask:textMask,style_ttl:styleTTL});
  const sampleCount = Math.ceil(duration.data[0]*sampleRate/speed);
  if (!Number.isFinite(sampleCount)||sampleCount<1||sampleCount>sampleRate*45) {
    throw Error('긴 문장을 음성으로 준비하지 못했어요.');
  }
  const latentLength = Math.ceil(sampleCount/(config.ae.base_chunk_size*factor));
  const latentDimensions = [1,config.ttl.latent_dim*factor,latentLength];
  const noise = Float32Array.from({length:latentDimensions[1]*latentLength},()=>{
    return Math.sqrt(-2*Math.log(Math.max(0.0001,Math.random())))*Math.cos(2*Math.PI*Math.random());
  });
  let latent = tensor(noise,latentDimensions);
  const latentMask = tensor(new Float32Array(latentLength).fill(1),[1,1,latentLength]);
  const stepCount = tensor(Float32Array.of(denoisingSteps),[1]);
  for (let step=0;step<denoisingSteps;step++) {
    const currentStep = tensor(Float32Array.of(step),[1]);
    const {denoised_latent:denoised} = await estimate.run({
      noisy_latent:latent,text_emb:textEmbedding,style_ttl:styleTTL,latent_mask:latentMask,
      text_mask:textMask,current_step:currentStep,total_step:stepCount,
    });
    currentStep.dispose();
    latent.dispose();
    latent = denoised;
  }
  const {wav_tts:waveform} = await vocode.run({latent});
  const samples = waveform.data.slice(0,sampleCount);
  for (const release of [tokens,textMask,styleDP,styleTTL,duration,textEmbedding,latent,latentMask,stepCount,waveform]) {
    release.dispose();
  }
  return {samples,sampleRate};
}

self.onmessage = async({data:text})=>{
  try {
    const resources = await loadAssets();
    receive({type:'synthesize'});
    for (const line of sentences(text)) {
      const {samples,sampleRate} = await synthesize(resources,line);
      self.postMessage({type:'audio',samples,sampleRate},[samples.buffer]);
    }
    receive({type:'done'});
  } catch (error) {
    receive({type:'error',message:error.message});
  }
};
