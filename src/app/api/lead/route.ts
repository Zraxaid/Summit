import { NextResponse } from "next/server";

import { createLeadDepsFromEnv } from "@/lib/lead/adapters";
import { handleLeadRequest } from "@/lib/lead/handler";
import { leadMessages } from "@/lib/lead/messages";
import { LEAD_LIMITS } from "@/lib/lead/schema";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * POST /api/lead
 *
 * Responds { ok, message } only. ok:true means the application was durably
 * saved. See src/lib/lead/handler.ts for the full contract.
 */
export async function POST(request: Request) {
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > LEAD_LIMITS.bodyMaxChars * 4) {
    return NextResponse.json(
      { ok: false, message: leadMessages.tooLarge },
      { status: 413, headers: NO_STORE },
    );
  }

  let bodyText: string;
  try {
    bodyText = await request.text();
  } catch {
    return NextResponse.json(
      { ok: false, message: leadMessages.invalidBody },
      { status: 400, headers: NO_STORE },
    );
  }

  const result = await handleLeadRequest(
    {
      bodyText,
      ip:
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        request.headers.get("x-real-ip") ||
        null,
      userAgent: request.headers.get("user-agent"),
      referer: request.headers.get("referer"),
    },
    createLeadDepsFromEnv(),
  );

  return NextResponse.json(result.body, { status: result.status, headers: NO_STORE });
}
