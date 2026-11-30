"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  Building2,
  Calculator,
  CalendarCheck2,
  Check,
  Copy,
  MapPin,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type { LuxuryEstate } from "@/data/estates";

export type SidePanelTab = "specs" | "mortgage" | "schedule";

interface EstateInsightsPanelProps {
  estate: LuxuryEstate;
  activeTab: SidePanelTab;
  onTabChange: (tab: SidePanelTab) => void;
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
  activeTab,
  onTabChange,
  downPaymentPct,
  interestRate,
  onChangeDownPayment,
  onChangeInterestRate,
  confirmedBooking,
  onBookViewing,
}: EstateInsightsPanelProps) {
  const [selectedDay, setSelectedDay] = useState("This Friday");
  const [selectedTime, setSelectedTime] = useState("4:30 PM Sunset Slot");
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
      `AURA ESTATES VIP PASS\nProperty: ${estate.name} (${estate.location})\nSlot: ${active.day} · ${active.time}\nAccess Mode: ${active.tourType}\nAdvisor: ${estate.conciergePersona.name}`
    );
    setCopiedPass(true);
    setTimeout(() => setCopiedPass(false), 2000);
  };

  return (
    <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#0A0D13]/90 backdrop-blur-xl overflow-hidden">
      {/* Segmented Header */}
      <div className="grid grid-cols-3 gap-1 border-b border-white/10 bg-[#07090E] p-1.5">
        <button
          type="button"
          onClick={() => onTabChange("specs")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium transition ${
            activeTab === "specs"
              ? "bg-[#D4AF6A] text-[#080A0F] font-semibold"
              : "text-white/65 hover:text-white"
          }`}
        >
          <Building2 className="h-3.5 w-3.5" />
          Dossier
        </button>
        <button
          type="button"
          onClick={() => onTabChange("mortgage")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium transition ${
            activeTab === "mortgage"
              ? "bg-[#D4AF6A] text-[#080A0F] font-semibold"
              : "text-white/65 hover:text-white"
          }`}
        >
          <Calculator className="h-3.5 w-3.5" />
          Financials
        </button>
        <button
          type="button"
          onClick={() => onTabChange("schedule")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium transition ${
            activeTab === "schedule"
              ? "bg-[#D4AF6A] text-[#080A0F] font-semibold"
              : "text-white/65 hover:text-white"
          }`}
        >
          <CalendarCheck2 className="h-3.5 w-3.5" />
          VIP Visit
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === "specs" && (
          <>
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D4AF6A]">
                  {estate.neighborhood}
                </span>
                <span className="font-mono text-[11px] text-white/50">
                  {estate.coordinates}
                </span>
              </div>
              <h3 className="mt-1 font-serif text-2xl text-[#F5F2EB]">
                {estate.priceFormatted}
              </h3>
              <p className="flex items-center gap-1.5 text-xs text-white/60 mt-0.5">
                <MapPin className="h-3.5 w-3.5 text-[#D4AF6A]" />
                {estate.location}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <span className="font-mono text-[10px] uppercase text-white/45">
                  Interior Area
                </span>
                <p className="mt-0.5 font-mono text-base font-semibold text-[#F5F2EB]">
                  {estate.sqft.toLocaleString()} sq ft
                </p>
                <span className="font-mono text-[10px] text-[#D4AF6A]">
                  ${estate.pricePerSqFt.toLocaleString()} / sq ft
                </span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <span className="font-mono text-[10px] uppercase text-white/45">
                  Configuration
                </span>
                <p className="mt-0.5 font-mono text-base font-semibold text-[#F5F2EB]">
                  {estate.bedrooms} BD · {estate.bathrooms} BA
                </p>
                <span className="font-mono text-[10px] text-[#2EE59D]">
                  Built {estate.yearBuilt}
                </span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <span className="font-mono text-[10px] uppercase text-white/45">
                  5-Yr Appreciation
                </span>
                <p className="mt-0.5 flex items-center gap-1 font-mono text-base font-semibold text-[#2EE59D]">
                  <TrendingUp className="h-3.5 w-3.5" />
                  {estate.appreciation5Yr}
                </p>
                <span className="font-mono text-[10px] text-white/50">
                  Est. Cap {estate.estimatedCapRate}
                </span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <span className="font-mono text-[10px] uppercase text-white/45">
                  Walk & Transit
                </span>
                <p className="mt-0.5 font-mono text-base font-semibold text-[#F5F2EB]">
                  Score {estate.walkScore}/100
                </p>
                <span className="font-mono text-[10px] text-[#D4AF6A]">
                  Prime Enclave
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#D4AF6A]">
                <Award className="h-3.5 w-3.5" />
                Architectural Pedigree
              </div>
              <p className="mt-1 text-xs font-medium text-[#F5F2EB]">
                {estate.architect}
              </p>
              <p className="mt-1 text-[11px] text-white/55">
                {estate.energyRating}
              </p>
              <ul className="mt-3 space-y-2 border-t border-white/10 pt-2.5">
                {estate.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs leading-relaxed text-white/75"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF6A]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {activeTab === "mortgage" && (
          <>
            <div className="rounded-2xl border border-[#D4AF6A]/35 bg-gradient-to-br from-[#D4AF6A]/12 to-transparent p-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D4AF6A]">
                Voice-Synced Carrying Cost
              </span>
              <p className="mt-1 font-mono text-3xl font-semibold text-[#F5F2EB]">
                ${financials.totalMonthly.toLocaleString()}
                <span className="text-xs font-normal text-white/55"> / mo</span>
              </p>
              <p className="mt-1 text-[11px] text-white/60">
                Try saying via Wispr Flow:{" "}
                <span className="text-[#2EE59D]">
                  &ldquo;Calculate monthly payment with 40% down&rdquo;
                </span>
              </p>
            </div>

            <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/70">Down Payment ({downPaymentPct}%)</span>
                  <span className="font-mono text-[#D4AF6A]">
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
                  className="mt-1.5 w-full accent-[#D4AF6A]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/70">Jumbo Private Rate</span>
                  <span className="font-mono text-[#D4AF6A]">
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
                  className="mt-1.5 w-full accent-[#D4AF6A]"
                />
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 font-mono text-xs">
              <div className="flex justify-between text-white/75">
                <span>Principal & Interest (30Y)</span>
                <span>${financials.monthlyPI.toLocaleString()}/mo</span>
              </div>
              <div className="flex justify-between text-white/75">
                <span>Monthly HOA / Concierge</span>
                <span>${estate.hoaMonthly.toLocaleString()}/mo</span>
              </div>
              <div className="flex justify-between text-white/75">
                <span>Est. Property Taxes</span>
                <span>${financials.monthlyTax.toLocaleString()}/mo</span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-2 text-[#2EE59D]">
                <span>Loan Principal</span>
                <span>${financials.loanPrincipal.toLocaleString()}</span>
              </div>
            </div>
          </>
        )}

        {activeTab === "schedule" && (
          <>
            {confirmedBooking ? (
              <div className="rounded-2xl border border-[#2EE59D]/45 bg-gradient-to-br from-[#2EE59D]/15 via-[#0B1218] to-[#090C12] p-4 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#2EE59D]">
                    <ShieldCheck className="h-4 w-4" />
                    VIP Viewing Pass Confirmed
                  </span>
                  <button
                    type="button"
                    onClick={copyPassDetails}
                    className="flex items-center gap-1 rounded-lg border border-white/15 px-2 py-1 font-mono text-[10px] text-white/80 hover:bg-white/10"
                  >
                    {copiedPass ? (
                      <>
                        <Check className="h-3 w-3 text-[#2EE59D]" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy Pass
                      </>
                    )}
                  </button>
                </div>
                <h4 className="mt-2 font-serif text-xl text-[#F5F2EB]">
                  {estate.name}
                </h4>
                <p className="mt-1 font-mono text-xs text-[#D4AF6A]">
                  {confirmedBooking.day} · {confirmedBooking.time}
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase text-white/70">
                  Mode: {confirmedBooking.tourType.replace(/-/g, " ")}
                </p>
                <p className="mt-2 text-[11px] text-white/60">
                  Hosted by {estate.conciergePersona.name} ({estate.conciergePersona.role})
                </p>
              </div>
            ) : null}

            <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
              <p className="text-xs text-white/70">
                Book by voice (<span className="text-[#2EE59D]">&ldquo;Book a private helicopter tour this Saturday&rdquo;</span>) or reserve directly:
              </p>

              <div>
                <label className="block font-mono text-[10px] uppercase text-white/50">
                  Preferred Day
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {["Tomorrow", "This Friday", "This Saturday"].map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={`rounded-lg border px-2 py-1.5 text-[11px] transition ${
                        selectedDay === day
                          ? "border-[#D4AF6A] bg-[#D4AF6A]/20 text-[#F5F2EB]"
                          : "border-white/10 text-white/60 hover:text-white"
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-white/50">
                  Arrival Experience
                </label>
                <div className="mt-1.5 grid grid-cols-1 gap-1.5">
                  {(
                    [
                      ["private-in-person", "Private Chauffeur & Key-Locked Tour"],
                      ["helicopter-arrival", "VIP Helipad & Twilight Champagne Tour"],
                      ["architect-led", "Principal Architect Walkthrough"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedTourType(id)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs transition ${
                        selectedTourType === id
                          ? "border-[#D4AF6A] bg-[#D4AF6A]/20 text-[#F5F2EB]"
                          : "border-white/10 text-white/65 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-white/50">
                  Viewing Window
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {["10:30 AM Morning Light", "4:30 PM Sunset Slot"].map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTime(slot)}
                      className={`rounded-lg border px-2.5 py-1.5 text-[11px] transition ${
                        selectedTime === slot
                          ? "border-[#D4AF6A] bg-[#D4AF6A]/20 text-[#F5F2EB]"
                          : "border-white/10 text-white/60 hover:text-white"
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF6A] py-2.5 text-xs font-semibold text-[#080A0F] transition hover:bg-[#e5c485]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Issue Private Viewing Pass
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
