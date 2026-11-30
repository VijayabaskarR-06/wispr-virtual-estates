"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, Phone, PhoneOff, Volume2, VolumeX } from "lucide-react";
import {
  getEstateById,
  LUXURY_ESTATES,
  type LightingMood,
  type SpatialHotspot,
} from "@/data/estates";
import type { ConciergeTurnResult } from "@/app/api/tour/concierge/route";
import { EditorialHero } from "@/components/EditorialHero";
import { SpatialViewport } from "@/components/SpatialViewport";
import { StickyScrollytellingWalkthrough } from "@/components/StickyScrollytellingWalkthrough";
import {
  EstateInsightsPanel,
  type SidePanelTab,
} from "@/components/EstateInsightsPanel";
import {
  LiveVoiceCallConsole,
  type TranscriptEntry,
  type VoiceTurnSource,
} from "@/components/LiveVoiceCallConsole";
import { ScrollReveal } from "@/components/MotionPrimitives";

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

  // Scroll telemetry for top progress bar & floating voice island
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [showFloatingIsland, setShowFloatingIsland] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const scrollTop = window.scrollY;
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${pct}%`;
        }
        setShowFloatingIsland(scrollTop > 1350);
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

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

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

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
    [
      activeRoom.id,
      estate,
      scrollToSection,
      speakText,
      stopAiSpeech,
      transcriptLog,
    ]
  );

  return (
    <div className="luxury-grain min-h-screen bg-[#050608] text-[#F5F2EB]">
      {/* Fixed Hairline Champagne Scroll-Progress Indicator */}
      <div className="fixed top-0 right-0 left-0 z-50 h-[2px] bg-white/[0.06]">
        <div
          ref={progressBarRef}
          className="h-full w-0 bg-gradient-to-r from-[#D4AF6A] via-[#F5F2EB] to-[#D4AF6A]"
        />
      </div>

      {/* Minimalist Architectural Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050608]/85 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-10">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-3 text-left"
          >
            <span className="font-serif text-2xl font-semibold tracking-[0.18em] text-[#F5F2EB]">
              AURA
            </span>
            <span className="h-4 w-px bg-white/15" />
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/55">
              Private Estates
            </span>
          </button>

          {/* Editorial Chapter Navigation */}
          <nav className="hidden lg:flex items-center gap-7 font-mono text-[11px] uppercase tracking-[0.18em] text-white/60">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="transition hover:text-[#D4AF6A]"
            >
              01 Collection
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("spatial-stage")}
              className="transition hover:text-[#D4AF6A]"
            >
              02 360° Studio
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("architectural-walkthrough")}
              className="transition hover:text-[#D4AF6A]"
            >
              03 Walkthrough
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("residence-overview")}
              className="transition hover:text-[#D4AF6A]"
            >
              04 Dossier
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("ownership-calculator")}
              className="transition hover:text-[#D4AF6A]"
            >
              05 Ownership
            </button>
          </nav>

          {/* Right Live Call Pill */}
          <div className="flex items-center gap-3">
            <span className="hidden xl:inline font-mono text-xs text-white/50">
              {estate.conciergePersona.phoneDisplay}
            </span>
            {!isCallLive ? (
              <button
                type="button"
                onClick={() => {
                  handleStartCall();
                  scrollToSection("spatial-stage");
                }}
                className="flex items-center gap-2 rounded-full border border-[#D4AF6A]/55 bg-[#D4AF6A]/15 px-4 py-1.5 text-xs font-medium text-[#F5F2EB] transition hover:bg-[#D4AF6A] hover:text-[#050608]"
              >
                <Phone className="h-3.5 w-3.5" />
                Call {estate.conciergePersona.name.split(" ")[0]}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => scrollToSection("spatial-stage")}
                className="flex items-center gap-2 rounded-full border border-emerald-500/45 bg-emerald-500/15 px-4 py-1.5 text-xs font-medium text-emerald-400"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                On Call · {estate.conciergePersona.name.split(" ")[0]}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Chapter 01: Full-Bleed Parallax Editorial Hero */}
      <EditorialHero
        estate={estate}
        isCallLive={isCallLive}
        onSwitchEstate={handleSwitchEstate}
        onStartVoiceTour={() => {
          if (!isCallLive) handleStartCall();
          scrollToSection("spatial-stage");
        }}
        onEnterSpatialStage={() => scrollToSection("spatial-stage")}
      />

      {/* Chapter 02: Interactive 360° Spatial Command & Live Voice Advisor */}
      <section
        id="spatial-stage"
        className="mx-auto max-w-[1680px] px-5 py-20 sm:px-10 lg:py-24"
      >
        <ScrollReveal>
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.26em] text-[#D4AF6A]">
                02 / Interactive 360° Digital Twin &amp; Live Voice Studio
              </span>
              <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-normal text-[#F5F2EB]">
                Explore Every Angle on a Live Call.
              </h2>
            </div>
            <p className="max-w-md text-xs sm:text-sm text-white/60">
              Drag inside the viewport to look 360° around {activeRoom.name}, shift solar lighting, or speak directly with {estate.conciergePersona.name}.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={100}>
          <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
            <div className="h-[520px] sm:h-[620px] lg:col-span-8 lg:h-[700px]">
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

            <div className="lg:col-span-4 lg:h-[700px]">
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
                onSubmitVoiceTurn={(txt, src) =>
                  void handleSubmitVoiceTurn(txt, src)
                }
              />
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Chapter 03: Sticky Scrollytelling Architectural Walkthrough + Marquee */}
      <StickyScrollytellingWalkthrough
        estate={estate}
        onLaunchRoomIn360={(roomId) => {
          setActiveRoomId(roomId);
          scrollToSection("spatial-stage");
        }}
        onAskAdvisorAboutRoom={(room) => {
          setActiveRoomId(room.id);
          if (!isCallLive) handleStartCall();
          scrollToSection("spatial-stage");
          void handleSubmitVoiceTurn(
            `Walk me through the ${room.name}.`,
            "quick-prompt"
          );
        }}
        onAskAdvisorAboutHotspot={(room, spot) => {
          setActiveRoomId(room.id);
          setActiveHotspot(spot);
          if (!isCallLive) handleStartCall();
          scrollToSection("spatial-stage");
          void handleSubmitVoiceTurn(
            `Tell me about the ${spot.label} in the ${room.name}.`,
            "quick-prompt"
          );
        }}
      />

      {/* Chapters 04 & 05: Spotlight Architectural Dossier, Wealth Atelier & VIP Pass */}
      <EstateInsightsPanel
        estate={estate}
        activeRoom={activeRoom}
        activeTab={sideTab}
        onSelectRoom={(roomId) => {
          setActiveRoomId(roomId);
          scrollToSection("spatial-stage");
        }}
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

      {/* Editorial Brokerage Closing Footer */}
      <footer className="border-t border-white/10 bg-[#040507] px-5 py-16 sm:px-10">
        <div className="mx-auto flex max-w-[1680px] flex-col justify-between gap-10 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#D4AF6A]">
              Aura International Realty
            </p>
            <h3 className="mt-2 font-serif text-3xl sm:text-4xl text-[#F5F2EB]">
              Private Architectural Advisory.
            </h3>
            <p className="mt-2 text-xs text-white/50">
              New York · Malibu · Kyoto · Private Client Desk {estate.conciergePersona.phoneDisplay}
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2 self-start rounded-full border border-white/15 px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-white/75 transition hover:border-[#D4AF6A] hover:text-white md:self-auto"
          >
            <span>Back to Top</span>
            <ArrowUp className="h-3.5 w-3.5 text-[#D4AF6A]" />
          </button>
        </div>
      </footer>

      {/* Floating Dynamic Voice Island when Scrolled Away During Active Call */}
      {isCallLive && showFloatingIsland ? (
        <div className="fixed right-4 bottom-6 left-4 z-50 flex justify-center pointer-events-none">
          <div className="pointer-events-auto flex max-w-xl items-center gap-3 rounded-full border border-[#D4AF6A]/45 bg-[#090C12]/92 px-4 py-2.5 shadow-[0_20px_60px_rgba(0,0,0,0.8)] backdrop-blur-2xl">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400 animate-pulse" />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#D4AF6A]">
                Live Call · {estate.conciergePersona.name}
              </p>
              <p className="truncate text-xs text-white/80">
                {liveCaption || "Listening as you browse the residence..."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection("spatial-stage")}
              className="rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-white/20"
            >
              Studio
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isMutedTts) stopAiSpeech();
                setIsMutedTts((m) => !m);
              }}
              className="rounded-full p-1.5 text-white/75 hover:bg-white/10"
              aria-label="Toggle speaker"
            >
              {isMutedTts ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#D4AF6A]" />
              )}
            </button>
            <button
              type="button"
              onClick={handleEndCall}
              className="rounded-full bg-rose-600 p-2 text-white hover:bg-rose-500"
              aria-label="End call"
            >
              <PhoneOff className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
