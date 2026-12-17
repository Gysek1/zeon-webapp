import { ImageResponse } from "next/og";

export const alt = "Voice of Healthcare — your shift, your scrubs, your voice";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#101F39", padding: "64px 72px", color: "#fff" }}>
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 6, color: "#CEA561", textTransform: "uppercase" }}>Customer discovery · Nigeria</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 108, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2 }}>Voice of</div>
          <div style={{ display: "flex", fontSize: 108, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2 }}>Healthcare</div>
          <div style={{ display: "flex", fontSize: 36, marginTop: 28, color: "rgba(255,255,255,.82)" }}>Your shift. Your scrubs. Your voice.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "rgba(255,255,255,.7)" }}>
          <span>A 25-minute conversation · +200 ZEON Points</span>
          <span>by ZEON</span>
        </div>
      </div>
    ),
    size,
  );
}
