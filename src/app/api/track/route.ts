import { cookies } from "next/headers";
import { ATTRIBUTION_COOKIE, parseAttributionCookie } from "@/lib/attribution";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const ALLOWED = new Set(["whatsapp_click", "media_kit_download", "instagram_click", "pacewalk_click"]);

/** Anonymous conversion beacons (e.g. WhatsApp clicks) for dashboard attribution. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { type?: string; path?: string; label?: string } | null;
  if (!body?.type || !ALLOWED.has(body.type)) return new Response(null, { status: 204 });

  const limit = await rateLimit("track", await clientIp(), 60, 60);
  if (!limit.ok) return new Response(null, { status: 204 });

  const attr = parseAttributionCookie((await cookies()).get(ATTRIBUTION_COOKIE)?.value);
  await db.trackedEvent
    .create({
      data: {
        type: body.type,
        path: body.path?.slice(0, 200),
        label: body.label?.slice(0, 120),
        utmSource: attr.utmSource,
        utmMedium: attr.utmMedium,
        utmCampaign: attr.utmCampaign,
        referrer: attr.referrer,
      },
    })
    .catch(() => {});
  return new Response(null, { status: 204 });
}
