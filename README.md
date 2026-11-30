# Aura Virtual Estates × Wispr Flow

**Live AI Property Tours on a Real-Time Voice Call** — an interactive 360° spatial luxury real-estate platform powered by **Wispr Flow Pro**, **Wispr Flow 16 kHz Voice Interface API**, and **Vercel AI Gateway**.

Inspired by real-time conversational AI property tour architectures (*Agora Virtual Estates*), re-imagined around **Wispr Flow's** zero-filler, context-aware voice dictation engine.

---

## Key Capabilities

1. **Dual-Mode Wispr Flow Voice Engine**
   - **Wispr Flow Pro Desktop Live Receptor**: Native integration with macOS/Windows `Wispr Flow.app` (`Fn` hotkey or hands-free Flow mode). Detects rapid auto-edited dictation bursts, triggers `<15ms` AI speech barge-in interruption, and dispatches conversational turns hands-free.
   - **Wispr Flow 16 kHz PCM WAV Cloud API (`/api/wispr/transcribe`)**: In-browser Web Audio API downsampler (`16,000 Hz`, 16-bit mono PCM WAV) posting to `https://platform-api.wisprflow.ai/api/v1/dash/api` with custom architectural `dictionary_context` (`Calacatta Viola`, `Vitrocsa`, `Gaggenau`, `Tribeca`, `Hinoki`, `HOA`), plus universal browser neural speech fallback.
2. **Synchronized 360° Spatial Digital Twin Viewport**
   - Interactive perspective-tracked 360° room panning, zoom, and architectural CAD floorplan radar with live field-of-view cone.
   - Dynamic solar/lighting shaders (**Solar Noon**, **Golden Dusk**, **Architectural Night**) controllable mid-call by voice.
   - Pulsing material & provenance hotspots that smoothly pan into focus when discussed on the voice call.
3. **Voice-Driven Financial & VIP Viewing Sync**
   - Real-time jumbo mortgage, HOA, property tax, and cap-rate modeling updated directly from spoken prompts (*"Run monthly carrying costs with 40% down"*).
   - Instant VIP Private Viewing / Helicopter Tour Pass generation during the call.
4. **Vercel Fluid Compute & Custom Metrics**
   - Structured spatial agent output powered by `ai` (`generateText` + `Output.object`) on `google/gemini-3-flash` via Vercel AI Gateway.
   - Instrumented with `@vercel/functions` `metric()` (`tour.concierge.turn`, `tour.concierge.duration_ms`, `wispr.transcribe.request`, `wispr.transcribe.duration_ms`).

---

## Curated Portfolio

- **The Crown Penthouse** — *Tribeca, New York* (`$24,850,000` · 6,420 sq ft · 3 navigable zones)
- **Pacific Horizon Pavilion** — *Point Dume, Malibu* (`$31,500,000` · 7,890 sq ft · 2 navigable zones)
- **Kamo Zen Sanctuary** — *Nanzen-ji, Kyoto* (`$14,200,000` · 5,180 sq ft · Courtyard sanctuary)

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`, click **Start Live Voice Tour**, hold **`Fn`** with **Wispr Flow Pro** (or tap the microphone icon), and speak naturally to your AI Estate Advisor.
