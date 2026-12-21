import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { db } from "./db";

/**
 * Fixed-window rate limiter backed by the database, so limits hold across
 * multiple server instances. Keys never contain raw IP addresses.
 */
export async function rateLimit(bucket: string, identifier: string, limit: number, windowSeconds: number) {
  const key = `${bucket}:${hashIdentifier(identifier)}`;
  const now = new Date();

  try {
    const existing = await db.rateLimit.findUnique({ where: { key } });
    if (!existing || existing.resetAt <= now) {
      const resetAt = new Date(now.getTime() + windowSeconds * 1000);
      await db.rateLimit.upsert({
        where: { key },
        create: { key, count: 1, resetAt },
        update: { count: 1, resetAt },
      });
      return { ok: true, remaining: limit - 1, resetAt };
    }
    if (existing.count >= limit) {
      return { ok: false, remaining: 0, resetAt: existing.resetAt };
    }
    await db.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } });
    return { ok: true, remaining: limit - existing.count - 1, resetAt: existing.resetAt };
  } catch (err) {
    // Fail open: a limiter outage must never block genuine enquiries.
    console.error("[rate-limit]", err);
    return { ok: true, remaining: limit, resetAt: now };
  }
}

export async function clientIp() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

function hashIdentifier(value: string) {
  return createHash("sha256")
    .update(`${process.env.APP_SECRET ?? ""}:${value}`)
    .digest("hex")
    .slice(0, 32);
}

/** Periodic cleanup, called opportunistically from lead submissions. */
export async function pruneRateLimits() {
  await db.rateLimit.deleteMany({ where: { resetAt: { lt: new Date(Date.now() - 3600_000) } } }).catch(() => {});
}
