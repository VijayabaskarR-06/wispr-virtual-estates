"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Phone } from "lucide-react";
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

  const [isCallLive, setIsCallLive] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [liveCaption, setLiveCaption] = useState("");
  const [isProcessingTurn, setIsProcessingTurn] = useState(false);
  const [isMutedTts, setIsMutedTts] = useState(false);
  const [transcriptLog, setTranscriptLog] = useState<TranscriptEntry[]>([]);

  const [downPaymentPct, setDownPaymentPct] = useState(30);
  const [interestRate, setInterestRate] = useState(5.85);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    day: string;
    time: string;
    tourType: "private-in-person" | "helicopter-arrival" | "architect-led";
  } | null>(null);

  const isMutedRef = useRef(isMutedTts);
  useEffect(() => {
    isMutedRef.current = isMutedTts;
  }, [isMutedTts]);

  const stopAiSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsAiSpeaking(false);
    setLiveCaption("");
  }, []);

  const speakText = useCallback((text: string) => {
    setLiveCaption(text);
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
    utterance.onend = () => {
      setIsAiSpeaking(false);
      setLiveCaption("");
    };
    utterance.onerror = () => {
      setIsAiSpeaking(false);
      setLiveCaption("");
    };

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
    stopAiSpeech();
    setIsCallLive(false);
  }, [stopAiSpeech]);

  const handleSwitchEstate = useCallback(
    (nextEstateId: string) => {
      const nextEstate = getEstateById(nextEstateId);
      setSelectedEstateId(nextEstate.id);
      setActiveRoomId(nextEstate.rooms[0].id);
      setActiveHotspot(null);
      setLightingMood("golden");
      if (isCallLive) {
        const msg = `We're now at ${nextEstate.name} in ${nextEstate.shortLocation}. ${nextEstate.rooms[0].aiNarration}`;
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

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSubmitVoiceTurn = useCallback(
    async (transcript: string, source: VoiceTurnSource) => {
      stopAiSpeech();

      const buyerEntry: TranscriptEntry = {
        id: `buyer-${Date.now()}`,
        role: "buyer",
        text: transcript,
        timestamp: nowTime(),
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

        let targetEstate = estate;
        if (result.switchEstateId && result.switchEstateId !== estate.id) {
          targetEstate = getEstateById(result.switchEstateId);
          setSelectedEstateId(targetEstate.id);
          setActiveRoomId(result.navigateRoomId ?? targetEstate.rooms[0].id);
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
          if (result.openTab === "mortgage") {
            setTimeout(() => scrollToSection("ownership-calculator"), 150);
          } else if (result.openTab === "schedule") {
            setTimeout(() => scrollToSection("private-viewing"), 150);
          }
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

        setTranscriptLog((prev) => [
          ...prev,
          {
            id: `concierge-${Date.now()}`,
            role: "concierge",
            text: result.spokenResponse,
            timestamp: nowTime(),
          },
        ]);

        speakText(result.spokenResponse);
      } catch {
        const fallbackLine =
          "I'm right here on the line — please go ahead or choose any room in the residence.";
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
    [activeRoom.id, estate, speakText, stopAiSpeech, transcriptLog]
  );

  return (
    <div className="min-h-screen bg-[#06070A] text-[#F5F2EB]">
      {/* Sticky Luxury Brokerage Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#06070A]/92 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <span className="font-serif text-2xl font-semibold tracking-[0.14em] text-[#F5F2EB]">
                AURA
              </span>
              <span className="h-4 w-px bg-white/15" />
              <span className="text-[11px] uppercase tracking-[0.22em] text-white/55">
                International Realty
              </span>
            </div>

            {/* Section Jump Links */}
            <nav className="hidden 2xl:flex items-center gap-4 border-l border-white/10 pl-4 text-xs text-white/65">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="hover:text-white transition"
              >
                360° Tour
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("residence-overview")}
                className="hover:text-white transition"
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("ownership-calculator")}
                className="hover:text-white transition"
              >
                Ownership
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("private-viewing")}
                className="hover:text-white transition"
              >
                Private Viewing
              </button>
            </nav>
          </div>

          {/* Residence Switcher — Wraps cleanly on smaller screens */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/10 bg-[#0B0E15] p-1">
            {LUXURY_ESTATES.map((item) => {
              const selected = item.id === estate.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSwitchEstate(item.id)}
                  className={`flex items-center gap-2 rounded-xl pr-3 pl-1.5 py-1 text-xs font-medium transition ${
                    selected
                      ? "bg-[#F5F2EB] text-[#07090E] font-semibold shadow"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  <img
                    src={item.rooms[0].imageUrl}
                    alt={item.name}
                    className="h-6 w-6 rounded-lg object-cover"
                  />
                  <span>{item.name}</span>
                  <span
                    className={`font-mono text-[10px] ${
                      selected ? "text-[#07090E]/75" : "text-[#D4AF6A]"
                    }`}
                  >
                    {item.priceFormatted}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Advisor Status & Quick Jump */}
          <div className="hidden xl:flex items-center gap-3">
            <span className="font-mono text-xs text-white/55">
              {estate.conciergePersona.phoneDisplay}
            </span>
            {!isCallLive ? (
              <button
                type="button"
                onClick={handleStartCall}
                className="flex items-center gap-1.5 rounded-full border border-[#D4AF6A]/50 bg-[#D4AF6A]/15 px-4 py-1.5 text-xs font-medium text-[#F5F2EB] transition hover:bg-[#D4AF6A] hover:text-[#06070A]"
              >
                <Phone className="h-3.5 w-3.5" />
                Live Private Tour
              </button>
            ) : (
              <span className="flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                Connected with {estate.conciergePersona.name.split(" ")[0]}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Fully Scrollable Page Body */}
      <main className="mx-auto max-w-[1680px] space-y-8 px-4 py-5 sm:px-6 sm:py-6 pb-16">
        {/* Top Hero Stage: 360° Residence Viewport + Full-Height Live Voice Advisor */}
        <div className="grid gap-5 lg:grid-cols-12 lg:items-stretch">
          <div className="h-[520px] sm:h-[620px] lg:col-span-8 lg:h-[690px]">
            <SpatialViewport
              estate={estate}
              activeRoom={activeRoom}
              activeHotspot={activeHotspot}
              lightingMood={lightingMood}
              isCallLive={isCallLive}
              isAiSpeaking={isAiSpeaking}
              liveCaption={liveCaption}
              onSelectRoom={(roomId) => setActiveRoomId(roomId)}
              onSelectHotspot={(spot) => setActiveHotspot(spot)}
              onChangeLighting={(mood) => setLightingMood(mood)}
              onAskAboutHotspot={(spot) => {
                if (!isCallLive) handleStartCall();
                void handleSubmitVoiceTurn(
                  `Tell me more about the ${spot.label}.`,
                  "quick-prompt"
                );
              }}
            />
          </div>

          <div className="lg:col-span-4 lg:h-[690px]">
            <LiveVoiceCallConsole
              estate={estate}
              isCallLive={isCallLive}
              isAiSpeaking={isAiSpeaking}
              isProcessingTurn={isProcessingTurn}
              isMutedTts={isMutedTts}
              transcriptLog={transcriptLog}
              onStartCall={handleStartCall}
              onEndCall={handleEndCall}
              onToggleMuteTts={() => {
                if (!isMutedTts) stopAiSpeech();
                setIsMutedTts((m) => !m);
              }}
              onInterruptAi={stopAiSpeech}
              onSubmitVoiceTurn={(txt, src) => void handleSubmitVoiceTurn(txt, src)}
            />
          </div>
        </div>

        {/* Full Unclipped Scrollable Residence Overview, Ownership & Private Viewing Sections */}
        <EstateInsightsPanel
          estate={estate}
          activeRoom={activeRoom}
          activeTab={sideTab}
          onSelectRoom={(roomId) => setActiveRoomId(roomId)}
          downPaymentPct={downPaymentPct}
          interestRate={interestRate}
          onChangeDownPayment={setDownPaymentPct}
          onChangeInterestRate={setInterestRate}
          confirmedBooking={confirmedBooking}
          onBookViewing={(booking) => {
            setConfirmedBooking(booking);
            if (isCallLive) {
              speakText(
                `Wonderful — I've scheduled your ${booking.tourType.replace(
                  /-/g,
                  " "
                )} at ${estate.name} for ${booking.day} at ${booking.time}.`
              );
            }
          }}
        />
      </main>

      {/* Clean Brokerage Footer */}
      <footer className="border-t border-white/10 bg-[#050609] px-6 py-6">
        <div className="mx-auto flex max-w-[1680px] flex-col items-center justify-between gap-3 text-xs text-white/45 sm:flex-row">
          <span>© Aura International Realty · Private Client Advisory</span>
          <span>New York · Malibu · Kyoto</span>
        </div>
      </footer>
    </div>
  );
}
