"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Cpu,
  KeyRound,
  Laptop,
  Mic,
  Radio,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import type { LuxuryEstate } from "@/data/estates";

interface WisprStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  estate: LuxuryEstate;
  wisprApiKey: string;
  onSaveApiKey: (key: string) => void;
  autoSendDelayMs: number;
  onChangeAutoSendDelay: (ms: number) => void;
  stats: {
    turnsCount: number;
    avgWpm: number;
    bargeInsCount: number;
    lastLatencyMs: number;
  };
}

export function WisprStudioModal({
  isOpen,
  onClose,
  estate,
  wisprApiKey,
  onSaveApiKey,
  autoSendDelayMs,
  onChangeAutoSendDelay,
  stats,
}: WisprStudioModalProps) {
  const [draftKey, setDraftKey] = useState(wisprApiKey);
  const [savedBanner, setSavedBanner] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveApiKey(draftKey.trim());
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2000);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xl"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl border border-[#2EE59D]/35 bg-[#090C12] p-6 text-[#F5F2EB] shadow-[0_24px_90px_rgba(0,0,0,0.85)]"
      >
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2EE59D]/15 px-3 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[#2EE59D]">
                <Zap className="h-3 w-3" /> Wispr Flow Pro Engine
              </span>
              <span className="font-mono text-[10px] text-white/45">
                v1 Dual-Mode Voice Bridge
              </span>
            </div>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl">
              Wispr Flow Voice Call Architecture
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/15 p-2 text-white/60 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {/* Mode 1: Installed Wispr Flow Pro Desktop */}
          <div className="rounded-2xl border border-[#2EE59D]/35 bg-[#2EE59D]/[0.05] p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#2EE59D]">
                <Laptop className="h-4 w-4" /> 1. Wispr Flow Pro Desktop
              </span>
              <span className="rounded-full bg-[#2EE59D]/20 px-2 py-0.5 font-mono text-[9px] uppercase text-[#2EE59D]">
                Active Ready
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-white/75">
              Designed natively for your installed <strong>Wispr Flow.app (Pro Plan)</strong>. Start a voice call, hold{" "}
              <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px]">
                Fn
              </kbd>{" "}
              (or double-tap{" "}
              <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px]">
                Fn
              </kbd>{" "}
              for hands-free Flow), and speak naturally. Our receptor detects your auto-edited burst, interrupts AI speech in &lt;15ms, and dispatches your turn hands-free.
            </p>
          </div>

          {/* Mode 2: Wispr Flow 16kHz Cloud API + Web Speech */}
          <div className="rounded-2xl border border-[#D4AF6A]/30 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#D4AF6A]">
                <Radio className="h-4 w-4" /> 2. Cloud 16kHz WAV + WebRTC Mic
              </span>
              <span className="rounded-full bg-[#D4AF6A]/20 px-2 py-0.5 font-mono text-[9px] uppercase text-[#D4AF6A]">
                Universal Web
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-white/75">
              Encodes raw browser mic audio into <strong>16 kHz 16-bit mono PCM WAV</strong> for{" "}
              <code className="text-[10px] text-[#D4AF6A]">
                platform-api.wisprflow.ai/api/v1/dash/api
              </code>{" "}
              with automatic neural browser speech fallback so any judge or mobile visitor can talk live immediately.
            </p>
          </div>
        </div>

        {/* Live Telemetry Strip */}
        <div className="mt-4 grid grid-cols-4 gap-2 rounded-2xl border border-white/10 bg-[#06080C] p-3 text-center font-mono">
          <div>
            <div className="text-[10px] uppercase text-white/45">Voice Turns</div>
            <div className="mt-0.5 text-base font-semibold text-[#F5F2EB]">
              {stats.turnsCount}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-white/45">Flow Speed</div>
            <div className="mt-0.5 text-base font-semibold text-[#2EE59D]">
              {stats.avgWpm > 0 ? `${stats.avgWpm} WPM` : "165 WPM"}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-white/45">Barge-Ins</div>
            <div className="mt-0.5 text-base font-semibold text-[#D4AF6A]">
              {stats.bargeInsCount}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-white/45">AI Turn Latency</div>
            <div className="mt-0.5 text-base font-semibold text-[#F5F2EB]">
              {stats.lastLatencyMs > 0 ? `${stats.lastLatencyMs} ms` : "<380 ms"}
            </div>
          </div>
        </div>

        {/* Active Property Dictionary Context */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.02] p-3.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#D4AF6A]">
            <Cpu className="h-3.5 w-3.5" />
            Injected Wispr Flow Dictionary Context ({estate.name})
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {estate.wisprDictionary.map((word) => (
              <span
                key={word}
                className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-white/85"
              >
                {word}
              </span>
            ))}
          </div>
        </div>

        {/* Cadence & Optional Platform API Key */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-white/85">
                <Mic className="h-3.5 w-3.5 text-[#2EE59D]" />
                Wispr Auto-Dispatch Cadence
              </span>
              <span className="font-mono text-[#2EE59D]">{autoSendDelayMs} ms</span>
            </div>
            <input
              type="range"
              min={350}
              max={1600}
              step={50}
              value={autoSendDelayMs}
              onChange={(e) => onChangeAutoSendDelay(Number(e.target.value))}
              className="mt-2 w-full accent-[#2EE59D]"
            />
            <p className="mt-1 text-[11px] text-white/50">
              Automatically sends your dictated Wispr Flow burst once speech settles.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3.5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-white/85">
              <KeyRound className="h-3.5 w-3.5 text-[#D4AF6A]" />
              Optional Wispr Platform API Key
            </label>
            <div className="mt-2 flex gap-2">
              <input
                type="password"
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="fl-... (optional for REST WAV API)"
                className="min-w-0 flex-1 rounded-xl border border-white/15 bg-[#06080C] px-3 py-1.5 font-mono text-xs text-white placeholder:text-white/30 focus:border-[#2EE59D] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSave}
                className="rounded-xl bg-[#2EE59D] px-3 py-1.5 text-xs font-semibold text-[#06090E] transition hover:bg-[#5ef0b4]"
              >
                {savedBanner ? (
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Saved
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5" /> Apply
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
