"use client";

import React, { useEffect, useRef } from "react";
import { ArrowDownRight, Compass, MapPin, Phone } from "lucide-react";
import { LUXURY_ESTATES, type LuxuryEstate } from "@/data/estates";

interface EditorialHeroProps {
  estate: LuxuryEstate;
  isCallLive: boolean;
  onSwitchEstate: (estateId: string) => void;
  onStartVoiceTour: () => void;
  onEnterSpatialStage: () => void;
}

export function EditorialHero({
  estate,
  isCallLive,
  onSwitchEstate,
  onStartVoiceTour,
  onEnterSpatialStage,
}: EditorialHeroProps) {
  const imageLayerRef = useRef<HTMLDivElement | null>(null);
  const textLayerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y > 1100) return;
        if (imageLayerRef.current) {
          imageLayerRef.current.style.transform = `translate3d(0, ${
            y * 0.26
          }px, 0) scale(${1.04 + y * 0.00014})`;
        }
        if (textLayerRef.current) {
          textLayerRef.current.style.transform = `translate3d(0, ${
            y * -0.1
          }px, 0)`;
          textLayerRef.current.style.opacity = `${Math.max(0, 1 - y / 720)}`;
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section className="relative min-h-[88vh] w-full overflow-hidden border-b border-white/10 bg-[#050608] flex flex-col justify-between">
      {/* Parallax Architectural Backdrop */}
      <div
        ref={imageLayerRef}
        className="pointer-events-none absolute inset-0 will-change-transform scale-[1.04]"
      >
        <img
          key={estate.id}
          src={estate.rooms[0].imageUrl}
          alt={estate.name}
          className="h-full w-full object-cover transition-opacity duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050608]/92 via-[#050608]/58 to-[#050608]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/25 to-[#050608]/55" />
      </div>

      {/* Top Editorial Coordinates Ribbon */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1680px] flex-wrap items-center justify-between gap-4 px-5 pt-8 sm:px-10">
        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#D4AF6A]">
          <span>01 / Private Collection</span>
          <span className="text-white/25">—</span>
          <span className="text-white/75">{estate.mlsId}</span>
        </div>

        <div className="hidden sm:flex items-center gap-4 font-mono text-[11px] text-white/65">
          <span className="flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-[#D4AF6A]" />
            {estate.coordinates}
          </span>
          <span className="text-white/20">|</span>
          <span>ELEV {estate.rooms[0].elevationFt} FT</span>
        </div>
      </div>

      {/* Center Editorial Display Title */}
      <div
        ref={textLayerRef}
        className="relative z-10 mx-auto my-auto w-full max-w-[1680px] px-5 py-14 sm:px-10 will-change-transform"
      >
        <div className="max-w-4xl">
          <p className="flex items-center gap-2 text-xs sm:text-sm uppercase tracking-[0.26em] text-[#D4AF6A]">
            <MapPin className="h-4 w-4" />
            {estate.location}
          </p>

          <h1 className="mt-4 font-serif text-5xl sm:text-7xl lg:text-[5.5rem] font-normal leading-[0.98] tracking-tight text-[#F5F2EB]">
            {estate.name}
          </h1>

          <p className="mt-4 max-w-2xl font-serif text-xl sm:text-2xl italic text-white/80">
            {estate.tagline} — Architecture by {estate.architect}
          </p>

          {/* Key Architectural Figures Strip */}
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 border-y border-white/12 py-4">
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-white/45">
                Offering
              </span>
              <span className="font-serif text-2xl sm:text-3xl text-[#F5F2EB]">
                {estate.priceFormatted}
              </span>
            </div>
            <div className="h-8 w-px bg-white/12 hidden sm:block" />
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-white/45">
                Interior Scale
              </span>
              <span className="font-mono text-base sm:text-lg text-[#F5F2EB]">
                {estate.sqft.toLocaleString()} SQ FT
              </span>
            </div>
            <div className="h-8 w-px bg-white/12 hidden sm:block" />
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-white/45">
                Residence
              </span>
              <span className="font-mono text-base sm:text-lg text-[#F5F2EB]">
                {estate.bedrooms} BD · {estate.bathrooms} BA
              </span>
            </div>
            <div className="h-8 w-px bg-white/12 hidden sm:block" />
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-white/45">
                Private Advisor
              </span>
              <span className="text-sm sm:text-base text-[#D4AF6A]">
                {estate.conciergePersona.name}
              </span>
            </div>
          </div>

          {/* Primary Editorial Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartVoiceTour}
              className="group flex items-center gap-3 rounded-full bg-[#F5F2EB] px-7 py-4 text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-[#050608] shadow-[0_12px_40px_rgba(245,242,235,0.2)] transition-all duration-300 hover:bg-[#D4AF6A] hover:scale-[1.02]"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
              </span>
              <Phone className="h-4 w-4" />
              {isCallLive
                ? `Return to Call with ${estate.conciergePersona.name.split(" ")[0]}`
                : `Live Voice Tour with ${estate.conciergePersona.name.split(" ")[0]}`}
            </button>

            <button
              type="button"
              onClick={onEnterSpatialStage}
              className="group flex items-center gap-2.5 rounded-full border border-white/25 bg-black/40 px-6 py-4 text-xs sm:text-sm font-medium uppercase tracking-[0.16em] text-[#F5F2EB] backdrop-blur-xl transition hover:border-[#D4AF6A] hover:bg-white/10"
            >
              <span>Explore 360° Residence</span>
              <ArrowDownRight className="h-4 w-4 text-[#D4AF6A] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Portfolio Collection Selector + Scroll Cue */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1680px] flex-col justify-between gap-6 px-5 pb-8 sm:px-10 lg:flex-row lg:items-end">
        <div className="grid gap-3 sm:grid-cols-3 lg:max-w-4xl flex-1">
          {LUXURY_ESTATES.map((item, idx) => {
            const active = item.id === estate.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSwitchEstate(item.id)}
                className={`group flex items-center gap-3.5 rounded-2xl border p-2.5 text-left backdrop-blur-xl transition-all duration-300 ${
                  active
                    ? "border-[#D4AF6A] bg-white/[0.1] shadow-[0_10px_35px_rgba(0,0,0,0.45)]"
                    : "border-white/12 bg-black/45 hover:border-white/30 hover:bg-white/[0.06]"
                }`}
              >
                <img
                  src={item.rooms[0].imageUrl}
                  alt={item.name}
                  className="h-14 w-16 shrink-0 rounded-xl object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="min-w-0">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#D4AF6A]">
                    0{idx + 1} · {item.shortLocation}
                  </span>
                  <p className="font-serif text-base font-medium text-[#F5F2EB]">
                    {item.name}
                  </p>
                  <p className="font-mono text-xs text-white/65">
                    {item.priceFormatted}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Animated Vertical Scroll Cue */}
        <button
          type="button"
          onClick={onEnterSpatialStage}
          className="hidden lg:flex items-center gap-3 self-end text-left group"
        >
          <div className="text-right">
            <span className="block font-mono text-[10px] uppercase tracking-[0.24em] text-[#D4AF6A]">
              Scroll to Experience
            </span>
            <span className="text-xs text-white/55 group-hover:text-white transition">
              Spatial Twin · Walkthrough · Ownership
            </span>
          </div>
          <div className="relative h-14 w-[2px] overflow-hidden bg-white/15">
            <div className="h-full w-full bg-[#D4AF6A] animate-scroll-line" />
          </div>
        </button>
      </div>
    </section>
  );
}
