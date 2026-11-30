"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Building,
  PhoneCall,
  Radio,
  Settings2,
  Shield,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  getEstateById,
  LUXURY_ESTATES,
  type LightingMood,
  type SpatialHotspot,
} from "@/data/estates";
import type { ConciergeTurnResult } from "@/app/api/tour/concierge/route";
import { SpatialViewport } from "@/components/SpatialViewport";
import {
  EstateInsightsPanel,
  type SidePanelTab,
} from "@/components/EstateInsightsPanel";
import {
  LiveVoiceCallConsole,
  type TranscriptEntry,
  type VoiceTurnSource,
} from "@/components/LiveVoiceCallConsole";
import { WisprStudioModal } from "@/components/WisprStudioModal";

export function VirtualEstateExperience() {
  const [selectedEstateId, setSelectedEstateId] = useState(
    LUXURY_ESTATES[0].id
  );
  const estate = getEstateById(selectedEstateId);

  const [activeRoomId, setActiveRoomId] = useState(estate.rooms[0].id);
  const activeRoom =
    estate.rooms.find((r) => r.id === activeRoomId) ?? estate.rooms[0];

  const [activeHotspot, setActiveHotspot] = useState<SpatialHotspot | null>(
    null
  );
  const [lightingMood, setLightingMood] = useState<LightingMood>("golden");
  const [sideTab, setSideTab] = useState<SidePanelTab>("specs");

  // Voice Call & TTS State
  const [isCallLive, setIsCallLive] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isProcessingTurn, setIsProcessingTurn] = useState(false);
  const [isMutedTts, setIsMutedTts] = useState(false);
  const [transcriptLog, setTranscriptLog] = useState<TranscriptEntry[]>([]);

  // Financial & VIP Booking State synced with Voice Agent
  const [downPaymentPct, setDownPaymentPct] = useState(30);
  const [interestRate, setInterestRate] = useState(5.85);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    day: string;
    time: string;
    tourType: "private-in-person" | "helicopter-arrival" | "architect-led";
  } | null>(null);

  // Wispr Flow Studio & Telemetry State
  const [showWisprStudio, setShowWisprStudio] = useState(false);
  const [wisprApiKey, setWisprApiKey] = useState("");
  const [autoSendDelayMs, setAutoSendDelayMs] = useState(700);
  const [stats, setStats] = useState({
    turnsCount: 0,
    avgWpm: 168,
    bargeInsCount: 0,
    lastLatencyMs: 0,
  });

  const isMutedRef = useRef(isMutedTts);
  useEffect(() => {
    isMutedRef.current = isMutedTts;
  }, [isMutedTts]);

  // Load saved session Wispr API key if any
  useEffect(() => {
    try {
      const saved = localStorage.getItem("aura_wispr_api_key:v1");
      if (saved) setWisprApiKey(saved);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const handleSaveApiKey = useCallback((key: string) => {
    setWisprApiKey(key);
    try {
      if (key) {
        localStorage.setItem("aura_wispr_api_key:v1", key);
      } else {
        localStorage.removeItem("aura_wispr_api_key:v1");
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const stopAiSpeech = useCallback((countAsBargeIn = false) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      if (window.speechSynthesis.speaking && countAsBargeIn) {
        setStats((prev) => ({
          ...prev,
          bargeInsCount: prev.bargeInsCount + 1,
        }));
      }
      window.speechSynthesis.cancel();
    }
    setIsAiSpeaking(false);
  }, []);

  const speakText = useCallback((text: string) => {
    if (
      isMutedRef.current ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find(
        (v) =>
          v.lang.startsWith("en") &&
          (v.name.includes("Samantha") ||
            v.name.includes("Ava") ||
            v.name.includes("Karen") ||
            v.name.includes("Daniel") ||
            v.name.includes("Natural") ||
            v.name.includes("Google US English"))
      ) ?? voices.find((v) => v.lang.startsWith("en"));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    utterance.rate = 1.02;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsAiSpeaking(true);
    utterance.onend = () => setIsAiSpeaking(false);
    utterance.onerror = () => setIsAiSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, []);

  const nowTime = () =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const handleStartCall = useCallback(() => {
    setIsCallLive(true);
    const greeting = estate.conciergePersona.greeting;
    setTranscriptLog((prev) =>
      prev.length > 0
        ? prev
        : [
            {
              id: `greet-${Date.now()}`,
              role: "concierge",
              text: greeting,
              timestamp: nowTime(),
            },
          ]
    );
    speakText(greeting);
  }, [estate.conciergePersona.greeting, speakText]);

  const handleEndCall = useCallback(() => {
    stopAiSpeech(false);
    setIsCallLive(false);
  }, [stopAiSpeech]);

  const handleSwitchEstate = useCallback(
    (nextEstateId: string, announce = true) => {
      const nextEstate = getEstateById(nextEstateId);
      setSelectedEstateId(nextEstate.id);
      setActiveRoomId(nextEstate.rooms[0].id);
      setActiveHotspot(null);
      setLightingMood("golden");
      if (isCallLive && announce) {
        const msg = `We have arrived at ${nextEstate.name} in ${nextEstate.neighborhood}. ${nextEstate.rooms[0].aiNarration}`;
        setTranscriptLog((prev) => [
          ...prev,
          {
            id: `switch-${Date.now()}`,
            role: "concierge",
            text: msg,
            timestamp: nowTime(),
          },
        ]);
        speakText(msg);
      }
    },
    [isCallLive, speakText]
  );

  const handleSubmitVoiceTurn = useCallback(
    async (
      transcript: string,
      source: VoiceTurnSource,
      estimatedWpm?: number
    ) => {
      stopAiSpeech(true);

      const buyerEntry: TranscriptEntry = {
        id: `buyer-${Date.now()}`,
        role: "buyer",
        text: transcript,
        timestamp: nowTime(),
        source,
      };

      setTranscriptLog((prev) => [...prev, buyerEntry]);
      setIsProcessingTurn(true);

      try {
        const recentHistory = transcriptLog.slice(-6).map((item) => ({
          role: item.role,
          text: item.text,
        }));

        const response = await fetch("/api/tour/concierge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            estateId: estate.id,
            roomId: activeRoom.id,
            transcript,
            source,
            history: recentHistory,
          }),
        });

        const result = (await response.json()) as ConciergeTurnResult;

        // Apply synchronized spatial updates
        let targetEstate = estate;
        if (result.switchEstateId && result.switchEstateId !== estate.id) {
          targetEstate = getEstateById(result.switchEstateId);
          setSelectedEstateId(targetEstate.id);
          setActiveRoomId(
            result.navigateRoomId ?? targetEstate.rooms[0].id
          );
          setActiveHotspot(null);
        } else if (result.navigateRoomId) {
          const validRoom = targetEstate.rooms.find(
            (r) => r.id === result.navigateRoomId
          );
          if (validRoom) {
            setActiveRoomId(validRoom.id);
            setActiveHotspot(null);
          }
        }

        if (result.focusHotspotId) {
          const currentTargetRoom =
            targetEstate.rooms.find(
              (r) => r.id === (result.navigateRoomId ?? activeRoom.id)
            ) ?? targetEstate.rooms[0];
          const foundSpot = currentTargetRoom.hotspots.find(
            (h) => h.id === result.focusHotspotId
          );
          if (foundSpot) {
            setActiveHotspot(foundSpot);
          }
        }

        if (result.lightingMood) {
          setLightingMood(result.lightingMood);
        }

        if (result.openTab) {
          setSideTab(result.openTab);
        }

        if (result.mortgageOverride) {
          if (result.mortgageOverride.downPaymentPct !== null) {
            setDownPaymentPct(result.mortgageOverride.downPaymentPct);
          }
          if (result.mortgageOverride.interestRate !== null) {
            setInterestRate(result.mortgageOverride.interestRate);
          }
        }

        if (result.bookingConfirmation) {
          setConfirmedBooking(result.bookingConfirmation);
        }

        const conciergeEntry: TranscriptEntry = {
          id: `concierge-${Date.now()}`,
          role: "concierge",
          text: result.spokenResponse,
          timestamp: nowTime(),
          latencyMs: result.latencyMs,
        };

        setTranscriptLog((prev) => [...prev, conciergeEntry]);
        setStats((prev) => ({
          turnsCount: prev.turnsCount + 1,
          avgWpm: estimatedWpm
            ? Math.round((prev.avgWpm + estimatedWpm) / 2)
            : prev.avgWpm,
          bargeInsCount: prev.bargeInsCount,
          lastLatencyMs: result.latencyMs,
        }));

        speakText(result.spokenResponse);
      } catch {
        const fallbackLine =
          "I'm still right here with you on the line — feel free to repeat that or select any room in the viewport.";
        setTranscriptLog((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: "concierge",
            text: fallbackLine,
            timestamp: nowTime(),
          },
        ]);
        speakText(fallbackLine);
      } finally {
        setIsProcessingTurn(false);
      }
    },
    [
      activeRoom.id,
      estate,
      speakText,
      stopAiSpeech,
      transcriptLog,
    ]
  );

  return (
    <div className="min-h-screen bg-[#06070A] text-[#F5F2EB] flex flex-col">
      {/* Top Luxury Architectural Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#06070A]/88 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4AF6A]/50 bg-gradient-to-br from-[#D4AF6A]/25 to-transparent">
              <Building className="h-4 w-4 text-[#D4AF6A]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-xl font-semibold tracking-wide text-[#F5F2EB]">
                  AURA VIRTUAL ESTATES
                </span>
                <span className="hidden md:inline-flex items-center gap-1 rounded-full border border-[#2EE59D]/35 bg-[#2EE59D]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#2EE59D]">
                  <Zap className="h-3 w-3" /> Powered by Wispr Flow
                </span>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
                Live AI Property Tours on a Real-Time Voice Call
              </p>
            </div>
          </div>

          {/* Estate Portfolio Selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto rounded-full border border-white/10 bg-[#0C0F16] p-1">
            {LUXURY_ESTATES.map((item) => {
              const selected = item.id === estate.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSwitchEstate(item.id)}
                  className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                    selected
                      ? "bg-[#D4AF6A] text-[#07090E] font-semibold shadow"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  <span>{item.name}</span>
                  <span
                    className={`font-mono text-[10px] ${
                      selected ? "text-[#07090E]/80" : "text-[#D4AF6A]"
                    }`}
                  >
                    {item.priceFormatted}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Controls: Wispr Flow Studio + Live Call Status */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowWisprStudio(true)}
              className="flex items-center gap-1.5 rounded-full border border-[#2EE59D]/35 bg-[#2EE59D]/10 px-3.5 py-1.5 font-mono text-[11px] font-medium text-[#2EE59D] transition hover:bg-[#2EE59D]/20"
            >
              <Settings2 className="h-3.5 w-3.5" />
              Wispr Pro Studio
            </button>

            {!isCallLive ? (
              <button
                type="button"
                onClick={handleStartCall}
                className="hidden sm:flex items-center gap-1.5 rounded-full bg-[#F5F2EB] px-4 py-1.5 text-xs font-semibold text-[#06070A] transition hover:bg-[#D4AF6A]"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                Join Live Tour Call
              </button>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-[#2EE59D]/45 bg-[#2EE59D]/15 px-3.5 py-1.5 font-mono text-[11px] text-[#2EE59D]">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                ON VOICE CALL
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Spatial Command Stage */}
      <main className="mx-auto flex w-full max-w-[1680px] flex-1 flex-col gap-4 p-4 sm:px-6 lg:grid lg:grid-cols-12 lg:gap-4">
        {/* Centerpiece 360° Spatial Property Viewport (7 cols) */}
        <section className="h-[520px] sm:h-[600px] lg:col-span-7 lg:h-[calc(100vh-8.2rem)]">
          <SpatialViewport
            estate={estate}
            activeRoom={activeRoom}
            activeHotspot={activeHotspot}
            lightingMood={lightingMood}
            isCallLive={isCallLive}
            isAiSpeaking={isAiSpeaking}
            onSelectRoom={(roomId) => setActiveRoomId(roomId)}
            onSelectHotspot={(spot) => setActiveHotspot(spot)}
            onChangeLighting={(mood) => setLightingMood(mood)}
            onAskAboutHotspot={(spot) => {
              if (!isCallLive) handleStartCall();
              void handleSubmitVoiceTurn(
                `Tell me about the ${spot.label} and its provenance.`,
                "quick-prompt"
              );
            }}
          />
        </section>

        {/* Live Wispr Flow Voice Call HUD + Synchronized Insights (5 cols) */}
        <section className="grid gap-4 md:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:grid-rows-[1.15fr_0.85fr] lg:h-[calc(100vh-8.2rem)]">
          <div className="min-h-[410px] lg:min-h-0">
            <LiveVoiceCallConsole
              estate={estate}
              isCallLive={isCallLive}
              isAiSpeaking={isAiSpeaking}
              isProcessingTurn={isProcessingTurn}
              isMutedTts={isMutedTts}
              transcriptLog={transcriptLog}
              wisprApiKey={wisprApiKey}
              autoSendDelayMs={autoSendDelayMs}
              onStartCall={handleStartCall}
              onEndCall={handleEndCall}
              onToggleMuteTts={() => {
                if (!isMutedTts) stopAiSpeech(false);
                setIsMutedTts((m) => !m);
              }}
              onInterruptAi={() => stopAiSpeech(true)}
              onSubmitVoiceTurn={(txt, src, wpm) =>
                void handleSubmitVoiceTurn(txt, src, wpm)
              }
              onOpenWisprStudio={() => setShowWisprStudio(true)}
            />
          </div>

          <div className="min-h-[360px] lg:min-h-0">
            <EstateInsightsPanel
              estate={estate}
              activeTab={sideTab}
              onTabChange={setSideTab}
              downPaymentPct={downPaymentPct}
              interestRate={interestRate}
              onChangeDownPayment={setDownPaymentPct}
              onChangeInterestRate={setInterestRate}
              confirmedBooking={confirmedBooking}
              onBookViewing={(booking) => {
                setConfirmedBooking(booking);
                if (isCallLive) {
                  speakText(
                    `Your VIP ${booking.tourType.replace(
                      /-/g,
                      " "
                    )} pass for ${estate.name} is confirmed for ${booking.day} at ${booking.time}.`
                  );
                }
              }}
            />
          </div>
        </section>
      </main>

      {/* Architectural Footer Strip */}
      <footer className="border-t border-white/8 bg-[#050609] px-6 py-2.5">
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-white/45">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-[#D4AF6A]">
              <Sparkles className="h-3 w-3" /> Spatial Voice Digital Twin
            </span>
            <span>•</span>
            <span>Wispr Flow Pro Desktop + 16kHz PCM WAV API</span>
            <span>•</span>
            <span>Barge-In &lt;15ms Interruption</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Shield className="h-3 w-3 text-[#2EE59D]" />
            <span>Vercel Fluid Compute · AI Gateway Ready</span>
          </div>
        </div>
      </footer>

      <WisprStudioModal
        isOpen={showWisprStudio}
        onClose={() => setShowWisprStudio(false)}
        estate={estate}
        wisprApiKey={wisprApiKey}
        onSaveApiKey={handleSaveApiKey}
        autoSendDelayMs={autoSendDelayMs}
        onChangeAutoSendDelay={setAutoSendDelayMs}
        stats={stats}
      />
    </div>
  );
}
