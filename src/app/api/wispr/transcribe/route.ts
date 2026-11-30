import { NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import { z } from "zod";

const RequestSchema = z.object({
  audio: z.string().min(32),
  dictionaryContext: z.array(z.string()).optional(),
  estateName: z.string().optional(),
  language: z.array(z.string()).optional(),
});

/**
 * Proxies 16kHz 16-bit mono PCM WAV audio to the official Wispr Flow Voice Interface API:
 * POST https://platform-api.wisprflow.ai/api/v1/dash/api
 */
export async function POST(request: Request) {
  const startedAt = performance.now();

  try {
    const json = await request.json();
    const parsed = RequestSchema.safeParse(json);
    if (!parsed.success) {
      metric("wispr.transcribe.request", 1, { outcome: "bad_request" });
      return NextResponse.json(
        { error: "Invalid audio payload" },
        { status: 400 }
      );
    }

    const headerKey = request.headers.get("x-wispr-api-key")?.trim();
    const apiKey = headerKey || process.env.WISPR_FLOW_API_KEY?.trim();

    if (!apiKey) {
      metric("wispr.transcribe.request", 1, { outcome: "no_api_key" });
      return NextResponse.json(
        {
          configured: false,
          message:
            "No WISPR_FLOW_API_KEY configured. Use Wispr Flow Pro Desktop dictation (Fn hotkey) directly in the Live Call Receptor or add a platform.wisprflow.ai API key in Wispr Studio settings.",
        },
        { status: 200 }
      );
    }

    const normalizedAuth = apiKey.startsWith("Bearer ")
      ? apiKey
      : `Bearer ${apiKey}`;

    const wisprResponse = await fetch(
      "https://platform-api.wisprflow.ai/api/v1/dash/api",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: normalizedAuth,
        },
        body: JSON.stringify({
          audio: parsed.data.audio,
          language: parsed.data.language ?? ["en"],
          context: {
            app: {
              name: "Aura Virtual Estates Live Voice Tour",
              type: "other",
            },
            dictionary_context: parsed.data.dictionaryContext ?? [
              "Wispr Flow",
              "HOA",
              "Tribeca",
              "Malibu",
              "Kyoto",
              "Calacatta Viola",
              "Vitrocsa",
            ],
          },
        }),
      }
    );

    if (!wisprResponse.ok) {
      const errorBody = await wisprResponse.text();
      metric("wispr.transcribe.request", 1, { outcome: "upstream_error" });
      return NextResponse.json(
        {
          configured: true,
          error: `Wispr Flow API returned ${wisprResponse.status}`,
          details: errorBody.slice(0, 240),
        },
        { status: 502 }
      );
    }

    const data = (await wisprResponse.json()) as {
      id?: string;
      text?: string;
      detected_language?: string;
      total_time?: number;
      generated_tokens?: number;
    };

    metric("wispr.transcribe.request", 1, { outcome: "success" });

    return NextResponse.json({
      configured: true,
      id: data.id,
      text: data.text ?? "",
      detectedLanguage: data.detected_language ?? "en",
      wisprServerMs: data.total_time ?? Math.round(performance.now() - startedAt),
      generatedTokens: data.generated_tokens ?? 0,
    });
  } catch (error) {
    metric("wispr.transcribe.request", 1, { outcome: "error" });
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Transcription request failed",
      },
      { status: 500 }
    );
  } finally {
    metric("wispr.transcribe.duration_ms", Math.round(performance.now() - startedAt));
  }
}
