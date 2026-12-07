import {voiceAssets,voiceCacheName} from './warm-voice-model.js';

export async function isWarmVoiceCached() {
  try {
    if (!(await globalThis.caches?.has(voiceCacheName))) return false;
    const cache = await globalThis.caches.open(voiceCacheName);
    const hits = await Promise.all(voiceAssets.map(({url})=>cache.match(url)));
    return hits.every(Boolean);
  } catch {
    return false;
  }
}

export async function playWarmVoice(text,{signal,onStatus,onStart,onEnd}={}) {
  const AudioContext = globalThis.AudioContext??globalThis.webkitAudioContext;
  if (!AudioContext||!globalThis.Worker) throw Error('이 브라우저에서 따뜻한 음성을 재생할 수 없어요.');
  signal?.throwIfAborted();
  const audio = new AudioContext();
  let worker;
  try {
    // Unlock Web Audio during the user's click, before the worker starts a download.
    await audio.resume();
    signal?.throwIfAborted();
    worker = new Worker(new URL('./warm-voice-worker.js',import.meta.url),{type:'module'});
    onStatus?.('따뜻한 목소리를 준비하고 있어요.');

    await new Promise((resolve,reject)=>{
      const active = new Set();
      let cursor = 0;
      let started = false;
      let generated = false;
      const abort = ()=>{
        for (const source of active) source.stop();
        reject(signal.reason??new DOMException('음성 재생을 중지했어요.','AbortError'));
      };
      const endIfComplete = ()=>{
        if (!generated||active.size) return;
        signal?.removeEventListener('abort',abort);
        resolve();
      };
      signal?.addEventListener('abort',abort,{once:true});
      worker.onmessage = ({data})=>{
        if (signal?.aborted) return;
        switch (data.type) {
          case 'download':
            onStatus?.('음성 파일을 준비하고 있어요 · '+data.percent+'%');
            break;
          case 'synthesize':
            onStatus?.('적어 준 장점을 목소리로 준비하고 있어요.');
            break;
          case 'audio': {
            if (!data.samples?.length) break;
            const buffer = audio.createBuffer(1,data.samples.length,data.sampleRate);
            buffer.copyToChannel(data.samples,0);
            const source = audio.createBufferSource();
            source.buffer = buffer;
            source.connect(audio.destination);
            active.add(source);
            source.onended = ()=>{
              active.delete(source);
              endIfComplete();
            };
            const start = Math.max(cursor,audio.currentTime+0.035);
            cursor = start+buffer.duration+0.28;
            source.start(start);
            if (!started) {
              started = true;
              onStart?.();
            }
            break;
          }
          case 'done':
            generated = true;
            if (!started) {
              signal?.removeEventListener('abort',abort);
              reject(Error('재생할 음성을 만들지 못했어요.'));
              break;
            }
            endIfComplete();
            break;
          case 'error':
            signal?.removeEventListener('abort',abort);
            reject(Error(data.message));
            break;
        }
      };
      worker.onerror = ()=>{
        signal?.removeEventListener('abort',abort);
        reject(Error('따뜻한 음성을 이 브라우저에서 준비하지 못했어요.'));
      };
      worker.postMessage(text);
    });
    signal?.throwIfAborted();
    onEnd?.();
  } finally {
    worker?.terminate();
    await audio.close().catch(()=>{});
  }
}
