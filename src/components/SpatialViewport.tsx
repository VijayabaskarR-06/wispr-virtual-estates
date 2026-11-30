"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Compass,
  Expand,
  Eye,
  Layers,
  Maximize2,
  Moon,
  Move,
  Sparkles,
  Sun,
  Sunset,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type {
  EstateRoom,
  LightingMood,
  LuxuryEstate,
  SpatialHotspot,
} from "@/data/estates";

interface SpatialViewportProps {
  estate: LuxuryEstate;
  activeRoom: EstateRoom;
  activeHotspot: SpatialHotspot | null;
  lightingMood: LightingMood;
  isCallLive: boolean;
  isAiSpeaking: boolean;
  onSelectRoom: (roomId: string) => void;
  onSelectHotspot: (hotspot: SpatialHotspot | null) => void;
  onChangeLighting: (mood: LightingMood) => void;
  onAskAboutHotspot: (hotspot: SpatialHotspot) => void;
}

const LIGHTING_FILTERS: Record<
  LightingMood,
  { label: string; filter: string; overlay: string }
> = {
  golden: {
    label: "Golden Dusk",
    filter: "brightness(1.02) contrast(1.05) saturate(1.12)",
    overlay:
      "radial-gradient(circle at 70% 28%, rgba(245, 184, 108, 0.16), rgba(10, 12, 18, 0.28) 72%)",
  },
  daylight: {
    label: "Solar Noon",
    filter: "brightness(1.16) contrast(1.02) saturate(1.04) hue-rotate(-4deg)",
    overlay:
      "radial-gradient(circle at 50% 15%, rgba(224, 242, 254, 0.18), rgba(12, 18, 28, 0.14) 75%)",
  },
  midnight: {
    label: "Architectural Night",
    filter: "brightness(0.74) contrast(1.18) saturate(0.92) hue-rotate(8deg)",
    overlay:
      "radial-gradient(circle at 50% 45%, rgba(212, 175, 106, 0.12), rgba(4, 7, 15, 0.62) 78%)",
  },
};

export function SpatialViewport({
  estate,
  activeRoom,
  activeHotspot,
  lightingMood,
  isCallLive,
  isAiSpeaking,
  onSelectRoom,
  onSelectHotspot,
  onChangeLighting,
  onAskAboutHotspot,
}: SpatialViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [yaw, setYaw] = useState(activeRoom.initialYaw);
  const [pitch, setPitch] = useState(activeRoom.initialPitch);
  const [zoom, setZoom] = useState(1.16);
  const [isDragging, setIsDragging] = useState(false);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [showBlueprintModal, setShowBlueprintModal] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; yaw: number; pitch: number }>({
    x: 0,
    y: 0,
    yaw: 0,
    pitch: 0,
  });

  // Smoothly re-center when switching rooms
  useEffect(() => {
    setYaw(activeRoom.initialYaw);
    setPitch(activeRoom.initialPitch);
    setZoom(1.16);
  }, [activeRoom.id, activeRoom.initialYaw, activeRoom.initialPitch]);

  // Smoothly pan toward focused hotspot when AI or user highlights one
  useEffect(() => {
    if (activeHotspot) {
      const targetYaw = ((50 - activeHotspot.x) / 50) * 12;
      const targetPitch = ((50 - activeHotspot.y) / 50) * 6;
      setYaw(Math.max(-14, Math.min(14, targetYaw)));
      setPitch(Math.max(-8, Math.min(8, targetPitch)));
      setZoom(1.24);
      setAutoOrbit(false);
    }
  }, [activeHotspot]);

  // Gentle architectural camera drift when idle
  useEffect(() => {
    if (!autoOrbit || isDragging || activeHotspot) return;
    let frameId = 0;
    const start = performance.now();
    const animate = (now: number) => {
      const t = (now - start) / 1000;
      setYaw(Math.sin(t * 0.22) * 5.5);
      setPitch(Math.cos(t * 0.16) * 2.0);
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [autoOrbit, isDragging, activeHotspot]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest("button")) return;
      setIsDragging(true);
      setAutoOrbit(false);
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        yaw,
        pitch,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [yaw, pitch]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      const nextYaw = Math.max(-15, Math.min(15, dragStartRef.current.yaw + dx * 0.04));
      const nextPitch = Math.max(-8, Math.min(8, dragStartRef.current.pitch + dy * 0.03));
      setYaw(nextYaw);
      setPitch(nextPitch);
    },
    [isDragging]
  );

  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      void containerRef.current.requestFullscreen();
    } else {
      void document.exitFullscreen();
    }
  }, []);

  const moodStyle = LIGHTING_FILTERS[lightingMood];
  const dynamicCompassDeg = Math.round(
    (parseInt(activeRoom.compassBearing, 10) || 240) - yaw * 2.2
  );

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-[#07080B] select-none ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {/* 360° Spatial Perspective Layer */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          transform: `perspective(1200px) rotateY(${-yaw * 0.42}deg) rotateX(${
            pitch * 0.35
          }deg) translate3d(${yaw * 1.1}%, ${pitch * 0.9}%, 0) scale(${zoom})`,
          transition: isDragging
            ? "none"
            : "transform 850ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {/* Architectural Scene Render */}
        <img
          src={activeRoom.imageUrl}
          alt={`${estate.name} — ${activeRoom.name}`}
          draggable={false}
          className="h-full w-full object-cover transition-[filter] duration-700"
          style={{ filter: moodStyle.filter }}
        />

        {/* Atmospheric Lighting Shader */}
        <div
          className="pointer-events-none absolute inset-0 transition-all duration-700"
          style={{ background: moodStyle.overlay }}
        />

        {/* Subtle Architectural Perspective Grid Overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)",
            backgroundSize: "96px 96px",
          }}
        />

        {/* Interactive Spatial Architectural Hotspots */}
        {activeRoom.hotspots.map((hotspot, index) => {
          const isSelected = activeHotspot?.id === hotspot.id;
          return (
            <div
              key={hotspot.id}
              style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectHotspot(isSelected ? null : hotspot);
                }}
                className={`group relative flex items-center gap-2 rounded-full border px-3 py-1.5 backdrop-blur-md transition-all duration-300 ${
                  isSelected
                    ? "border-[#D4AF6A] bg-[#0B0E14]/95 text-[#F5F2EB] shadow-[0_0_30px_rgba(212,175,106,0.5)] scale-105"
                    : "border-white/25 bg-[#0B0E14]/70 text-white/90 hover:border-[#D4AF6A]/80 hover:bg-[#0B0E14]/90"
                }`}
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span
                    className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                      isSelected ? "bg-[#2EE59D]" : "bg-[#D4AF6A]"
                    }`}
                  />
                  <span
                    className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                      isSelected ? "bg-[#2EE59D]" : "bg-[#D4AF6A]"
                    }`}
                  />
                </span>
                <span className="font-mono text-[10px] tracking-widest text-[#D4AF6A]">
                  0{index + 1}
                </span>
                <span className="text-xs font-medium tracking-wide whitespace-nowrap">
                  {hotspot.label}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Vignette Framing */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06070A]/90 via-transparent to-[#06070A]/65" />

      {/* Top Spatial Telemetry Bar */}
      <div className="absolute top-4 right-4 left-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-white/12 bg-[#090B10]/80 px-3.5 py-1.5 backdrop-blur-xl">
          <span
            className={`h-2 w-2 rounded-full ${
              isCallLive
                ? "bg-[#2EE59D] shadow-[0_0_10px_#2EE59D] animate-pulse"
                : "bg-[#D4AF6A]"
            }`}
          />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F5F2EB]">
            {isCallLive ? "LIVE SPATIAL VOICE SYNC" : "INTERACTIVE 360° DIGITAL TWIN"}
          </span>
          <span className="hidden sm:inline text-white/25">|</span>
          <span className="hidden sm:flex items-center gap-1 font-mono text-[11px] text-[#9A958B]">
            <Compass className="h-3.5 w-3.5 text-[#D4AF6A]" />
            {dynamicCompassDeg}° · ELV {activeRoom.elevationFt} FT
          </span>
        </div>

        {/* Lighting & Viewport Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/12 bg-[#090B10]/80 p-1 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => onChangeLighting("daylight")}
            title="Solar Noon Lighting"
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              lightingMood === "daylight"
                ? "bg-[#D4AF6A] text-[#090B10]"
                : "text-white/70 hover:text-white"
            }`}
          >
            <Sun className="h-3 w-3" />
            <span className="hidden md:inline">Day</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeLighting("golden")}
            title="Golden Dusk Lighting"
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              lightingMood === "golden"
                ? "bg-[#D4AF6A] text-[#090B10]"
                : "text-white/70 hover:text-white"
            }`}
          >
            <Sunset className="h-3 w-3" />
            <span className="hidden md:inline">Dusk</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeLighting("midnight")}
            title="Architectural Night Lighting"
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              lightingMood === "midnight"
                ? "bg-[#D4AF6A] text-[#090B10]"
                : "text-white/70 hover:text-white"
            }`}
          >
            <Moon className="h-3 w-3" />
            <span className="hidden md:inline">Night</span>
          </button>

          <div className="mx-1 h-3.5 w-px bg-white/15" />

          <button
            type="button"
            onClick={() => setAutoOrbit((v) => !v)}
            title="Toggle Cinematic Orbit"
            className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
              autoOrbit
                ? "bg-white/15 text-[#2EE59D]"
                : "text-white/60 hover:text-white"
            }`}
          >
            3D Orbit
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.08).toFixed(2)))}
            title="Zoom In"
            className="rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1.04, +(z - 0.08).toFixed(2)))}
            title="Zoom Out"
            className="rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title="Fullscreen Spatial View"
            className="rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Focused Hotspot Inspection Card */}
      {activeHotspot ? (
        <div className="absolute top-16 right-4 z-30 w-80 max-w-[calc(100%-2rem)] rounded-2xl border border-[#D4AF6A]/45 bg-[#0A0D14]/92 p-4 backdrop-blur-2xl shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-block rounded-full bg-[#D4AF6A]/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[#D4AF6A]">
                {activeHotspot.category} · {activeHotspot.provenance}
              </span>
              <h4 className="mt-1.5 font-serif text-xl font-medium text-[#F5F2EB]">
                {activeHotspot.label}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => onSelectHotspot(null)}
              className="rounded-full p-1 text-white/50 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-white/80">
            {activeHotspot.summary}
          </p>
          <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 font-mono text-[11px] text-[#D4AF6A]">
            {activeHotspot.specification}
          </div>
          <button
            type="button"
            onClick={() => onAskAboutHotspot(activeHotspot)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF6A] px-3 py-2 text-xs font-semibold text-[#080A0F] transition hover:bg-[#e3c283]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask AI Concierge on Voice Call
          </button>
        </div>
      ) : null}

      {/* AI Live Voice Subtitle / Spatial Narration Banner */}
      {isAiSpeaking ? (
        <div className="pointer-events-none absolute right-6 bottom-28 left-6 z-20 flex justify-center">
          <div className="flex max-w-2xl items-center gap-3 rounded-2xl border border-[#2EE59D]/40 bg-[#080B11]/88 px-4 py-2.5 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
            <Volume2 className="h-4 w-4 shrink-0 text-[#2EE59D] animate-pulse" />
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#2EE59D]">
              {estate.conciergePersona.name} Speaking · Interruptible via Wispr Flow
            </span>
          </div>
        </div>
      ) : null}

      {/* Bottom Spatial HUD: Room Info + Room Switcher + Radar Mini-Map */}
      <div className="absolute right-4 bottom-4 left-4 z-20 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between pointer-events-none">
        {/* Active Room Architectural Caption */}
        <div className="pointer-events-auto max-w-xl rounded-2xl border border-white/12 bg-[#090B10]/82 p-4 backdrop-blur-xl">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#D4AF6A]">
            <span>{activeRoom.floorLevel}</span>
            <span>•</span>
            <span>{activeRoom.dimensions}</span>
            <span>•</span>
            <span>CEILING {activeRoom.ceilingHeight}</span>
          </div>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-medium tracking-tight text-[#F5F2EB]">
            {activeRoom.name}
          </h2>
          <p className="mt-0.5 text-xs text-white/65">{activeRoom.subtitle}</p>

          {/* Room Navigation Pills */}
          {estate.rooms.length > 1 ? (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {estate.rooms.map((room) => {
                const active = room.id === activeRoom.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => {
                      onSelectHotspot(null);
                      onSelectRoom(room.id);
                    }}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                      active
                        ? "border-[#D4AF6A] bg-[#D4AF6A] text-[#080A0F]"
                        : "border-white/15 bg-white/[0.04] text-white/80 hover:border-white/35 hover:bg-white/10"
                    }`}
                  >
                    <Eye className="h-3 w-3" />
                    {room.name}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Spatial Floorplan Radar & Drag Hint */}
        <div className="pointer-events-auto flex items-end gap-2.5 self-end">
          <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-white/10 bg-[#090B10]/75 px-3 py-1.5 font-mono text-[10px] text-white/60 backdrop-blur-md">
            <Move className="h-3 w-3 text-[#D4AF6A]" />
            Drag to pan 360°
          </div>

          <div className="w-44 rounded-2xl border border-white/15 bg-[#090B10]/85 p-2.5 backdrop-blur-xl">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-widest text-[#D4AF6A]">
                <Layers className="h-3 w-3" /> Spatial Plan
              </span>
              <button
                type="button"
                onClick={() => setShowBlueprintModal(true)}
                className="rounded p-0.5 text-white/60 hover:text-white"
                title="Expand Architectural Blueprint"
              >
                <Expand className="h-3 w-3" />
              </button>
            </div>
            <svg viewBox="0 0 100 90" className="h-20 w-full rounded-lg bg-white/[0.03]">
              <rect
                x="4"
                y="6"
                width="92"
                height="78"
                rx="4"
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeDasharray="2 2"
              />
              {estate.rooms.map((rm) => {
                const isCurrent = rm.id === activeRoom.id;
                const { x, y, width, height } = rm.floorplanCoords;
                return (
                  <g
                    key={rm.id}
                    onClick={() => {
                      onSelectHotspot(null);
                      onSelectRoom(rm.id);
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={width}
                      height={height}
                      rx="2"
                      fill={
                        isCurrent
                          ? "rgba(212, 175, 106, 0.28)"
                          : "rgba(255, 255, 255, 0.05)"
                      }
                      stroke={isCurrent ? "#D4AF6A" : "rgba(255,255,255,0.25)"}
                      strokeWidth={isCurrent ? "1.6" : "0.8"}
                    />
                    {isCurrent ? (
                      <g
                        transform={`translate(${x + width / 2}, ${
                          y + height / 2
                        }) rotate(${-yaw * 2.5})`}
                      >
                        <polygon
                          points="0,0 -10,-16 10,-16"
                          fill="rgba(46, 229, 157, 0.28)"
                        />
                        <circle r="2.8" fill="#2EE59D" />
                      </g>
                    ) : null}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Expanded Blueprint Modal */}
      {showBlueprintModal ? (
        <div
          onClick={() => setShowBlueprintModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 backdrop-blur-xl"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl border border-[#D4AF6A]/35 bg-[#0A0D14] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D4AF6A]">
                  Architectural CAD Floorplan · {estate.architect}
                </p>
                <h3 className="mt-1 font-serif text-2xl text-[#F5F2EB]">
                  {estate.name} ({estate.sqft.toLocaleString()} Sq Ft)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBlueprintModal(false)}
                className="rounded-full border border-white/15 p-2 text-white/70 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <svg
              viewBox="0 0 100 90"
              className="mt-5 h-72 w-full rounded-2xl border border-white/10 bg-[#07090E] p-4"
            >
              {estate.rooms.map((rm) => {
                const isCurrent = rm.id === activeRoom.id;
                const { x, y, width, height } = rm.floorplanCoords;
                return (
                  <g
                    key={rm.id}
                    onClick={() => {
                      onSelectRoom(rm.id);
                      setShowBlueprintModal(false);
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={width}
                      height={height}
                      rx="2"
                      fill={
                        isCurrent
                          ? "rgba(212, 175, 106, 0.25)"
                          : "rgba(255, 255, 255, 0.04)"
                      }
                      stroke={isCurrent ? "#D4AF6A" : "rgba(255,255,255,0.3)"}
                      strokeWidth="1.2"
                    />
                    <text
                      x={x + width / 2}
                      y={y + height / 2}
                      textAnchor="middle"
                      fill="#F5F2EB"
                      fontSize="3.2"
                      fontFamily="monospace"
                    >
                      {rm.name}
                    </text>
                    <text
                      x={x + width / 2}
                      y={y + height / 2 + 4.5}
                      textAnchor="middle"
                      fill="#D4AF6A"
                      fontSize="2.5"
                      fontFamily="monospace"
                    >
                      {rm.dimensions}
                    </text>
                  </g>
                );
              })}
            </svg>
            <p className="mt-3 text-center font-mono text-xs text-white/55">
              Click any zone above — or speak its name on the live Wispr Flow call — to teleport immediately.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
