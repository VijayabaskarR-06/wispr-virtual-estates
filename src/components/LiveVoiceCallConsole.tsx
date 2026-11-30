"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AudioLines,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import type { LuxuryEstate } from "@/data/estates";
import {
  startWavRecordingSession,
  type WavRecordingSession,
} from "@/lib/audioRecorder";

export type VoiceTurnSource =
  | "wispr-desktop"
  | "wispr-cloud-api"
  | "web-speech"
  | "quick-prompt";

export interface TranscriptEntry {
  id: string;
  role: "buyer" | "concierge";
  text: string;
  timestamp: string;
  source?: VoiceTurnSource;
  latencyMs?: number;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface LiveVoiceCallConsoleProps {
  estate: LuxuryEstate;
  isCallLive: boolean;
  isAiSpeaking: boolean;
  isProcessingTurn: boolean;
  isMutedTts: boolean;
  transcriptLog: TranscriptEntry[];
  wisprApiKey: string;
  autoSendDelayMs: number;
  onStartCall: () => void;
  onEndCall: () => void;
  onToggleMuteTts: () => void;
  onInterruptAi: () => void;
  onSubmitVoiceTurn: (
    text: string,
    source: VoiceTurnSource,
    estimatedWpm?: number
  ) => void;
  onOpenWisprStudio: () => void;
}

const SUGGESTED_VOICE_PROMPTS = [
  "Walk me into the Chef's Kitchen",
  "Zoom in on the Calacatta marble",
  "Show Architectural Night lighting",
  "Run carrying costs with 30% down",
  "Switch to the Malibu Ocean Pavilion",
  "Book a Friday sunset helicopter tour",
];

export function LiveVoiceCallConsole({
  estate,
  isCallLive,
  isAiSpeaking,
  isProcessingTurn,
  isMutedTts,
  transcriptLog,
  wisprApiKey,
  autoSendDelayMs,
  onStartCall,
  onEndCall,
  onToggleMuteTts,
  onInterruptAi,
  onSubmitVoiceTurn,
  onOpenWisprStudio,
}: LiveVoiceCallConsoleProps) {
  const [receptorText, setReceptorText] = useState("");
  const [interimSpeech, setInterimSpeech] = useState("");
  const [isWisprBurstDetected, setIsWisprBurstDetected] = useState(false);
  const [isBrowserMicListening, setIsBrowserMicListening] = useState(false);
  const [isRecordingWav, setIsRecordingWav] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [waveBars, setWaveBars] = useState<number[]>(() =>
    Array.from({ length: 24 }, () => 0.16)
  );
  const [statusHint, setStatusHint] = useState<string>(
    "Hold Fn with Wispr Flow Pro or tap Browser Mic to speak"
  );

  const receptorInputRef = useRef<HTMLInputElement | null>(null);
  const logEndRef = useRef<HTMLDivElement | null>(null);
  const autoDispatchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastInputAtRef = useRef<number>(0);
  const lastInputLenRef = useRef<number>(0);
  const burstStartedAtRef = useRef<number>(0);
  const wavSessionRef = useRef<WavRecordingSession | null>(null);
  const speechRecRef = useRef<BrowserSpeechRecognition | null>(null);

  // Scroll transcript log gently on new messages
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcriptLog.length, interimSpeech]);

  // Call duration clock
  useEffect(() => {
    if (!isCallLive) {
      setCallSeconds(0);
      return;
    }
    const interval = setInterval(() => {
      setCallSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isCallLive]);

  // Keep Wispr Flow Pro Live Receptor focused when call starts
  useEffect(() => {
    if (isCallLive) {
      receptorInputRef.current?.focus();
    }
  }, [isCallLive]);

  // Animate 24-bar acoustic visualizer during live audio states
  useEffect(() => {
    if (
      !isCallLive &&
      !isAiSpeaking &&
      !isRecordingWav &&
      !isBrowserMicListening
    ) {
      setWaveBars(Array.from({ length: 24 }, () => 0.14));
      return;
    }

    const interval = setInterval(() => {
      if (wavSessionRef.current && isRecordingWav) {
        const levels = wavSessionRef.current.getFrequencyLevels();
        setWaveBars(levels.map((v) => Math.max(0.14, Math.min(1, v * 1.4))));
      } else if (isAiSpeaking || isBrowserMicListening || receptorText.length > 0) {
        const t = Date.now() / 140;
        setWaveBars(
          Array.from({ length: 24 }, (_, idx) => {
            const wave =
              0.28 +
              Math.abs(Math.sin(t + idx * 0.45)) * 0.52 +
              Math.random() * 0.18;
            return Math.min(1, wave);
          })
        );
      } else {
        setWaveBars(
          Array.from({ length: 24 }, (_, idx) =>
            0.14 + Math.abs(Math.sin(Date.now() / 500 + idx * 0.3)) * 0.12
          )
        );
      }
    }, 75);

    return () => clearInterval(interval);
  }, [
    isCallLive,
    isAiSpeaking,
    isRecordingWav,
    isBrowserMicListening,
    receptorText.length,
  ]);

  const dispatchReceptorTurn = useCallback(
    (rawText: string, burstFlag: boolean) => {
      const cleaned = rawText.trim();
      if (!cleaned) return;
      if (autoDispatchTimerRef.current) {
        clearTimeout(autoDispatchTimerRef.current);
        autoDispatchTimerRef.current = null;
      }

      const elapsedMin = Math.max(
        0.04,
        (performance.now() - (burstStartedAtRef.current || performance.now() - 2500)) /
          60000
      );
      const wordCount = cleaned.split(/\s+/).length;
      const estimatedWpm = burstFlag
        ? Math.min(220, Math.max(135, Math.round(wordCount / elapsedMin)))
        : undefined;

      setReceptorText("");
      setIsWisprBurstDetected(false);
      lastInputLenRef.current = 0;

      onSubmitVoiceTurn(
        cleaned,
        burstFlag ? "wispr-desktop" : "wispr-desktop",
        estimatedWpm ?? 168
      );
    },
    [onSubmitVoiceTurn]
  );

  const handleReceptorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = e.target.value;
    const now = performance.now();
    const deltaChars = nextVal.length - lastInputLenRef.current;
    const deltaMs = now - lastInputAtRef.current;

    if (lastInputLenRef.current === 0 && nextVal.length > 0) {
      burstStartedAtRef.current = now;
    }

    // Immediate Barge-In: cut off AI speech the millisecond Wispr Flow or user starts speaking
    if (nextVal.length > 0 && isAiSpeaking) {
      onInterruptAi();
    }

    // Detect Wispr Flow Desktop rapid multi-character paste/stream burst
    const looksLikeWisprBurst =
      deltaChars >= 5 || (deltaChars >= 2 && deltaMs < 65) || isWisprBurstDetected;

    if (looksLikeWisprBurst && nextVal.trim().length > 0) {
      setIsWisprBurstDetected(true);
      setStatusHint("Wispr Flow Pro dictation burst detected · Auto-sending...");
    }

    lastInputAtRef.current = now;
    lastInputLenRef.current = nextVal.length;
    setReceptorText(nextVal);

    if (autoDispatchTimerRef.current) {
      clearTimeout(autoDispatchTimerRef.current);
    }

    // Hands-free cadence auto-submit during an active call when Wispr Flow injects speech
    if (isCallLive && looksLikeWisprBurst && nextVal.trim().split(/\s+/).length >= 2) {
      autoDispatchTimerRef.current = setTimeout(() => {
        dispatchReceptorTurn(nextVal, true);
      }, autoSendDelayMs);
    }
  };

  // Toggle 16kHz Wispr Cloud WAV recording OR Browser Neural SpeechRecognition
  const toggleDirectMicCapture = async () => {
    if (!isCallLive) {
      onStartCall();
    }

    onInterruptAi();

    // Stop active WAV session and send to /api/wispr/transcribe
    if (isRecordingWav && wavSessionRef.current) {
      setIsRecordingWav(false);
      setStatusHint("Encoding 16kHz PCM WAV → Wispr Flow Cloud API...");
      try {
        const { base64Wav } = await wavSessionRef.current.stop();
        wavSessionRef.current = null;
        const res = await fetch("/api/wispr/transcribe", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(wisprApiKey ? { "x-wispr-api-key": wisprApiKey } : {}),
          },
          body: JSON.stringify({
            audio: base64Wav,
            dictionaryContext: estate.wisprDictionary,
            estateName: estate.name,
          }),
        });
        const data = (await res.json()) as {
          configured?: boolean;
          text?: string;
          error?: string;
        };
        if (data.text && data.text.trim()) {
          setStatusHint("Wispr Flow 16kHz API transcript received");
          onSubmitVoiceTurn(data.text.trim(), "wispr-cloud-api", 174);
        } else {
          setStatusHint(
            data.error ||
              "No speech detected in WAV clip. Hold Fn for Wispr Flow Pro or speak louder."
          );
        }
      } catch {
        setStatusHint("WAV capture ended — use Wispr Flow Fn hotkey anytime.");
      }
      return;
    }

    // Stop active Browser SpeechRecognition
    if (isBrowserMicListening && speechRecRef.current) {
      speechRecRef.current.stop();
      setIsBrowserMicListening(false);
      return;
    }

    // If user configured a Wispr Platform API Key, use 16kHz PCM WAV Cloud Pipeline
    if (wisprApiKey.trim().length > 0) {
      try {
        const session = await startWavRecordingSession();
        wavSessionRef.current = session;
        setIsRecordingWav(true);
        setStatusHint("Recording 16kHz Mono PCM WAV · Tap Mic again to send to Wispr API");
        return;
      } catch {
        setStatusHint("Microphone permission required — or use Wispr Flow Desktop Fn key.");
        return;
      }
    }

    // Universal Browser Neural SpeechRecognition + Barge-In
    const w = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechRecCtor = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SpeechRecCtor) {
      receptorInputRef.current?.focus();
      setStatusHint(
        "Receptor focused — press your Wispr Flow Pro hotkey (Fn) and speak!"
      );
      return;
    }

    const recognition = new SpeechRecCtor();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let interim = "";
      let finalTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalTranscript += res[0].transcript;
        } else {
          interim += res[0].transcript;
        }
      }
      if (interim) {
        onInterruptAi();
        setInterimSpeech(interim);
      }
      if (finalTranscript.trim()) {
        setInterimSpeech("");
        setIsBrowserMicListening(false);
        onSubmitVoiceTurn(finalTranscript.trim(), "web-speech", 152);
      }
    };

    recognition.onerror = () => {
      setIsBrowserMicListening(false);
      setInterimSpeech("");
      receptorInputRef.current?.focus();
    };

    recognition.onend = () => {
      setIsBrowserMicListening(false);
    };

    speechRecRef.current = recognition;
    setIsBrowserMicListening(true);
    setStatusHint("Listening live · Speak naturally to your AI Estate Advisor...");
    recognition.start();
  };

  const formattedClock = `${String(Math.floor(callSeconds / 60)).padStart(
    2,
    "0"
  )}:${String(callSeconds % 60).padStart(2, "0")}`;

  return (
    <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#0A0D13]/92 backdrop-blur-xl overflow-hidden">
      {/* Voice Call Header */}
      <div className="border-b border-white/10 bg-gradient-to-r from-[#0C1118] via-[#101722] to-[#0C1118] p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF6A]/45 bg-[#D4AF6A]/12 font-serif text-lg font-semibold text-[#D4AF6A]">
              {estate.conciergePersona.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
              <span
                className={`absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-[#0A0D13] ${
                  isCallLive ? "bg-[#2EE59D]" : "bg-white/35"
                }`}
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-[#F5F2EB]">
                  {estate.conciergePersona.name}
                </h3>
                {isCallLive ? (
                  <span className="rounded-full bg-[#2EE59D]/15 px-2 py-0.5 font-mono text-[10px] font-medium text-[#2EE59D]">
                    {formattedClock}
                  </span>
                ) : null}
              </div>
              <p className="text-[11px] text-white/55">
                {estate.conciergePersona.role}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMuteTts}
              title={isMutedTts ? "Unmute Advisor Voice" : "Mute Advisor Voice"}
              className="rounded-full border border-white/12 bg-white/[0.04] p-2 text-white/75 hover:bg-white/10 hover:text-white"
            >
              {isMutedTts ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#D4AF6A]" />
              )}
            </button>

            {isCallLive ? (
              <button
                type="button"
                onClick={onEndCall}
                className="flex items-center gap-1.5 rounded-full bg-rose-500/90 px-3.5 py-2 text-xs font-semibold text-white shadow-lg transition hover:bg-rose-500"
              >
                <PhoneOff className="h-3.5 w-3.5" />
                End Call
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartCall}
                className="flex items-center gap-1.5 rounded-full bg-[#2EE59D] px-4 py-2 text-xs font-bold text-[#05080D] shadow-[0_0_25px_rgba(46,229,157,0.4)] transition hover:bg-[#57f0b2]"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                Start Live Voice Tour
              </button>
            )}
          </div>
        </div>

        {/* 24-Bar Real-Time Acoustic Visualizer */}
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#06080C]/90 px-3 py-2">
          <div className="flex items-center gap-1.5">
            <AudioLines
              className={`h-3.5 w-3.5 ${
                isCallLive ? "text-[#2EE59D]" : "text-white/35"
              }`}
            />
            <span className="font-mono text-[10px] uppercase tracking-wider text-white/65">
              {isProcessingTurn
                ? "AI Reasoning..."
                : isAiSpeaking
                ? "Advisor Speaking"
                : isRecordingWav
                ? "16kHz WAV Capture"
                : isBrowserMicListening
                ? "Voice Stream Active"
                : isCallLive
                ? "Wispr Flow Ready"
                : "Standby"}
            </span>
          </div>

          <div className="flex h-5 items-center gap-[3px]">
            {waveBars.map((level, idx) => (
              <span
                key={idx}
                style={{ height: `${Math.max(16, Math.round(level * 100))}%` }}
                className={`w-[3px] rounded-full transition-all duration-75 ${
                  isRecordingWav || isBrowserMicListening || isWisprBurstDetected
                    ? "bg-[#2EE59D]"
                    : isAiSpeaking
                    ? "bg-[#D4AF6A]"
                    : "bg-white/20"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Live Conversation Transcript Stream */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {transcriptLog.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.02] p-4 text-center">
            <Zap className="mx-auto h-5 w-5 text-[#2EE59D]" />
            <p className="mt-2 font-serif text-base text-[#F5F2EB]">
              Hands-Free Spatial Property Call
            </p>
            <p className="mt-1 text-xs leading-relaxed text-white/60">
              Press <strong>Start Live Voice Tour</strong>, then hold{" "}
              <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] text-[#2EE59D]">
                Fn
              </kbd>{" "}
              with <strong>Wispr Flow Pro</strong> (or tap the Mic button) to walk rooms, inspect stone &amp; glazing, switch day/night lighting, or model financing live.
            </p>
          </div>
        ) : (
          transcriptLog.map((entry) => (
            <div
              key={entry.id}
              className={`flex flex-col ${
                entry.role === "buyer" ? "items-end" : "items-start"
              }`}
            >
              <div className="mb-1 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-white/40">
                <span>
                  {entry.role === "buyer" ? "You" : estate.conciergePersona.name}
                </span>
                {entry.source === "wispr-desktop" ? (
                  <span className="rounded bg-[#2EE59D]/15 px-1.5 py-0.5 text-[#2EE59D]">
                    ⚡ Wispr Flow Pro
                  </span>
                ) : entry.source === "wispr-cloud-api" ? (
                  <span className="rounded bg-[#2EE59D]/15 px-1.5 py-0.5 text-[#2EE59D]">
                    ⚡ Wispr 16kHz API
                  </span>
                ) : entry.source === "web-speech" ? (
                  <span className="rounded bg-[#D4AF6A]/15 px-1.5 py-0.5 text-[#D4AF6A]">
                    🎙 Live Voice
                  </span>
                ) : null}
                {entry.latencyMs ? <span>· {entry.latencyMs}ms</span> : null}
              </div>

              <div
                className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  entry.role === "buyer"
                    ? "rounded-br-sm border border-[#2EE59D]/35 bg-[#2EE59D]/12 text-[#F5F2EB]"
                    : "rounded-bl-sm border border-white/10 bg-white/[0.04] text-white/90"
                }`}
              >
                {entry.text}
              </div>
            </div>
          ))
        )}

        {interimSpeech ? (
          <div className="flex flex-col items-end">
            <span className="mb-1 font-mono text-[9px] uppercase text-[#2EE59D]">
              Streaming Live Speech...
            </span>
            <div className="max-w-[90%] rounded-2xl border border-[#2EE59D]/40 bg-[#2EE59D]/10 px-3.5 py-2 text-xs italic text-[#2EE59D]">
              {interimSpeech}
            </div>
          </div>
        ) : null}

        {isProcessingTurn ? (
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#D4AF6A]">
            <Sparkles className="h-3.5 w-3.5 animate-spin" />
            Syncing spatial camera &amp; architectural response...
          </div>
        ) : null}

        <div ref={logEndRef} />
      </div>

      {/* Quick Guided Voice Prompts */}
      <div className="border-t border-white/8 bg-[#07090E]/90 px-3 py-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {SUGGESTED_VOICE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => {
                if (!isCallLive) onStartCall();
                onInterruptAi();
                onSubmitVoiceTurn(prompt, "quick-prompt");
              }}
              className="shrink-0 rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-1 text-[11px] text-white/75 transition hover:border-[#D4AF6A]/60 hover:text-[#F5F2EB]"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Wispr Flow Pro Live Voice Receptor Footer */}
      <div className="border-t border-white/10 bg-[#06080C] p-3">
        <div className="mb-1.5 flex items-center justify-between">
          <button
            type="button"
            onClick={onOpenWisprStudio}
            className="flex items-center gap-1.5 font-mono text-[10px] text-[#2EE59D] hover:underline"
          >
            <Zap className="h-3 w-3" />
            {isWisprBurstDetected
              ? "WISPR FLOW PRO BURST LOCKED"
              : "WISPR FLOW PRO LIVE RECEPTOR"}
          </button>
          <span className="truncate font-mono text-[10px] text-white/45 max-w-[55%]">
            {statusHint}
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!receptorText.trim()) return;
            if (!isCallLive) onStartCall();
            dispatchReceptorTurn(receptorText, isWisprBurstDetected);
          }}
          className="flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => void toggleDirectMicCapture()}
            title="Capture 16kHz WAV for Wispr API or Browser Voice"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
              isRecordingWav || isBrowserMicListening
                ? "border-[#2EE59D] bg-[#2EE59D] text-[#05080D] shadow-[0_0_20px_rgba(46,229,157,0.5)] animate-pulse"
                : "border-white/15 bg-white/[0.05] text-white/80 hover:border-[#2EE59D]/60 hover:text-[#2EE59D]"
            }`}
          >
            {isRecordingWav || isBrowserMicListening ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </button>

          <input
            ref={receptorInputRef}
            type="text"
            value={receptorText}
            onChange={handleReceptorChange}
            placeholder={
              isCallLive
                ? "Hold Fn & speak via Wispr Flow Pro (auto-sends)..."
                : "Hold Fn with Wispr Flow Pro or type to ask..."
            }
            className={`h-10 min-w-0 flex-1 rounded-xl border bg-[#0B0F17] px-3.5 text-xs text-[#F5F2EB] placeholder:text-white/35 focus:outline-none transition ${
              isWisprBurstDetected
                ? "border-[#2EE59D] shadow-[0_0_18px_rgba(46,229,157,0.25)]"
                : "border-white/12 focus:border-[#D4AF6A]"
            }`}
          />

          <button
            type="submit"
            disabled={!receptorText.trim() || isProcessingTurn}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D4AF6A] text-[#07090E] transition hover:bg-[#e5c485] disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
