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
    <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#0A0D13]/95 backdrop-blur-xl overflow-hidden">
      <div className="grid grid-cols-3 gap-1 border-b border-white/10 bg-[#07090E] p-1.5">
        <button
          type="button"
          onClick={() => onTabChange("specs")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium transition ${
            activeTab === "specs"
              ? "bg-[#F5F2EB] text-[#080A0F] font-semibold"
              : "text-white/65 hover:text-white"
          }`}
        >
          <Building2 className="h-3.5 w-3.5" />
          Overview
        </button>
        <button
          type="button"
          onClick={() => onTabChange("mortgage")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium transition ${
            activeTab === "mortgage"
              ? "bg-[#F5F2EB] text-[#080A0F] font-semibold"
              : "text-white/65 hover:text-white"
          }`}
        >
          <Calculator className="h-3.5 w-3.5" />
          Ownership
        </button>
        <button
          type="button"
          onClick={() => onTabChange("schedule")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium transition ${
            activeTab === "schedule"
              ? "bg-[#F5F2EB] text-[#080A0F] font-semibold"
              : "text-white/65 hover:text-white"
          }`}
        >
          <CalendarCheck2 className="h-3.5 w-3.5" />
          Private Viewing
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {activeTab === "specs" && (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <h3 className="font-serif text-2xl font-medium text-[#F5F2EB]">
                  {estate.priceFormatted}
                </h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/60">
                  <MapPin className="h-3.5 w-3.5 text-[#D4AF6A]" />
                  {estate.location}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <span className="text-[11px] text-white/45">Interior Area</span>
                <p className="mt-0.5 font-mono text-sm font-semibold text-[#F5F2EB]">
                  {estate.sqft.toLocaleString()} sq ft
                </p>
                <span className="font-mono text-[10px] text-[#D4AF6A]">
                  ${estate.pricePerSqFt.toLocaleString()} / sq ft
                </span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <span className="text-[11px] text-white/45">Residence</span>
                <p className="mt-0.5 font-mono text-sm font-semibold text-[#F5F2EB]">
                  {estate.bedrooms} Bed · {estate.bathrooms} Bath
                </p>
                <span className="font-mono text-[10px] text-white/55">
                  Completed {estate.yearBuilt}
                </span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <span className="text-[11px] text-white/45">5-Yr Historical</span>
                <p className="mt-0.5 flex items-center gap-1 font-mono text-sm font-semibold text-emerald-400">
                  <TrendingUp className="h-3.5 w-3.5" />
                  {estate.appreciation5Yr}
                </p>
                <span className="font-mono text-[10px] text-white/50">
                  Est. Yield {estate.estimatedCapRate}
                </span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <span className="text-[11px] text-white/45">Monthly Common</span>
                <p className="mt-0.5 font-mono text-sm font-semibold text-[#F5F2EB]">
                  ${estate.hoaMonthly.toLocaleString()}/mo
                </p>
                <span className="font-mono text-[10px] text-white/50">
                  Full-Service Staff
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#D4AF6A]">
                <Award className="h-3.5 w-3.5" />
                {estate.architect}
              </div>
              <ul className="mt-2.5 space-y-1.5">
                {estate.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs leading-relaxed text-white/75"
                  >
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#D4AF6A]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {activeTab === "mortgage" && (
          <>
            <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-4">
              <span className="text-[11px] text-white/55">
                Estimated Monthly Ownership
              </span>
              <p className="mt-0.5 font-mono text-2xl font-semibold text-[#F5F2EB]">
                ${financials.totalMonthly.toLocaleString()}
                <span className="text-xs font-normal text-white/50"> / month</span>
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
                  <span className="text-white/70">Private Banking Rate</span>
                  <span className="font-mono text-[#D4AF6A]">
                    {interestRate.toFixed(2)}%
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
                <span>Principal &amp; Interest (30Y)</span>
                <span>${financials.monthlyPI.toLocaleString()}/mo</span>
              </div>
              <div className="flex justify-between text-white/75">
                <span>Common Charges / HOA</span>
                <span>${estate.hoaMonthly.toLocaleString()}/mo</span>
              </div>
              <div className="flex justify-between text-white/75">
                <span>Real Estate Taxes</span>
                <span>${financials.monthlyTax.toLocaleString()}/mo</span>
              </div>
            </div>
          </>
        )}

        {activeTab === "schedule" && (
          <>
            {confirmedBooking ? (
              <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/[0.08] p-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                    <ShieldCheck className="h-4 w-4" />
                    Private Viewing Confirmed
                  </span>
                  <button
                    type="button"
                    onClick={copyPassDetails}
                    className="flex items-center gap-1 rounded-lg border border-white/15 px-2 py-1 text-[11px] text-white/80 hover:bg-white/10"
                  >
                    {copiedPass ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy
                      </>
                    )}
                  </button>
                </div>
                <h4 className="mt-1.5 font-serif text-lg text-[#F5F2EB]">
                  {estate.name}
                </h4>
                <p className="text-xs text-[#D4AF6A]">
                  {confirmedBooking.day} · {confirmedBooking.time}
                </p>
                <p className="mt-1 text-[11px] text-white/60">
                  With {estate.conciergePersona.name} ({estate.conciergePersona.phoneDisplay})
                </p>
              </div>
            ) : null}

            <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
              <div>
                <label className="block text-[11px] text-white/50">
                  Select Day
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
                <label className="block text-[11px] text-white/50">
                  Viewing Arrangement
                </label>
                <div className="mt-1.5 grid grid-cols-1 gap-1.5">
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
                <label className="block text-[11px] text-white/50">
                  Preferred Time
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {["10:30 AM Morning", "4:30 PM Sunset"].map((slot) => (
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
                className="w-full rounded-xl bg-[#F5F2EB] py-2.5 text-xs font-semibold text-[#080A0F] transition hover:bg-[#D4AF6A]"
              >
                Request Private Showing
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
