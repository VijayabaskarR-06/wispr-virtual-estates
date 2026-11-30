"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Compass,
  Expand,
  Maximize2,
  Moon,
  Sun,
  Sunset,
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
  liveCaption: string;
  onSelectRoom: (roomId: string) => void;
  onSelectHotspot: (hotspot: SpatialHotspot | null) => void;
  onChangeLighting: (mood: LightingMood) => void;
  onAskAboutHotspot: (hotspot: SpatialHotspot) => void;
}

const LIGHTING_FILTERS: Record<
  LightingMood,
  { filter: string; overlay: string }
> = {
  golden: {
    filter: "brightness(1.02) contrast(1.04) saturate(1.08)",
    overlay:
      "radial-gradient(circle at 70% 28%, rgba(245, 184, 108, 0.14), rgba(10, 12, 18, 0.24) 74%)",
  },
  daylight: {
    filter: "brightness(1.15) contrast(1.02) saturate(1.03) hue-rotate(-4deg)",
    overlay:
      "radial-gradient(circle at 50% 15%, rgba(224, 242, 254, 0.16), rgba(12, 18, 28, 0.12) 75%)",
  },
  midnight: {
    filter: "brightness(0.74) contrast(1.16) saturate(0.92) hue-rotate(8deg)",
    overlay:
      "radial-gradient(circle at 50% 45%, rgba(212, 175, 106, 0.1), rgba(4, 7, 15, 0.6) 78%)",
  },
};

export function SpatialViewport({
  estate,
  activeRoom,
  activeHotspot,
  lightingMood,
  isCallLive,
  isAiSpeaking,
  liveCaption,
  onSelectRoom,
  onSelectHotspot,
  onChangeLighting,
  onAskAboutHotspot,
}: SpatialViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [yaw, setYaw] = useState(activeRoom.initialYaw);
  const [pitch, setPitch] = useState(activeRoom.initialPitch);
  const [zoom, setZoom] = useState(1.15);
  const [isDragging, setIsDragging] = useState(false);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [showFloorplanModal, setShowFloorplanModal] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; yaw: number; pitch: number }>({
    x: 0,
    y: 0,
    yaw: 0,
    pitch: 0,
  });

  useEffect(() => {
    setYaw(activeRoom.initialYaw);
    setPitch(activeRoom.initialPitch);
    setZoom(1.15);
  }, [activeRoom.id, activeRoom.initialYaw, activeRoom.initialPitch]);

  useEffect(() => {
    if (activeHotspot) {
      const targetYaw = ((50 - activeHotspot.x) / 50) * 12;
      const targetPitch = ((50 - activeHotspot.y) / 50) * 6;
      setYaw(Math.max(-14, Math.min(14, targetYaw)));
      setPitch(Math.max(-8, Math.min(8, targetPitch)));
      setZoom(1.23);
      setAutoOrbit(false);
    }
  }, [activeHotspot]);

  useEffect(() => {
    if (!autoOrbit || isDragging || activeHotspot) return;
    let frameId = 0;
    const start = performance.now();
    const animate = (now: number) => {
      const t = (now - start) / 1000;
      setYaw(Math.sin(t * 0.2) * 5.0);
      setPitch(Math.cos(t * 0.14) * 1.8);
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
      dragStartRef.current = { x: e.clientX, y: e.clientY, yaw, pitch };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [yaw, pitch]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setYaw(Math.max(-15, Math.min(15, dragStartRef.current.yaw + dx * 0.04)));
      setPitch(Math.max(-8, Math.min(8, dragStartRef.current.pitch + dy * 0.03)));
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
      {/* 360° Interactive Scene */}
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
        <img
          src={activeRoom.imageUrl}
          alt={`${estate.name} — ${activeRoom.name}`}
          draggable={false}
          className="h-full w-full object-cover transition-[filter] duration-700"
          style={{ filter: moodStyle.filter }}
        />

        <div
          className="pointer-events-none absolute inset-0 transition-all duration-700"
          style={{ background: moodStyle.overlay }}
        />

        {/* Architectural Feature Pins */}
        {activeRoom.hotspots.map((hotspot) => {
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
                className={`group flex items-center gap-2 rounded-full border px-3 py-1.5 backdrop-blur-md transition-all duration-300 ${
                  isSelected
                    ? "border-[#D4AF6A] bg-[#0B0E14]/95 text-[#F5F2EB] shadow-[0_8px_30px_rgba(0,0,0,0.6)] scale-105"
                    : "border-white/25 bg-black/55 text-white/95 hover:border-[#D4AF6A]/80 hover:bg-black/80"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-[#D4AF6A]" />
                <span className="text-xs font-medium tracking-wide whitespace-nowrap">
                  {hotspot.label}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Soft Architectural Vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/50" />

      {/* Top Overlay Bar */}
      <div className="absolute top-4 right-4 left-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-white/12 bg-black/60 px-3.5 py-1.5 backdrop-blur-xl">
          <span
            className={`h-2 w-2 rounded-full ${
              isCallLive ? "bg-emerald-400 animate-pulse" : "bg-[#D4AF6A]"
            }`}
          />
          <span className="text-xs font-medium text-[#F5F2EB]">
            {estate.shortLocation}
          </span>
          <span className="text-white/25">·</span>
          <span className="font-mono text-[11px] text-white/65">
            {estate.mlsId}
          </span>
          <span className="hidden sm:inline text-white/25">·</span>
          <span className="hidden sm:flex items-center gap-1 font-mono text-[11px] text-white/70">
            <Compass className="h-3.5 w-3.5 text-[#D4AF6A]" />
            {dynamicCompassDeg}°
          </span>
        </div>

        {/* Time-of-Day & View Controls */}
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/12 bg-black/60 p-1 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => onChangeLighting("daylight")}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              lightingMood === "daylight"
                ? "bg-[#F5F2EB] text-[#090B10]"
                : "text-white/75 hover:text-white"
            }`}
          >
            <Sun className="h-3 w-3" />
            <span className="hidden md:inline">Daylight</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeLighting("golden")}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              lightingMood === "golden"
                ? "bg-[#F5F2EB] text-[#090B10]"
                : "text-white/75 hover:text-white"
            }`}
          >
            <Sunset className="h-3 w-3" />
            <span className="hidden md:inline">Sunset</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeLighting("midnight")}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              lightingMood === "midnight"
                ? "bg-[#F5F2EB] text-[#090B10]"
                : "text-white/75 hover:text-white"
            }`}
          >
            <Moon className="h-3 w-3" />
            <span className="hidden md:inline">Evening</span>
          </button>

          <div className="mx-1 h-3.5 w-px bg-white/15" />

          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.38, +(z + 0.08).toFixed(2)))}
            title="Zoom In"
            className="rounded-full p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1.04, +(z - 0.08).toFixed(2)))}
            title="Zoom Out"
            className="rounded-full p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title="Fullscreen View"
            className="rounded-full p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Material & Detail Card */}
      {activeHotspot ? (
        <div className="absolute top-16 right-4 z-30 w-80 max-w-[calc(100%-2rem)] rounded-2xl border border-white/15 bg-[#0B0E14]/92 p-4 backdrop-blur-2xl shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-[#D4AF6A]">
                {activeHotspot.provenance}
              </span>
              <h4 className="mt-0.5 font-serif text-xl font-medium text-[#F5F2EB]">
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
          <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] text-white/70">
            {activeHotspot.specification}
          </div>
          <button
            type="button"
            onClick={() => onAskAboutHotspot(activeHotspot)}
            className="mt-3 w-full rounded-xl bg-[#F5F2EB] px-3 py-2 text-xs font-semibold text-[#080A0F] transition hover:bg-[#D4AF6A]"
          >
            Discuss with {estate.conciergePersona.name.split(" ")[0]}
          </button>
        </div>
      ) : null}

      {/* Realistic Live Advisor Subtitle Overlay during Call */}
      {isAiSpeaking && liveCaption ? (
        <div className="pointer-events-none absolute right-6 bottom-32 left-6 z-20 flex justify-center">
          <div className="max-w-2xl rounded-2xl border border-white/12 bg-black/75 px-5 py-3 text-center backdrop-blur-xl shadow-2xl">
            <p className="text-xs sm:text-sm leading-relaxed text-[#F5F2EB]">
              &ldquo;{liveCaption}&rdquo;
            </p>
          </div>
        </div>
      ) : null}

      {/* Bottom Room Navigation & Mini Floorplan */}
      <div className="absolute right-4 bottom-4 left-4 z-20 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between pointer-events-none">
        <div className="pointer-events-auto max-w-xl rounded-2xl border border-white/12 bg-black/65 p-4 backdrop-blur-xl">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#D4AF6A]">
            <span>{activeRoom.floorLevel}</span>
            <span>·</span>
            <span>{activeRoom.dimensions}</span>
            <span>·</span>
            <span>{activeRoom.ceilingHeight} Ceiling</span>
          </div>
          <h2 className="mt-0.5 font-serif text-2xl sm:text-3xl font-medium text-[#F5F2EB]">
            {activeRoom.name}
          </h2>
          <p className="text-xs text-white/65">{activeRoom.subtitle}</p>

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
                    className={`rounded-full border px-3.5 py-1 text-xs font-medium transition ${
                      active
                        ? "border-[#F5F2EB] bg-[#F5F2EB] text-[#080A0F]"
                        : "border-white/20 bg-white/[0.06] text-white/85 hover:bg-white/15"
                    }`}
                  >
                    {room.name}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Mini Architectural Floorplan */}
        <div className="pointer-events-auto self-end w-40 rounded-2xl border border-white/15 bg-black/65 p-2.5 backdrop-blur-xl">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider text-white/70">
              Floorplan
            </span>
            <button
              type="button"
              onClick={() => setShowFloorplanModal(true)}
              className="rounded p-0.5 text-white/60 hover:text-white"
              title="Expand Floorplan"
            >
              <Expand className="h-3 w-3" />
            </button>
          </div>
          <svg viewBox="0 0 100 90" className="h-16 w-full rounded-lg bg-white/[0.03]">
            <rect
              x="4"
              y="6"
              width="92"
              height="78"
              rx="4"
              fill="none"
              stroke="rgba(255,255,255,0.14)"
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
                        ? "rgba(212, 175, 106, 0.3)"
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
                        points="0,0 -9,-15 9,-15"
                        fill="rgba(245, 242, 235, 0.25)"
                      />
                      <circle r="2.5" fill="#F5F2EB" />
                    </g>
                  ) : null}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Expanded Floorplan Modal */}
      {showFloorplanModal ? (
        <div
          onClick={() => setShowFloorplanModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 backdrop-blur-xl"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl border border-white/15 bg-[#0A0D14] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-xs text-[#D4AF6A]">{estate.architect}</p>
                <h3 className="mt-0.5 font-serif text-2xl text-[#F5F2EB]">
                  {estate.name} — {estate.sqft.toLocaleString()} Sq Ft
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowFloorplanModal(false)}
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
                      setShowFloorplanModal(false);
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
                    >
                      {rm.name}
                    </text>
                    <text
                      x={x + width / 2}
                      y={y + height / 2 + 4.5}
                      textAnchor="middle"
                      fill="#D4AF6A"
                      fontSize="2.5"
                    >
                      {rm.dimensions}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      ) : null}
    </div>
  );
}
