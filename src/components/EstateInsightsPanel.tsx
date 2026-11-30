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
import type { EstateRoom, LuxuryEstate } from "@/data/estates";
import { ScrollReveal, SpotlightCard } from "@/components/MotionPrimitives";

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
  activeTab,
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

    const appreciationNum = parseFloat(estate.appreciation5Yr.replace(/[^0-9.]/g, "")) || 30;
    const projected5YrGain = Math.round((estate.price * appreciationNum) / 100);

    const piShare = Math.round((monthlyPI / totalMonthly) * 100);
    const hoaShare = Math.round((estate.hoaMonthly / totalMonthly) * 100);
    const taxShare = Math.max(4, 100 - piShare - hoaShare);

    return {
      downPayment,
      loanPrincipal,
      monthlyPI,
      monthlyTax,
      totalMonthly,
      projected5YrGain,
      piShare,
      hoaShare,
      taxShare,
    };
  }, [
    estate.price,
    estate.propertyTaxAnnual,
    estate.hoaMonthly,
    estate.appreciation5Yr,
    downPaymentPct,
    interestRate,
  ]);

  const copyPassDetails = () => {
    const active = confirmedBooking ?? {
      day: selectedDay,
      time: selectedTime,
      tourType: selectedTourType,
    };
    void navigator.clipboard.writeText(
      `AURA ESTATES — PRIVATE VIEWING INVITATION\nResidence: ${estate.name} (${estate.location})\nAppointment: ${active.day} · ${active.time}\nArrangement: ${active.tourType}\nAdvisor: ${estate.conciergePersona.name} (${estate.conciergePersona.phoneDisplay})`
    );
    setCopiedPass(true);
    setTimeout(() => setCopiedPass(false), 2000);
  };

  return (
    <div className="mx-auto max-w-[1680px] space-y-24 px-5 py-20 sm:px-10 lg:py-28">
      {/* Chapter 04: Architectural Dossier Spotlight Bento */}
      <section id="residence-overview">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.26em] text-[#D4AF6A]">
                04 / Architectural Dossier · {estate.neighborhood}
              </span>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl font-normal text-[#F5F2EB]">
                {estate.name}
              </h2>
              <p className="mt-2 flex items-center gap-2 text-sm text-white/65">
                <MapPin className="h-4 w-4 text-[#D4AF6A]" />
                {estate.location}
              </p>
            </div>

            <div className="lg:text-right">
              <span className="font-mono text-[11px] uppercase tracking-widest text-white/45">
                Private Offering
              </span>
              <p className="font-serif text-4xl sm:text-5xl text-[#F5F2EB]">
                {estate.priceFormatted}
              </p>
              <span className="font-mono text-xs text-[#D4AF6A]">
                ${estate.pricePerSqFt.toLocaleString()} / SQ FT · {estate.mlsId}
              </span>
            </div>
          </div>
        </ScrollReveal>

        {/* 4 Spotlight Metric Cards */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ScrollReveal delayMs={0}>
            <SpotlightCard className="h-full rounded-3xl border border-white/10 bg-[#0A0D14] p-6">
              <span className="font-mono text-[11px] uppercase tracking-widest text-white/45">
                Interior Volume
              </span>
              <p className="mt-3 font-serif text-4xl text-[#F5F2EB]">
                {estate.sqft.toLocaleString()}{" "}
                <span className="text-lg text-white/50">sq ft</span>
              </p>
              <p className="mt-2 text-xs text-[#D4AF6A]">
                {estate.energyRating}
              </p>
            </SpotlightCard>
          </ScrollReveal>

          <ScrollReveal delayMs={80}>
            <SpotlightCard className="h-full rounded-3xl border border-white/10 bg-[#0A0D14] p-6">
              <span className="font-mono text-[11px] uppercase tracking-widest text-white/45">
                Residence Layout
              </span>
              <p className="mt-3 font-serif text-4xl text-[#F5F2EB]">
                {estate.bedrooms} BD{" "}
                <span className="text-white/30">/</span> {estate.bathrooms} BA
              </p>
              <p className="mt-2 text-xs text-white/60">
                Completed {estate.yearBuilt} · Turnkey Delivery
              </p>
            </SpotlightCard>
          </ScrollReveal>

          <ScrollReveal delayMs={160}>
            <SpotlightCard className="h-full rounded-3xl border border-white/10 bg-[#0A0D14] p-6">
              <span className="font-mono text-[11px] uppercase tracking-widest text-white/45">
                5-Year Enclave Performance
              </span>
              <p className="mt-3 flex items-center gap-2 font-serif text-4xl text-emerald-400">
                <TrendingUp className="h-6 w-6" />
                {estate.appreciation5Yr}
              </p>
              <p className="mt-2 text-xs text-white/60">
                Estimated Cap Yield {estate.estimatedCapRate}
              </p>
            </SpotlightCard>
          </ScrollReveal>

          <ScrollReveal delayMs={240}>
            <SpotlightCard className="h-full rounded-3xl border border-white/10 bg-[#0A0D14] p-6">
              <span className="font-mono text-[11px] uppercase tracking-widest text-white/45">
                5-Yr Projected Value Gain
              </span>
              <p className="mt-3 font-serif text-4xl text-[#D4AF6A]">
                +${(financials.projected5YrGain / 1000000).toFixed(2)}M
              </p>
              <p className="mt-2 text-xs text-white/60">
                Walk &amp; Lifestyle Index {estate.walkScore}/100
              </p>
            </SpotlightCard>
          </ScrollReveal>
        </div>

        {/* Architectural Pedigree Bento */}
        <ScrollReveal delayMs={120} className="mt-6">
          <SpotlightCard className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#0C1018] to-[#07090E] p-7 sm:p-10">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#D4AF6A]">
                  <Award className="h-4 w-4" />
                  Architectural Pedigree
                </div>
                <h3 className="mt-2 font-serif text-3xl text-[#F5F2EB]">
                  {estate.architect}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/70">
                  {estate.tagline}. Conceived for collectors seeking museum-grade structural engineering, acoustic serenity, and effortless indoor-outdoor living.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {estate.highlights.map((item, idx) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-white/8 bg-white/[0.02] p-4"
                  >
                    <span className="font-mono text-[10px] text-[#D4AF6A]">
                      0{idx + 1}
                    </span>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-white/80">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </SpotlightCard>
        </ScrollReveal>
      </section>

      {/* Chapter 05: Private Wealth Ownership Atelier & VIP Showing Pass */}
      <section className="grid gap-8 lg:grid-cols-12">
        {/* Ownership Atelier (7 Cols) */}
        <ScrollReveal direction="left" className="lg:col-span-7">
          <div
            id="ownership-calculator"
            className={`h-full rounded-3xl border bg-[#0A0D14] p-7 sm:p-10 transition ${
              activeTab === "mortgage"
                ? "border-[#D4AF6A]/65 shadow-[0_0_55px_rgba(212,175,106,0.14)]"
                : "border-white/10"
            }`}
          >
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-[#D4AF6A]">
              <Calculator className="h-4 w-4" />
              05 / Private Wealth Ownership Model
            </div>

            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <span className="text-xs text-white/50">
                  Estimated Monthly Carrying Cost
                </span>
                <p className="mt-1 font-serif text-4xl sm:text-5xl text-[#F5F2EB]">
                  ${financials.totalMonthly.toLocaleString()}
                  <span className="font-sans text-sm text-white/45"> / month</span>
                </p>
              </div>
              <div className="text-right font-mono text-xs text-white/60">
                <span>Down Equity: </span>
                <strong className="text-[#D4AF6A]">
                  ${financials.downPayment.toLocaleString()}
                </strong>
              </div>
            </div>

            {/* Visual Stacked Monthly Allocation Bar */}
            <div className="mt-6">
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  style={{ width: `${financials.piShare}%` }}
                  className="bg-[#D4AF6A] transition-all duration-500"
                  title="Principal & Interest"
                />
                <div
                  style={{ width: `${financials.hoaShare}%` }}
                  className="bg-emerald-400 transition-all duration-500"
                  title="Common Charges / HOA"
                />
                <div
                  style={{ width: `${financials.taxShare}%` }}
                  className="bg-[#F5F2EB]/60 transition-all duration-500"
                  title="Real Estate Taxes"
                />
              </div>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-white/65">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#D4AF6A]" />
                  Principal &amp; Interest ({financials.piShare}%)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Common / HOA ({financials.hoaShare}%)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#F5F2EB]/60" />
                  Property Taxes ({financials.taxShare}%)
                </span>
              </div>
            </div>

            {/* Interactive Sliders */}
            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                <div className="flex justify-between text-xs">
                  <span className="text-white/75">
                    Down Payment ({downPaymentPct}%)
                  </span>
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
                  className="mt-3 w-full accent-[#D4AF6A]"
                />
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                <div className="flex justify-between text-xs">
                  <span className="text-white/75">Private Banking Rate</span>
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
                  className="mt-3 w-full accent-[#D4AF6A]"
                />
              </div>
            </div>

            <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-black/35 p-5 font-mono text-xs sm:text-sm">
              <div className="flex justify-between text-white/80">
                <span>Principal &amp; Interest (30-Year Jumbo)</span>
                <span>${financials.monthlyPI.toLocaleString()} / mo</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>White-Glove Common Charges / HOA</span>
                <span>${estate.hoaMonthly.toLocaleString()} / mo</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>Annualized Real Estate Taxes</span>
                <span>${financials.monthlyTax.toLocaleString()} / mo</span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-3 text-[#D4AF6A]">
                <span>Financed Facility Principal</span>
                <span>${financials.loanPrincipal.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Embossed Titanium VIP Showing Invitation (5 Cols) */}
        <ScrollReveal direction="right" delayMs={100} className="lg:col-span-5">
          <div
            id="private-viewing"
            className={`h-full rounded-3xl border bg-[#0A0D14] p-7 sm:p-10 transition ${
              activeTab === "schedule"
                ? "border-[#D4AF6A]/65 shadow-[0_0_55px_rgba(212,175,106,0.14)]"
                : "border-white/10"
            }`}
          >
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-[#D4AF6A]">
              <CalendarCheck2 className="h-4 w-4" />
              Private Client Showing
            </div>
            <h3 className="mt-2 font-serif text-3xl text-[#F5F2EB]">
              Reserve In-Person Access
            </h3>
            <p className="mt-2 text-sm text-white/65">
              Hosted privately by{" "}
              <span className="text-[#F5F2EB]">{estate.conciergePersona.name}</span> (
              {estate.conciergePersona.phoneDisplay}).
            </p>

            {confirmedBooking ? (
              <div className="vip-shimmer mt-5 rounded-2xl bg-gradient-to-r from-[#D4AF6A]/60 via-emerald-400/50 to-[#D4AF6A]/60 p-[1px]">
                <div className="rounded-2xl bg-[#070A10] p-5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-emerald-400">
                      <ShieldCheck className="h-4 w-4" />
                      VIP Access Pass Issued
                    </span>
                    <button
                      type="button"
                      onClick={copyPassDetails}
                      className="flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs text-white/85 hover:bg-white/10"
                    >
                      {copiedPass ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                  <h4 className="mt-2 font-serif text-2xl text-[#F5F2EB]">
                    {estate.name}
                  </h4>
                  <p className="mt-0.5 font-mono text-xs text-[#D4AF6A]">
                    {confirmedBooking.day} · {confirmedBooking.time}
                  </p>
                  <p className="mt-1 text-xs capitalize text-white/65">
                    {confirmedBooking.tourType.replace(/-/g, " ")}
                  </p>
                </div>
              </div>
            ) : null}

            <div className="mt-6 space-y-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-white/45">
                  Preferred Day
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
                <label className="block font-mono text-[10px] uppercase tracking-widest text-white/45">
                  Arrival Protocol
                </label>
                <div className="mt-2 grid grid-cols-1 gap-2">
                  {(
                    [
                      ["private-in-person", "Private Chauffeur & Key-Locked Showing"],
                      ["helicopter-arrival", "Private Helipad & Sunset Champagne Tour"],
                      ["architect-led", "Principal Architect Guided Walkthrough"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedTourType(id)}
                      className={`rounded-xl border px-4 py-2.5 text-left text-xs sm:text-sm transition ${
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
                <label className="block font-mono text-[10px] uppercase tracking-widest text-white/45">
                  Lighting Window
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {["10:30 AM Daylight", "4:30 PM Golden Hour"].map((slot) => (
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
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#F5F2EB] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#050608] transition hover:bg-[#D4AF6A]"
              >
                <Building2 className="h-4 w-4" />
                Issue VIP Viewing Invitation
              </button>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
