"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  Building2,
  Calculator,
  CalendarCheck2,
  Check,
  Copy,
  Eye,
  MapPin,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import type { EstateRoom, LuxuryEstate } from "@/data/estates";

export type SidePanelTab = "specs" | "mortgage" | "schedule";

interface EstateInsightsPanelProps {
  estate: LuxuryEstate;
  activeRoom: EstateRoom;
  activeTab: SidePanelTab;
  onSelectRoom: (roomId: string) => void;
  downPaymentPct: number;
  interestRate: number;
  onChangeDownPayment: (pct: number) => void;
  onChangeInterestRate: (rate: number) => void;
  confirmedBooking: {
    day: string;
    time: string;
    tourType: "private-in-person" | "helicopter-arrival" | "architect-led";
  } | null;
  onBookViewing: (booking: {
    day: string;
    time: string;
    tourType: "private-in-person" | "helicopter-arrival" | "architect-led";
  }) => void;
}

export function EstateInsightsPanel({
  estate,
  activeRoom,
  activeTab,
  onSelectRoom,
  downPaymentPct,
  interestRate,
  onChangeDownPayment,
  onChangeInterestRate,
  confirmedBooking,
  onBookViewing,
}: EstateInsightsPanelProps) {
  const [selectedDay, setSelectedDay] = useState("This Friday");
  const [selectedTime, setSelectedTime] = useState("4:30 PM Sunset");
  const [selectedTourType, setSelectedTourType] = useState<
    "private-in-person" | "helicopter-arrival" | "architect-led"
  >("private-in-person");
  const [copiedPass, setCopiedPass] = useState(false);

  const financials = useMemo(() => {
    const downPayment = Math.round((estate.price * downPaymentPct) / 100);
    const loanPrincipal = estate.price - downPayment;
    const monthlyRate = interestRate / 100 / 12;
    const termMonths = 360;
    const monthlyPI =
      monthlyRate > 0
        ? Math.round(
            (loanPrincipal *
              (monthlyRate * Math.pow(1 + monthlyRate, termMonths))) /
              (Math.pow(1 + monthlyRate, termMonths) - 1)
          )
        : Math.round(loanPrincipal / termMonths);
    const monthlyTax = Math.round(estate.propertyTaxAnnual / 12);
    const totalMonthly = monthlyPI + estate.hoaMonthly + monthlyTax;

    return {
      downPayment,
      loanPrincipal,
      monthlyPI,
      monthlyTax,
      totalMonthly,
    };
  }, [estate.price, estate.propertyTaxAnnual, estate.hoaMonthly, downPaymentPct, interestRate]);

  const copyPassDetails = () => {
    const active = confirmedBooking ?? {
      day: selectedDay,
      time: selectedTime,
      tourType: selectedTourType,
    };
    void navigator.clipboard.writeText(
      `AURA ESTATES — PRIVATE VIEWING CONFIRMATION\nResidence: ${estate.name} (${estate.location})\nAppointment: ${active.day} · ${active.time}\nArrangement: ${active.tourType}\nAdvisor: ${estate.conciergePersona.name} (${estate.conciergePersona.phoneDisplay})`
    );
    setCopiedPass(true);
    setTimeout(() => setCopiedPass(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Section 1: Full Residence Overview & Architectural Dossier */}
      <section
        id="residence-overview"
        className={`rounded-3xl border bg-[#0A0D13]/95 p-6 sm:p-8 transition ${
          activeTab === "specs"
            ? "border-[#D4AF6A]/35"
            : "border-white/10"
        }`}
      >
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs uppercase tracking-[0.2em] text-[#D4AF6A]">
              <Building2 className="h-4 w-4" />
              <span>{estate.neighborhood}</span>
              <span className="text-white/25">·</span>
              <span className="font-mono text-white/60">{estate.mlsId}</span>
            </div>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-[#F5F2EB]">
              {estate.name}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-white/65">
              <MapPin className="h-4 w-4 shrink-0 text-[#D4AF6A]" />
              {estate.location}
            </p>
          </div>

          <div className="md:text-right">
            <span className="text-xs uppercase tracking-wider text-white/45">
              Offering Price
            </span>
            <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F2EB]">
              {estate.priceFormatted}
            </p>
            <span className="font-mono text-xs text-[#D4AF6A]">
              ${estate.pricePerSqFt.toLocaleString()} / sq ft · {estate.energyRating}
            </span>
          </div>
        </div>

        {/* 4 Key Metrics Grid */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <span className="text-xs text-white/50">Interior Living Area</span>
            <p className="mt-1 font-mono text-xl font-semibold text-[#F5F2EB]">
              {estate.sqft.toLocaleString()} sq ft
            </p>
            <span className="text-xs text-[#D4AF6A]">
              {estate.rooms.length} Interactive Tour Zones
            </span>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <span className="text-xs text-white/50">Configuration</span>
            <p className="mt-1 font-mono text-xl font-semibold text-[#F5F2EB]">
              {estate.bedrooms} Bedrooms · {estate.bathrooms} Baths
            </p>
            <span className="text-xs text-white/55">
              Completed {estate.yearBuilt}
            </span>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <span className="text-xs text-white/50">5-Year Appreciation</span>
            <p className="mt-1 flex items-center gap-1.5 font-mono text-xl font-semibold text-emerald-400">
              <TrendingUp className="h-4 w-4" />
              {estate.appreciation5Yr}
            </p>
            <span className="text-xs text-white/55">
              Projected Yield {estate.estimatedCapRate}
            </span>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <span className="text-xs text-white/50">Monthly Common / HOA</span>
            <p className="mt-1 font-mono text-xl font-semibold text-[#F5F2EB]">
              ${estate.hoaMonthly.toLocaleString()} / mo
            </p>
            <span className="text-xs text-white/55">
              Walk Score {estate.walkScore}/100
            </span>
          </div>
        </div>

        {/* Architectural Highlights & Room Gallery */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 lg:col-span-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D4AF6A]">
              <Award className="h-4 w-4" />
              Architecture by {estate.architect}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              {estate.tagline}. {activeRoom.aiNarration}
            </p>
            <ul className="mt-4 space-y-2.5 border-t border-white/10 pt-4">
              {estate.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-white/80"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF6A]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Clickable Room-by-Room Cards */}
          <div className="space-y-3 lg:col-span-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/55">
              Residence Spaces — Select to View in 360°
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {estate.rooms.map((rm) => {
                const isSelected = rm.id === activeRoom.id;
                return (
                  <button
                    key={rm.id}
                    type="button"
                    onClick={() => {
                      onSelectRoom(rm.id);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`group overflow-hidden rounded-2xl border text-left transition ${
                      isSelected
                        ? "border-[#D4AF6A] bg-[#D4AF6A]/10"
                        : "border-white/10 bg-white/[0.02] hover:border-white/30"
                    }`}
                  >
                    <div className="relative h-32 w-full overflow-hidden">
                      <img
                        src={rm.imageUrl}
                        alt={rm.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-2.5 right-2.5 flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] text-white backdrop-blur-md">
                        <Eye className="h-3 w-3 text-[#D4AF6A]" />
                        {rm.dimensions}
                      </span>
                    </div>
                    <div className="p-3.5">
                      <p className="font-serif text-lg font-medium text-[#F5F2EB]">
                        {rm.name}
                      </p>
                      <p className="mt-0.5 text-xs text-white/60">
                        {rm.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Side-by-Side Ownership Calculator & Private Viewing Scheduler */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Ownership Calculator */}
        <section
          id="ownership-calculator"
          className={`rounded-3xl border bg-[#0A0D13]/95 p-6 sm:p-8 transition ${
            activeTab === "mortgage"
              ? "border-[#D4AF6A]/55 shadow-[0_0_40px_rgba(212,175,106,0.12)]"
              : "border-white/10"
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF6A]">
            <Calculator className="h-4 w-4" />
            Monthly Ownership &amp; Financing
          </div>

          <div className="mt-4 rounded-2xl border border-white/12 bg-white/[0.03] p-5">
            <span className="text-xs text-white/55">
              Estimated Total Monthly Carrying Cost
            </span>
            <p className="mt-1 font-mono text-3xl sm:text-4xl font-semibold text-[#F5F2EB]">
              ${financials.totalMonthly.toLocaleString()}
              <span className="text-sm font-normal text-white/50"> / month</span>
            </p>
          </div>

          <div className="mt-5 space-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-white/75">
                  Down Payment ({downPaymentPct}%)
                </span>
                <span className="font-mono font-medium text-[#D4AF6A]">
                  ${financials.downPayment.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={80}
                step={5}
                value={downPaymentPct}
                onChange={(e) => onChangeDownPayment(Number(e.target.value))}
                className="mt-2 w-full accent-[#D4AF6A]"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm">
                <span className="text-white/75">Private Banking Jumbo Rate</span>
                <span className="font-mono font-medium text-[#D4AF6A]">
                  {interestRate.toFixed(2)}% APR
                </span>
              </div>
              <input
                type="range"
                min={3.5}
                max={8.5}
                step={0.15}
                value={interestRate}
                onChange={(e) => onChangeInterestRate(Number(e.target.value))}
                className="mt-2 w-full accent-[#D4AF6A]"
              />
            </div>
          </div>

          <div className="mt-5 space-y-3 rounded-2xl border border-white/10 bg-white/[0.02] p-5 font-mono text-sm">
            <div className="flex justify-between text-white/80">
              <span>Principal &amp; Interest (30-Year Fixed)</span>
              <span>${financials.monthlyPI.toLocaleString()} / mo</span>
            </div>
            <div className="flex justify-between text-white/80">
              <span>Common Charges / Concierge HOA</span>
              <span>${estate.hoaMonthly.toLocaleString()} / mo</span>
            </div>
            <div className="flex justify-between text-white/80">
              <span>Estimated Property Taxes</span>
              <span>${financials.monthlyTax.toLocaleString()} / mo</span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-3 text-[#D4AF6A]">
              <span>Financed Loan Principal</span>
              <span>${financials.loanPrincipal.toLocaleString()}</span>
            </div>
          </div>
        </section>

        {/* Private Viewing Scheduler */}
        <section
          id="private-viewing"
          className={`rounded-3xl border bg-[#0A0D13]/95 p-6 sm:p-8 transition ${
            activeTab === "schedule"
              ? "border-[#D4AF6A]/55 shadow-[0_0_40px_rgba(212,175,106,0.12)]"
              : "border-white/10"
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF6A]">
            <CalendarCheck2 className="h-4 w-4" />
            Arrange a Private Showing
          </div>
          <p className="mt-2 text-sm text-white/65">
            Schedule an in-person architectural walkthrough or private sunset reception with{" "}
            <strong className="text-[#F5F2EB]">{estate.conciergePersona.name}</strong> (
            {estate.conciergePersona.phoneDisplay}).
          </p>

          {confirmedBooking ? (
            <div className="mt-5 rounded-2xl border border-emerald-500/40 bg-emerald-500/[0.08] p-5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  <ShieldCheck className="h-4 w-4" />
                  Appointment Confirmed
                </span>
                <button
                  type="button"
                  onClick={copyPassDetails}
                  className="flex items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1 text-xs text-white/85 hover:bg-white/10"
                >
                  {copiedPass ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy Details
                    </>
                  )}
                </button>
              </div>
              <h4 className="mt-2 font-serif text-xl text-[#F5F2EB]">
                {estate.name}
              </h4>
              <p className="mt-0.5 text-sm text-[#D4AF6A]">
                {confirmedBooking.day} · {confirmedBooking.time}
              </p>
              <p className="mt-1 text-xs capitalize text-white/70">
                Arrangement: {confirmedBooking.tourType.replace(/-/g, " ")}
              </p>
            </div>
          ) : null}

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-white/50">
                Select Day
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {["Tomorrow", "This Friday", "This Saturday"].map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                      selectedDay === day
                        ? "border-[#D4AF6A] bg-[#D4AF6A]/20 text-[#F5F2EB]"
                        : "border-white/10 bg-white/[0.02] text-white/70 hover:text-white"
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-white/50">
                Showing Arrangement
              </label>
              <div className="mt-2 grid grid-cols-1 gap-2">
                {(
                  [
                    ["private-in-person", "Private Chauffeur & In-Person Showing"],
                    ["helicopter-arrival", "Private Helipad & Sunset Reception"],
                    ["architect-led", "Project Architect Walkthrough"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedTourType(id)}
                    className={`rounded-xl border px-4 py-2.5 text-left text-sm transition ${
                      selectedTourType === id
                        ? "border-[#D4AF6A] bg-[#D4AF6A]/20 text-[#F5F2EB]"
                        : "border-white/10 bg-white/[0.02] text-white/70 hover:text-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-white/50">
                Preferred Time Window
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {["10:30 AM Morning", "4:30 PM Sunset"].map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedTime(slot)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                      selectedTime === slot
                        ? "border-[#D4AF6A] bg-[#D4AF6A]/20 text-[#F5F2EB]"
                        : "border-white/10 bg-white/[0.02] text-white/70 hover:text-white"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onBookViewing({
                  day: selectedDay,
                  time: selectedTime,
                  tourType: selectedTourType,
                })
              }
              className="w-full rounded-xl bg-[#F5F2EB] py-3 text-sm font-semibold text-[#080A0F] transition hover:bg-[#D4AF6A]"
            >
              Confirm Private Showing
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
