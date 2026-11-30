"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Compass, Sparkles, Volume2 } from "lucide-react";
import type { EstateRoom, LuxuryEstate, SpatialHotspot } from "@/data/estates";
import { ScrollReveal, SpotlightCard } from "@/components/MotionPrimitives";

interface StickyScrollytellingWalkthroughProps {
  estate: LuxuryEstate;
  onLaunchRoomIn360: (roomId: string) => void;
  onAskAdvisorAboutRoom: (room: EstateRoom) => void;
  onAskAdvisorAboutHotspot: (room: EstateRoom, spot: SpatialHotspot) => void;
}

export function StickyScrollytellingWalkthrough({
  estate,
  onLaunchRoomIn360,
  onAskAdvisorAboutRoom,
  onAskAdvisorAboutHotspot,
}: StickyScrollytellingWalkthroughProps) {
  const [focusedIndex, setFocusedIndex] = useState(0);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    setFocusedIndex(0);
  }, [estate.id]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    chapterRefs.current.forEach((node, idx) => {
      if (!node) return;
      const obs = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setFocusedIndex(idx);
            }
          }
        },
        { threshold: 0.45, rootMargin: "-15% 0px -25% 0px" }
      );
      obs.observe(node);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [estate.id, estate.rooms.length]);

  const currentRoom = estate.rooms[focusedIndex] ?? estate.rooms[0];

  const marqueeItems = [
    estate.architect.toUpperCase(),
    estate.energyRating.toUpperCase(),
    ...estate.rooms.flatMap((r) =>
      r.hotspots.map((h) => `${h.label.toUpperCase()} (${h.provenance.toUpperCase()})`)
    ),
    `${estate.sqft.toLocaleString()} SQ FT INTERIOR`,
    estate.neighborhood.toUpperCase(),
  ];

  return (
    <section
      id="architectural-walkthrough"
      className="relative border-y border-white/10 bg-[#07090E]"
    >
      {/* Infinite Provenance & Specification Marquee Ribbon */}
      <div className="overflow-hidden border-b border-white/10 bg-[#050608] py-4">
        <div className="animate-marquee flex items-center gap-10">
          {[...marqueeItems, ...marqueeItems].map((label, idx) => (
            <div
              key={`${label}-${idx}`}
              className="flex shrink-0 items-center gap-10 font-mono text-[11px] tracking-[0.26em] text-white/60"
            >
              <span>{label}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF6A]" />
            </div>
          ))}
        </div>
      </div>

      {/* Sticky Scrollytelling Editorial Container */}
      <div className="mx-auto max-w-[1680px] px-5 py-20 sm:px-10 lg:py-28">
        <ScrollReveal>
          <div className="max-w-3xl">
            <span className="font-mono text-xs uppercase tracking-[0.26em] text-[#D4AF6A]">
              03 / Spatial Narrative · Curated Walkthrough
            </span>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.06] text-[#F5F2EB]">
              Crafted in Stone, Light &amp; Proportion.
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-white/65">
              Scroll through each architectural volume of {estate.name}. Every material specification is synchronized directly with {estate.conciergePersona.name} on your live voice call.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left Sticky Cinematic Frame */}
          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <div className="relative h-[420px] sm:h-[540px] lg:h-[620px] w-full overflow-hidden rounded-3xl border border-white/12 bg-[#050608] shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
              {estate.rooms.map((rm, idx) => {
                const active = idx === focusedIndex;
                return (
                  <img
                    key={rm.id}
                    src={rm.imageUrl}
                    alt={rm.name}
                    className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-out ${
                      active
                        ? "opacity-100 scale-100"
                        : "opacity-0 scale-105 pointer-events-none"
                    }`}
                  />
                );
              })}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/40" />

              {/* Top Architectural Telemetry Pill */}
              <div className="absolute top-5 right-5 left-5 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-white/15 bg-black/65 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-widest text-[#D4AF6A] backdrop-blur-xl">
                  Space 0{focusedIndex + 1} / 0{estate.rooms.length} ·{" "}
                  {currentRoom.floorLevel}
                </span>
                <span className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-3.5 py-1.5 font-mono text-[11px] text-white/80 backdrop-blur-xl">
                  <Compass className="h-3.5 w-3.5 text-[#D4AF6A]" />
                  {currentRoom.compassBearing} · {currentRoom.ambientSoundProfile}
                </span>
              </div>

              {/* Bottom Active Room Caption & Quick 360 Jump */}
              <div className="absolute right-6 bottom-6 left-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4AF6A]">
                    {currentRoom.dimensions} · Ceiling {currentRoom.ceilingHeight}
                  </p>
                  <h3 className="mt-1 font-serif text-3xl sm:text-4xl text-[#F5F2EB]">
                    {currentRoom.name}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => onLaunchRoomIn360(currentRoom.id)}
                  className="flex items-center gap-2 rounded-full bg-[#F5F2EB] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#050608] transition hover:bg-[#D4AF6A]"
                >
                  <span>Open in 360° Stage</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Chapter Progress Dots */}
            <div className="mt-4 flex items-center gap-2">
              {estate.rooms.map((rm, idx) => (
                <button
                  key={rm.id}
                  type="button"
                  onClick={() => {
                    chapterRefs.current[idx]?.scrollIntoView({
                      behavior: "smooth",
                      block: "center",
                    });
                  }}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    idx === focusedIndex
                      ? "w-12 bg-[#D4AF6A]"
                      : "w-4 bg-white/20 hover:bg-white/40"
                  }`}
                  aria-label={`Jump to ${rm.name}`}
                />
              ))}
            </div>
          </div>

          {/* Right Scrollable Architectural Chapters */}
          <div className="space-y-16 lg:col-span-5 lg:py-8">
            {estate.rooms.map((rm, idx) => {
              const isFocused = idx === focusedIndex;
              return (
                <div
                  key={rm.id}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  className={`rounded-3xl border p-6 sm:p-8 transition-all duration-700 ${
                    isFocused
                      ? "border-[#D4AF6A]/55 bg-[#0D111A] shadow-[0_20px_60px_rgba(0,0,0,0.5)]"
                      : "border-white/10 bg-white/[0.015] opacity-65 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-4xl italic text-[#D4AF6A]">
                      0{idx + 1}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-widest text-white/50">
                      {rm.dimensions} · {rm.ceilingHeight}
                    </span>
                  </div>

                  <h3 className="mt-4 font-serif text-3xl font-normal text-[#F5F2EB]">
                    {rm.name}
                  </h3>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[#D4AF6A]">
                    {rm.subtitle}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-white/80">
                    {rm.aiNarration}
                  </p>

                  {/* Material Provenance Spotlight Cards */}
                  <div className="mt-6 space-y-3">
                    {rm.hotspots.map((spot) => (
                      <SpotlightCard
                        key={spot.id}
                        className="rounded-2xl border border-white/10 bg-black/40 p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-[10px] uppercase tracking-widest text-[#D4AF6A]">
                              {spot.provenance}
                            </span>
                            <h4 className="mt-0.5 font-serif text-lg text-[#F5F2EB]">
                              {spot.label}
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => onAskAdvisorAboutHotspot(rm, spot)}
                            className="shrink-0 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[11px] text-white/85 transition hover:border-[#D4AF6A] hover:text-[#D4AF6A]"
                          >
                            Ask Advisor
                          </button>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                          {spot.summary}
                        </p>
                        <p className="mt-2 font-mono text-[11px] text-white/50">
                          {spot.specification}
                        </p>
                      </SpotlightCard>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                    <button
                      type="button"
                      onClick={() => onAskAdvisorAboutRoom(rm)}
                      className="flex items-center gap-2 rounded-full bg-[#D4AF6A]/15 border border-[#D4AF6A]/45 px-4 py-2 text-xs font-medium text-[#F5F2EB] transition hover:bg-[#D4AF6A] hover:text-[#050608]"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      Have {estate.conciergePersona.name.split(" ")[0]} Narrate Live
                    </button>

                    <button
                      type="button"
                      onClick={() => onLaunchRoomIn360(rm.id)}
                      className="flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs text-white/75 transition hover:border-white/40 hover:text-white"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#D4AF6A]" />
                      Inspect in 360°
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
