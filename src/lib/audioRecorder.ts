/**
 * Captures microphone audio via Web Audio API and encodes it into
 * 16 kHz, 16-bit, single-channel (mono) PCM WAV base64 format,
 * matching the exact specification for Wispr Flow's Voice Interface API:
 * POST https://platform-api.wisprflow.ai/api/v1/dash/api
 */

export interface WavRecordingSession {
  stop: () => Promise<{ base64Wav: string; durationMs: number; peakLevel: number }>;
  getFrequencyLevels: () => number[];
  cancel: () => void;
}

function downsampleBuffer(
  buffer: Float32Array,
  inputSampleRate: number,
  targetSampleRate: number
): Float32Array {
  if (targetSampleRate === inputSampleRate) {
    return buffer;
  }
  const sampleRateRatio = inputSampleRate / targetSampleRate;
  const newLength = Math.round(buffer.length / sampleRateRatio);
  const result = new Float32Array(newLength);
  let offsetResult = 0;
  let offsetBuffer = 0;

  while (offsetResult < result.length) {
    const nextOffsetBuffer = Math.round((offsetResult + 1) * sampleRateRatio);
    let accum = 0;
    let count = 0;
    for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i++) {
      accum += buffer[i];
      count++;
    }
    result[offsetResult] = count > 0 ? accum / count : 0;
    offsetResult++;
    offsetBuffer = nextOffsetBuffer;
  }
  return result;
}

function encodeMono16BitWav(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk length
  view.setUint16(20, 1, true); // PCM format = 1
  view.setUint16(22, 1, true); // Mono = 1 channel
  view.setUint32(24, sampleRate, true); // 16000 Hz
  view.setUint32(28, sampleRate * 2, true); // ByteRate = sampleRate * blockAlign
  view.setUint16(32, 2, true); // BlockAlign = 2 bytes
  view.setUint16(34, 16, true); // 16-bit PCM
  writeString(36, "data");
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
  }

  return buffer;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

export async function startWavRecordingSession(): Promise<WavRecordingSession> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      channelCount: 1,
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  });

  const audioCtx = new AudioContext();
  const inputSampleRate = audioCtx.sampleRate;
  const source = audioCtx.createMediaStreamSource(stream);
  const analyser = audioCtx.createAnalyser();
  analyser.fftSize = 64;
  source.connect(analyser);

  const processor = audioCtx.createScriptProcessor(4096, 1, 1);
  const chunks: Float32Array[] = [];
  let totalLength = 0;
  let peakLevel = 0;
  const startedAt = performance.now();

  processor.onaudioprocess = (event) => {
    const channelData = event.inputBuffer.getChannelData(0);
    const copy = new Float32Array(channelData.length);
    copy.set(channelData);
    for (let i = 0; i < copy.length; i++) {
      const abs = Math.abs(copy[i]);
      if (abs > peakLevel) peakLevel = abs;
    }
    chunks.push(copy);
    totalLength += copy.length;
  };

  source.connect(processor);
  processor.connect(audioCtx.destination);

  const cleanup = () => {
    processor.disconnect();
    source.disconnect();
    analyser.disconnect();
    stream.getTracks().forEach((t) => t.stop());
    void audioCtx.close();
  };

  return {
    getFrequencyLevels: () => {
      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(data);
      return Array.from(data.slice(0, 24)).map((v) => v / 255);
    },
    stop: async () => {
      const durationMs = Math.round(performance.now() - startedAt);
      cleanup();

      const merged = new Float32Array(totalLength);
      let offset = 0;
      for (const chunk of chunks) {
        merged.set(chunk, offset);
        offset += chunk.length;
      }

      const downsampled = downsampleBuffer(merged, inputSampleRate, 16000);
      const wavBuffer = encodeMono16BitWav(downsampled, 16000);
      const base64Wav = arrayBufferToBase64(wavBuffer);

      return { base64Wav, durationMs, peakLevel };
    },
    cancel: () => {
      cleanup();
    },
  };
}
