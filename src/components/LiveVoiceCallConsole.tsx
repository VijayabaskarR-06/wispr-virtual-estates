"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Send,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { LuxuryEstate } from "@/data/estates";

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
  onStartCall: () => void;
  onEndCall: () => void;
  onToggleMuteTts: () => void;
  onInterruptAi: () => void;
  onSubmitVoiceTurn: (text: string, source: VoiceTurnSource) => void;
}

const QUICK_QUESTIONS = [
  "Show me the Chef's Kitchen",
  "Step out onto the Terrace",
  "Switch to evening lighting",
  "What are the monthly HOA & taxes?",
  "Tour the Malibu villa",
  "Schedule a Friday sunset viewing",
];

function playCallChime(connect: boolean) {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(connect ? 528 : 396, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      connect ? 660 : 290,
      ctx.currentTime + 0.16
    );
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.24);
    setTimeout(() => void ctx.close(), 350);
  } catch {
    // Ignore audio context restrictions
  }
}

export function LiveVoiceCallConsole({
  estate,
  isCallLive,
  isAiSpeaking,
  isProcessingTurn,
  isMutedTts,
  transcriptLog,
  onStartCall,
  onEndCall,
  onToggleMuteTts,
  onInterruptAi,
  onSubmitVoiceTurn,
}: LiveVoiceCallConsoleProps) {
  const [messageInput, setMessageInput] = useState("");
  const [interimSpeech, setInterimSpeech] = useState("");
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [waveBars, setWaveBars] = useState<number[]>(() =>
    Array.from({ length: 20 }, () => 0.18)
  );

  const inputRef = useRef<HTMLInputElement | null>(null);
  const logEndRef = useRef<HTMLDivElement | null>(null);
  const autoSubmitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastLenRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const speechRecRef = useRef<BrowserSpeechRecognition | null>(null);
  const isCallLiveRef = useRef(isCallLive);
  const isMicMutedRef = useRef(isMicMuted);
  const isAiSpeakingRef = useRef(isAiSpeaking);

  useEffect(() => {
    isCallLiveRef.current = isCallLive;
  }, [isCallLive]);
  useEffect(() => {
    isMicMutedRef.current = isMicMuted;
  }, [isMicMuted]);
  useEffect(() => {
    isAiSpeakingRef.current = isAiSpeaking;
  }, [isAiSpeaking]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcriptLog.length, interimSpeech]);

  useEffect(() => {
    if (!isCallLive) {
      setCallSeconds(0);
      return;
    }
    const timer = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isCallLive]);

  const stopBrowserRecognition = useCallback(() => {
    if (speechRecRef.current) {
      try {
        speechRecRef.current.onend = null;
        speechRecRef.current.stop();
      } catch {
        // Ignore already stopped
      }
      speechRecRef.current = null;
    }
    setIsListening(false);
    setInterimSpeech("");
  }, []);

  const startBrowserRecognition = useCallback(() => {
    if (!isCallLiveRef.current || isMicMutedRef.current || isAiSpeakingRef.current) {
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechRecCtor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRecCtor) return;

    stopBrowserRecognition();

    try {
      const recognition = new SpeechRecCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event) => {
        let interim = "";
        let finalText = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          if (res.isFinal) {
            finalText += res[0].transcript;
          } else {
            interim += res[0].transcript;
          }
        }
        if (interim) {
          if (isAiSpeakingRef.current) onInterruptAi();
          setInterimSpeech(interim);
        }
        if (finalText.trim()) {
          setInterimSpeech("");
          onSubmitVoiceTurn(finalText.trim(), "web-speech");
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        // Seamlessly keep phone line open while call is active
        if (
          isCallLiveRef.current &&
          !isMicMutedRef.current &&
          !isAiSpeakingRef.current
        ) {
          setTimeout(() => startBrowserRecognition(), 280);
        }
      };

      speechRecRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
    }
  }, [onInterruptAi, onSubmitVoiceTurn, stopBrowserRecognition]);

  // Automatically manage continuous open-mic phone line around advisor speech
  useEffect(() => {
    if (!isCallLive || isMicMuted) {
      stopBrowserRecognition();
      return;
    }
    if (isAiSpeaking) {
      stopBrowserRecognition();
      return;
    }
    const t = setTimeout(() => {
      startBrowserRecognition();
      inputRef.current?.focus();
    }, 220);
    return () => clearTimeout(t);
  }, [
    isCallLive,
    isMicMuted,
    isAiSpeaking,
    startBrowserRecognition,
    stopBrowserRecognition,
  ]);

  // Acoustic waveform animation
  useEffect(() => {
    if (!isCallLive) {
      setWaveBars(Array.from({ length: 20 }, () => 0.16));
      return;
    }
    const interval = setInterval(() => {
      const active = isAiSpeaking || Boolean(interimSpeech) || messageInput.length > 0;
      const t = Date.now() / 130;
      setWaveBars(
        Array.from({ length: 20 }, (_, idx) =>
          active
            ? Math.min(1, 0.26 + Math.abs(Math.sin(t + idx * 0.5)) * 0.56 + Math.random() * 0.16)
            : 0.16 + Math.abs(Math.sin(Date.now() / 480 + idx * 0.35)) * 0.12
        )
      );
    }, 75);
    return () => clearInterval(interval);
  }, [isCallLive, isAiSpeaking, interimSpeech, messageInput.length]);

  // Silently support OS-level voice dictation bursts without displaying any technical badges
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const now = performance.now();
    const delta = val.length - lastLenRef.current;
    const dt = now - lastTimeRef.current;

    if (val.length > 0 && isAiSpeaking) {
      onInterruptAi();
    }

    const isDictationBurst = delta >= 6 || (delta >= 3 && dt < 55);
    lastLenRef.current = val.length;
    lastTimeRef.current = now;
    setMessageInput(val);

    if (autoSubmitTimerRef.current) {
      clearTimeout(autoSubmitTimerRef.current);
    }

    if (isCallLive && isDictationBurst && val.trim().split(/\s+/).length >= 2) {
      autoSubmitTimerRef.current = setTimeout(() => {
        const clean = val.trim();
        if (clean) {
          setMessageInput("");
          lastLenRef.current = 0;
          onSubmitVoiceTurn(clean, "wispr-desktop");
        }
      }, 650);
    }
  };

  const formattedClock = `${String(Math.floor(callSeconds / 60)).padStart(
    2,
    "0"
  )}:${String(callSeconds % 60).padStart(2, "0")}`;

  return (
    <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#0A0D13]/95 backdrop-blur-xl overflow-hidden">
      {/* Realistic Private Advisor Call Header */}
      <div className="border-b border-white/10 bg-gradient-to-b from-[#111621] to-[#0A0D13] p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              {isCallLive && (isAiSpeaking || isListening) ? (
                <span className="absolute -inset-1 rounded-full bg-[#D4AF6A]/25 animate-ping" />
              ) : null}
              <div className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF6A]/50 bg-[#171C28] font-serif text-lg font-semibold text-[#F5F2EB]">
                {estate.conciergePersona.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
                <span
                  className={`absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-[#0A0D13] ${
                    isCallLive ? "bg-emerald-400" : "bg-amber-300"
                  }`}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-[#F5F2EB]">
                  {estate.conciergePersona.name}
                </h3>
                {isCallLive ? (
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] text-emerald-400">
                    {formattedClock}
                  </span>
                ) : (
                  <span className="text-[11px] text-emerald-400">Online</span>
                )}
              </div>
              <p className="text-xs text-white/55">
                {estate.conciergePersona.role} · {estate.conciergePersona.licenseId}
              </p>
            </div>
          </div>

          {/* Realistic Phone Call Controls */}
          {isCallLive ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (!isMicMuted && isAiSpeaking) onInterruptAi();
                  setIsMicMuted((m) => !m);
                }}
                title={isMicMuted ? "Unmute Microphone" : "Mute Microphone"}
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                  isMicMuted
                    ? "border-rose-500/40 bg-rose-500/20 text-rose-300"
                    : "border-white/15 bg-white/[0.06] text-white hover:bg-white/15"
                }`}
              >
                {isMicMuted ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4 text-emerald-400" />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleMuteTts}
                title={isMutedTts ? "Unmute Speaker" : "Mute Speaker"}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 hover:bg-white/15 hover:text-white"
              >
                {isMutedTts ? (
                  <VolumeX className="h-4 w-4 text-rose-400" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[#D4AF6A]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  playCallChime(false);
                  stopBrowserRecognition();
                  onEndCall();
                }}
                className="flex items-center gap-1.5 rounded-full bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-500"
              >
                <PhoneOff className="h-3.5 w-3.5" />
                End
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                playCallChime(true);
                onStartCall();
              }}
              className="flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#04110B] shadow-[0_6px_24px_rgba(16,185,129,0.35)] transition hover:bg-emerald-400"
            >
              <Phone className="h-3.5 w-3.5" />
              Call Advisor
            </button>
          )}
        </div>

        {/* Subtle Live Voice Audio Line */}
        {isCallLive ? (
          <div className="mt-3 flex items-center justify-between rounded-xl border border-white/8 bg-black/40 px-3 py-2">
            <span className="text-[11px] text-white/70">
              {isProcessingTurn
                ? `${estate.conciergePersona.name.split(" ")[0]} is checking details...`
                : isAiSpeaking
                ? `${estate.conciergePersona.name.split(" ")[0]} is speaking — speak anytime to interrupt`
                : isMicMuted
                ? "Microphone muted"
                : "Listening — speak naturally"}
            </span>
            <div className="flex h-4 items-center gap-[3px]">
              {waveBars.map((level, idx) => (
                <span
                  key={idx}
                  style={{ height: `${Math.max(18, Math.round(level * 100))}%` }}
                  className={`w-[2.5px] rounded-full transition-all duration-75 ${
                    isAiSpeaking
                      ? "bg-[#D4AF6A]"
                      : interimSpeech
                      ? "bg-emerald-400"
                      : "bg-white/30"
                  }`}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Live Tour Conversation Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {transcriptLog.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-white/8 bg-white/[0.015] p-6 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#D4AF6A]/15 text-[#D4AF6A]">
              <Phone className="h-5 w-5" />
            </div>
            <p className="mt-3 font-serif text-lg text-[#F5F2EB]">
              Private Guided Voice Tour
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-white/60">
              Start a live audio call with {estate.conciergePersona.name} to walk through rooms, inspect finishes, adjust lighting, or review ownership costs in real time.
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
              <span className="mb-1 text-[10px] text-white/40">
                {entry.role === "buyer"
                  ? "You"
                  : estate.conciergePersona.name.split(" ")[0]}{" "}
                · {entry.timestamp}
              </span>
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  entry.role === "buyer"
                    ? "rounded-br-sm bg-[#F5F2EB] text-[#090B10] font-medium"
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
            <div className="max-w-[88%] rounded-2xl border border-emerald-400/35 bg-emerald-400/10 px-3.5 py-2 text-xs text-emerald-200">
              {interimSpeech}...
            </div>
          </div>
        ) : null}

        <div ref={logEndRef} />
      </div>

      {/* Quick Conversation Prompts */}
      <div className="border-t border-white/8 bg-[#080A0F] px-3 py-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => {
                if (!isCallLive) {
                  playCallChime(true);
                  onStartCall();
                }
                onInterruptAi();
                onSubmitVoiceTurn(q, "quick-prompt");
              }}
              className="shrink-0 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] text-white/75 transition hover:border-[#D4AF6A]/60 hover:text-white"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Clean Message / Voice Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const clean = messageInput.trim();
          if (!clean) return;
          if (!isCallLive) {
            playCallChime(true);
            onStartCall();
          }
          setMessageInput("");
          lastLenRef.current = 0;
          onSubmitVoiceTurn(clean, "wispr-desktop");
        }}
        className="flex items-center gap-2 border-t border-white/10 bg-[#06080C] p-3"
      >
        <input
          ref={inputRef}
          type="text"
          value={messageInput}
          onChange={handleInputChange}
          placeholder={`Ask ${
            estate.conciergePersona.name.split(" ")[0]
          } about rooms, finishes, pricing, or viewings...`}
          className="h-10 min-w-0 flex-1 rounded-xl border border-white/12 bg-[#0C1018] px-3.5 text-xs text-[#F5F2EB] placeholder:text-white/35 focus:border-[#D4AF6A] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!messageInput.trim() || isProcessingTurn}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D4AF6A] text-[#07090E] transition hover:bg-[#e5c485] disabled:opacity-35"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
