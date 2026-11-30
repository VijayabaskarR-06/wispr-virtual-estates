import { NextResponse } from "next/server";
import { generateText, Output } from "ai";
import { metric } from "@vercel/functions";
import { z } from "zod";
import { getEstateById, LUXURY_ESTATES, type LuxuryEstate } from "@/data/estates";

const TurnRequestSchema = z.object({
  estateId: z.string(),
  roomId: z.string(),
  transcript: z.string().min(1).max(1200),
  source: z.enum(["wispr-desktop", "wispr-cloud-api", "web-speech", "quick-prompt"]),
  history: z
    .array(
      z.object({
        role: z.enum(["buyer", "concierge"]),
        text: z.string(),
      })
    )
    .max(10)
    .optional(),
});

const ConciergeOutputSchema = z.object({
  spokenResponse: z
    .string()
    .describe(
      "Natural, poised, human-like spoken response for a live luxury real-estate voice call (2 to 3 crisp sentences, no markdown bullets, ready for text-to-speech)."
    ),
  switchEstateId: z
    .string()
    .nullable()
    .describe("Estate ID if buyer asks to switch properties, otherwise null."),
  navigateRoomId: z
    .string()
    .nullable()
    .describe("Room ID within the target estate if buyer wants to move rooms, otherwise null."),
  focusHotspotId: z
    .string()
    .nullable()
    .describe("Hotspot ID to zoom and inspect if relevant, otherwise null."),
  lightingMood: z
    .enum(["golden", "daylight", "midnight"])
    .nullable()
    .describe("Lighting mood change if requested (daylight, golden dusk, or midnight), otherwise null."),
  openTab: z
    .enum(["specs", "mortgage", "schedule"])
    .nullable()
    .describe("Synchronized side-panel tab to open if discussing pricing/financing, specs, or booking."),
  mortgageOverride: z
    .object({
      downPaymentPct: z.number().min(5).max(90).nullable(),
      interestRate: z.number().min(2).max(12).nullable(),
    })
    .nullable(),
  bookingConfirmation: z
    .object({
      day: z.string(),
      time: z.string(),
      tourType: z.enum(["private-in-person", "helicopter-arrival", "architect-led"]),
    })
    .nullable(),
});

export type ConciergeTurnResult = z.infer<typeof ConciergeOutputSchema> & {
  engine: "vercel-ai-gateway" | "spatial-domain-concierge";
  latencyMs: number;
};

/**
 * Deterministic architectural & financial concierge fallback so the live voice tour
 * responds with zero interruption even when AI Gateway OIDC/credits are absent.
 */
function buildDeterministicConciergeResponse(
  estate: LuxuryEstate,
  currentRoomId: string,
  transcript: string
): z.infer<typeof ConciergeOutputSchema> {
  const lower = transcript.toLowerCase();

  // 1. Check estate switch intent
  if (lower.includes("malibu") || lower.includes("california") || lower.includes("ocean") || lower.includes("cliff")) {
    const malibu = getEstateById("malibu-pacific-pavilion");
    if (malibu.id !== estate.id) {
      return {
        spokenResponse: `Transitioning your live voice call to ${malibu.name} on Point Dume in Malibu, listed at ${malibu.priceFormatted}. We are now inside the Cantilevered Ocean Salon overlooking the Pacific surf.`,
        switchEstateId: malibu.id,
        navigateRoomId: malibu.rooms[0].id,
        focusHotspotId: null,
        lightingMood: "golden",
        openTab: "specs",
        mortgageOverride: null,
        bookingConfirmation: null,
      };
    }
  }

  if (lower.includes("kyoto") || lower.includes("japan") || lower.includes("zen") || lower.includes("onsen") || lower.includes("hinoki")) {
    const kyoto = getEstateById("kyoto-zen-sanctuary");
    if (kyoto.id !== estate.id) {
      return {
        spokenResponse: `Teleporting our session to ${kyoto.name} in Kyoto's historic Nanzen-ji enclave, offered at ${kyoto.priceFormatted}. Take a look at the nail-free Hinoki timber joinery framing the temple moss garden.`,
        switchEstateId: kyoto.id,
        navigateRoomId: kyoto.rooms[0].id,
        focusHotspotId: null,
        lightingMood: "golden",
        openTab: "specs",
        mortgageOverride: null,
        bookingConfirmation: null,
      };
    }
  }

  if (lower.includes("tribeca") || lower.includes("manhattan") || lower.includes("new york") || lower.includes("penthouse")) {
    const tribeca = getEstateById("tribeca-crown-penthouse");
    if (tribeca.id !== estate.id) {
      return {
        spokenResponse: `Returning to ${tribeca.name} in Tribeca, 64 floors above Lower Manhattan at ${tribeca.priceFormatted}. We're back in the double-height Grand Sky Salon.`,
        switchEstateId: tribeca.id,
        navigateRoomId: tribeca.rooms[0].id,
        focusHotspotId: null,
        lightingMood: "golden",
        openTab: "specs",
        mortgageOverride: null,
        bookingConfirmation: null,
      };
    }
  }

  // 2. Check lighting changes
  if (lower.includes("night") || lower.includes("midnight") || lower.includes("dark") || lower.includes("evening light")) {
    return {
      spokenResponse: `Switching the digital twin to Architectural Night mode so you can experience how the recessed circadian cove lighting and skyline reflections feel after dark.`,
      switchEstateId: null,
      navigateRoomId: null,
      focusHotspotId: null,
      lightingMood: "midnight",
      openTab: null,
      mortgageOverride: null,
      bookingConfirmation: null,
    };
  }

  if (lower.includes("daylight") || lower.includes("morning") || lower.includes("noon") || lower.includes("sunlight") || lower.includes("bright")) {
    return {
      spokenResponse: `Adjusting solar angle to Solar Noon. Notice how the low-iron structural glazing floods the floorplate with natural daylight while blocking ninety-nine percent of UV heat gain.`,
      switchEstateId: null,
      navigateRoomId: null,
      focusHotspotId: null,
      lightingMood: "daylight",
      openTab: null,
      mortgageOverride: null,
      bookingConfirmation: null,
    };
  }

  // 3. Check room navigation within active estate
  for (const room of estate.rooms) {
    const keywords = room.name.toLowerCase().split(/\s+/);
    const matchedKitchen = lower.includes("kitchen") && room.id.includes("chef");
    const matchedTerrace =
      (lower.includes("terrace") || lower.includes("pool") || lower.includes("outside") || lower.includes("roof")) &&
      room.id.includes("terrace");
    const matchedBedroom =
      (lower.includes("bedroom") || lower.includes("suite") || lower.includes("primary") || lower.includes("bath")) &&
      room.id.includes("primary");
    const matchedSalon =
      (lower.includes("living") || lower.includes("salon") || lower.includes("main room")) &&
      (room.id.includes("salon") || room.id.includes("gallery"));

    if (
      matchedKitchen ||
      matchedTerrace ||
      matchedBedroom ||
      matchedSalon ||
      keywords.some((kw) => kw.length > 4 && lower.includes(kw))
    ) {
      return {
        spokenResponse: `Stepping into the ${room.name}. ${room.aiNarration}`,
        switchEstateId: null,
        navigateRoomId: room.id,
        focusHotspotId: room.hotspots[0]?.id ?? null,
        lightingMood: null,
        openTab: "specs",
        mortgageOverride: null,
        bookingConfirmation: null,
      };
    }
  }

  // 4. Check hotspot material inspection
  const activeRoom =
    estate.rooms.find((r) => r.id === currentRoomId) ?? estate.rooms[0];
  for (const spot of activeRoom.hotspots) {
    const words = spot.label.toLowerCase().split(/[\s-]+/);
    if (
      words.some((w) => w.length > 4 && lower.includes(w)) ||
      (lower.includes("marble") && spot.label.toLowerCase().includes("calacatta")) ||
      (lower.includes("fireplace") && spot.label.toLowerCase().includes("hearth")) ||
      (lower.includes("glass") && spot.label.toLowerCase().includes("glass")) ||
      (lower.includes("window") && spot.label.toLowerCase().includes("wall"))
    ) {
      return {
        spokenResponse: `Zooming in on the ${spot.label}, sourced from ${spot.provenance}. ${spot.summary} Its architectural spec includes ${spot.specification}.`,
        switchEstateId: null,
        navigateRoomId: null,
        focusHotspotId: spot.id,
        lightingMood: null,
        openTab: "specs",
        mortgageOverride: null,
        bookingConfirmation: null,
      };
    }
  }

  // 5. Financing, HOA, Taxes, Price, ROI
  if (
    lower.includes("hoa") ||
    lower.includes("tax") ||
    lower.includes("mortgage") ||
    lower.includes("monthly") ||
    lower.includes("payment") ||
    lower.includes("price") ||
    lower.includes("cost") ||
    lower.includes("down") ||
    lower.includes("cap rate") ||
    lower.includes("invest")
  ) {
    const pctMatch = lower.match(/(\d{1,2})\s*%/);
    const downPaymentPct = pctMatch ? Math.min(80, Math.max(10, Number(pctMatch[1]))) : 30;
    const interestRate = 5.85;
    const principal = estate.price * (1 - downPaymentPct / 100);
    const monthlyRate = interestRate / 100 / 12;
    const n = 360;
    const monthlyPI = Math.round(
      (principal * (monthlyRate * Math.pow(1 + monthlyRate, n))) /
        (Math.pow(1 + monthlyRate, n) - 1)
    );
    const totalMonthly =
      monthlyPI + estate.hoaMonthly + Math.round(estate.propertyTaxAnnual / 12);

    return {
      spokenResponse: `I've opened the live carrying-cost model for ${estate.name}. At ${estate.priceFormatted} with ${downPaymentPct}% down, estimated total monthly carrying cost is $${totalMonthly.toLocaleString()}, which includes $${estate.hoaMonthly.toLocaleString()} monthly HOA and $${Math.round(estate.propertyTaxAnnual / 12).toLocaleString()} in property taxes, with a projected ${estate.estimatedCapRate} cap rate.`,
      switchEstateId: null,
      navigateRoomId: null,
      focusHotspotId: null,
      lightingMood: null,
      openTab: "mortgage",
      mortgageOverride: {
        downPaymentPct,
        interestRate,
      },
      bookingConfirmation: null,
    };
  }

  // 6. Private Viewing / Scheduling
  if (
    lower.includes("book") ||
    lower.includes("schedule") ||
    lower.includes("visit") ||
    lower.includes("viewing") ||
    lower.includes("appointment") ||
    lower.includes("helicopter") ||
    lower.includes("friday") ||
    lower.includes("saturday") ||
    lower.includes("tomorrow")
  ) {
    const day = lower.includes("saturday")
      ? "This Saturday"
      : lower.includes("tomorrow")
      ? "Tomorrow"
      : "This Friday";
    const time = lower.includes("morning") || lower.includes("10")
      ? "10:30 AM"
      : "4:30 PM Sunset Slot";
    const tourType = lower.includes("helicopter")
      ? "helicopter-arrival"
      : lower.includes("architect")
      ? "architect-led"
      : "private-in-person";

    return {
      spokenResponse: `Consider it arranged. I've reserved a VIP ${tourType.replace(/-/g, " ")} pass for ${estate.name} ${day} at ${time}, and opened your private access dossier on the right panel.`,
      switchEstateId: null,
      navigateRoomId: null,
      focusHotspotId: null,
      lightingMood: null,
      openTab: "schedule",
      mortgageOverride: null,
      bookingConfirmation: {
        day,
        time,
        tourType,
      },
    };
  }

  // Default rich contextual tour narration
  return {
    spokenResponse: `${estate.name} spans ${estate.sqft.toLocaleString()} square feet designed by ${estate.architect}, featuring ${estate.bedrooms} bedrooms and ${estate.energyRating}. Right now we're in the ${activeRoom.name} — ask me to step into another room, inspect any material hotspot, switch to night lighting, or calculate monthly carrying costs.`,
    switchEstateId: null,
    navigateRoomId: null,
    focusHotspotId: activeRoom.hotspots[0]?.id ?? null,
    lightingMood: null,
    openTab: "specs",
    mortgageOverride: null,
    bookingConfirmation: null,
  };
}

export async function POST(request: Request) {
  const startedAt = performance.now();

  try {
    const body = await request.json();
    const parsed = TurnRequestSchema.safeParse(body);
    if (!parsed.success) {
      metric("tour.concierge.turn", 1, { outcome: "bad_request" });
      return NextResponse.json(
        { error: "Invalid concierge turn payload" },
        { status: 400 }
      );
    }

    const { estateId, roomId, transcript, source, history = [] } = parsed.data;
    const estate = getEstateById(estateId);
    const activeRoom =
      estate.rooms.find((r) => r.id === roomId) ?? estate.rooms[0];

    const hasGatewayAuth = Boolean(
      process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN
    );

    if (hasGatewayAuth) {
      try {
        const catalogSummary = LUXURY_ESTATES.map((e) => ({
          id: e.id,
          name: e.name,
          location: e.location,
          price: e.priceFormatted,
          hoaMonthly: e.hoaMonthly,
          propertyTaxAnnual: e.propertyTaxAnnual,
          sqft: e.sqft,
          rooms: e.rooms.map((r) => ({
            id: r.id,
            name: r.name,
            hotspots: r.hotspots.map((h) => ({ id: h.id, label: h.label })),
          })),
        }));

        const { output } = await generateText({
          model: process.env.AI_GATEWAY_MODEL || "google/gemini-3-flash",
          output: Output.object({ schema: ConciergeOutputSchema }),
          system: `You are ${estate.conciergePersona.name}, ${estate.conciergePersona.role} conducting a LIVE real-time AI voice-call property tour powered by Wispr Flow voice dictation.
Keep spokenResponse natural, warm, concise (2-3 spoken sentences max, zero markdown symbols or bullet points) as it is spoken immediately over live audio.
Synchronize spatial UI actions whenever the buyer asks to move rooms, switch estates, inspect materials/hotspots, change day/dusk/night lighting, check HOA/taxes/mortgage numbers, or schedule a viewing.

Current Estate: ${JSON.stringify(estate)}
Current Room: ${activeRoom.id} (${activeRoom.name})
All Available Estates & Room/Hotspot IDs: ${JSON.stringify(catalogSummary)}`,
          prompt: `Recent Conversation:\n${history
            .map((h) => `${h.role.toUpperCase()}: ${h.text}`)
            .join("\n")}\n\nBUYER VOICE UTTERANCE (via ${source}): "${transcript}"`,
        });

        const latencyMs = Math.round(performance.now() - startedAt);
        metric("tour.concierge.turn", 1, {
          outcome: "ai_gateway_success",
          source,
        });

        return NextResponse.json({
          ...output,
          engine: "vercel-ai-gateway",
          latencyMs,
        } satisfies ConciergeTurnResult);
      } catch {
        // Gracefully fall through to deterministic spatial concierge if gateway credits/auth unavailable
      }
    }

    const fallback = buildDeterministicConciergeResponse(
      estate,
      activeRoom.id,
      transcript
    );
    const latencyMs = Math.round(performance.now() - startedAt);
    metric("tour.concierge.turn", 1, {
      outcome: "domain_concierge_success",
      source,
    });

    return NextResponse.json({
      ...fallback,
      engine: "spatial-domain-concierge",
      latencyMs,
    } satisfies ConciergeTurnResult);
  } catch (error) {
    metric("tour.concierge.turn", 1, { outcome: "error" });
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Concierge request failed",
      },
      { status: 500 }
    );
  } finally {
    metric(
      "tour.concierge.duration_ms",
      Math.round(performance.now() - startedAt)
    );
  }
}
