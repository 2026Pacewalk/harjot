import { ImageResponse } from "next/og";

// Fallback social share image used when no OG image is set for a page.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get("title") || "Premium Collaborations").slice(0, 90);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#111111",
          color: "#F7F5F0",
          padding: "64px 72px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 22, letterSpacing: 6, color: "#C9B08A" }}>
          <span>PROPERTY1313</span>
          <span style={{ fontSize: 34 }}>×</span>
          <span>HARJOT SINGH BAINS</span>
        </div>
        <div style={{ display: "flex", fontSize: title.length > 40 ? 72 : 92, lineHeight: 1.02, letterSpacing: -2, maxWidth: 1000 }}>{title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, letterSpacing: 4, color: "rgba(247,245,240,0.6)", borderTop: "1px solid rgba(247,245,240,0.18)", paddingTop: 28 }}>
          <span>STRATEGY • SCRIPT • SHOOT • PRODUCTION • PUBLISHING</span>
          <span>BY PACEWALK</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400, immutable" } },
  );
}
