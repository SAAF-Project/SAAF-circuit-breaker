import { readJsonBody, bodyError } from "@/lib/http-safety";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sentinelSessions } from "@/db/schema";
import { InterceptCancelled, parseInterceptInput, processIntercept, validSessionId } from "@/lib/live-sentinel";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await readJsonBody(request); }
  catch (error) { return bodyError(error); }
  const input = parseInterceptInput(body);
  if (!input) return NextResponse.json({ error: "Invalid safety inputs: finite non-negative EUR cents, real booleans, valid prompt/memory and session ID required." }, { status: 422 });
  const sessionId = input.sessionId ?? randomUUID();
  const halted = { sessionId, action: "HALT", paymentExecuted: false };
  try {
    return NextResponse.json(await processIntercept(input, { signal: request.signal, sessionId }));
  } catch (error) {
    if (error instanceof InterceptCancelled) {
      return NextResponse.json({ ...halted, error: "Interception cancelled before commit.", persisted: false }, { status: 408 });
    }
    if (error instanceof Error && error.message === "SESSION_CONFLICT") {
      return NextResponse.json({ ...halted, error: "Session changed; retry against current state.", persisted: false }, { status: 409 });
    }
    if (error instanceof Error && error.message === "ORDER_TOTAL_CONFLICT") {
      return NextResponse.json({ ...halted, error: "Order total differs from the saved budget.", persisted: false }, { status: 409 });
    }
    return NextResponse.json({
      ...halted, error: "Commit could not be confirmed. Check session evidence before submitting again.", persisted: null,
    }, { status: 503 });
  }
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("sessionId");
  if (!validSessionId(id)) return NextResponse.json({ error: "Valid sessionId required" }, { status: 422 });
  const [session] = await db.select().from(sentinelSessions).where(eq(sentinelSessions.id, id));
  if (!session) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(session);
}
