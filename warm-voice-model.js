const original = 'https://huggingface.co/supertone-oss-archive/supertonic-3/resolve/aafc6e32416a594460b32413efc49d7fe4ce6d46/';
const quantized = 'https://huggingface.co/csukuangfj2/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/resolve/cca5a0e6c96e1d2c720986bf7e75fcc81dee3ae4/';

export const voiceAssets = [
  {url: original+'onnx/tts.json', bytes: 8_253},
  {url: original+'onnx/unicode_indexer.json', bytes: 277_676},
  {url: original+'voice_styles/F2.json', bytes: 292_423},
  {url: quantized+'duration_predictor.int8.onnx', bytes: 3_700_147},
  {url: quantized+'text_encoder.int8.onnx', bytes: 36_416_150},
  {url: quantized+'vector_estimator.int8.onnx', bytes: 78_400_833},
  {url: quantized+'vocoder.int8.onnx', bytes: 25_991_073},
];
export const voiceCacheName = 'mureobol-eoreun.supertonic-3-ko-v1';
