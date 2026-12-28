import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

const payloadSchema = z.object({
  event: z.string().max(80).optional(),
  instance: z.string().max(120).optional(),
  data: z.unknown().optional(),
  apikey: z.string().max(300).optional(),
}).passthrough();

function sameSecret(received: string, expected: string) {
  const left = Buffer.from(received);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function webhookGet() {
  return Response.json({ ok: true, service: "beautyos-evolution-webhook" });
}

export async function webhookPost(request: Request) {
  const secret = process.env["AGENT_WEBHOOK_SECRET"]?.trim();
  if (!secret) return Response.json({ ok: false, error: "webhook_not_configured" }, { status: 503 });
  const raw = await request.text();
  const url = new URL(request.url);
  const suppliedSecret = request.headers.get("x-webhook-secret") ?? url.searchParams.get("secret") ?? "";
  const suppliedSignature = request.headers.get("x-webhook-signature") ?? "";
  const expectedSignature = createHmac("sha256", secret).update(raw).digest("hex");
  if (!sameSecret(suppliedSecret, secret) && !sameSecret(suppliedSignature, expectedSignature)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  let json: unknown;
  try { json = JSON.parse(raw); } catch { return Response.json({ ok: false, error: "json" }, { status: 400 }); }
  const parsed = payloadSchema.safeParse(json);
  if (!parsed.success) return Response.json({ ok: false, error: "invalid_payload" }, { status: 400 });
  // Provider delivery and AI handling are enabled after the preserved credentials are configured.
  return Response.json({ ok: true, accepted: true }, { status: 202 });
}
