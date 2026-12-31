import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    ok: true,
    service: "sovereign-headquarters",
    mode: "demonstration",
    checkedAt: new Date().toISOString(),
    providersConnected: [],
    agentsOperational: 0,
    database: "local-demonstration",
    authentication: "not-enforced",
    notes: [
      "No AI provider is connected.",
      "No external business account is connected.",
      "Personnel records are profiles, not operational agents.",
    ],
  });
}
