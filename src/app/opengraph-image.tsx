import { ImageResponse } from "next/og";

export const alt = "Vikram S — Data Science & ML Professional";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 72px",
          background:
            "radial-gradient(circle at 86% 4%, #3b2716 0%, rgba(22,18,14,0) 52%), linear-gradient(160deg, #1c1712 0%, #120e0b 100%)",
          color: "#f3ead9",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 32, fontWeight: 700, letterSpacing: -1 }}>
            Vikram S<span style={{ color: "#f0a35e" }}>.</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 22px",
              borderRadius: 999,
              border: "1px solid rgba(243,234,217,0.22)",
              fontSize: 20,
              color: "#c9bdad",
            }}
          >
            <div style={{ width: 10, height: 10, borderRadius: 99, background: "#f0a35e" }} />
            Open to full-time Data Science / ML roles
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 20,
              letterSpacing: 3,
              textTransform: "uppercase",
              color: "#a89b8a",
              marginBottom: 22,
            }}
          >
            Data Science &amp; ML Professional · GenAI · NLP · Deep Learning
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 104,
              fontWeight: 700,
              letterSpacing: -4,
              lineHeight: 1,
            }}
          >
            Hi, I&apos;m Vikram.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 104,
              fontWeight: 700,
              letterSpacing: -4,
              lineHeight: 1.08,
              color: "#f0a35e",
              marginTop: 6,
            }}
          >
            I build AI that ships.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
            <div style={{ width: 58, height: 34, borderRadius: "29px 29px 0 0", background: "#2d4470" }} />
            <div style={{ width: 46, height: 44, borderRadius: "23px 23px 0 0", background: "#a04a2b" }} />
            <div style={{ width: 34, height: 56, borderRadius: "17px 17px 0 0", background: "#35624a" }} />
            <div style={{ width: 22, height: 68, borderRadius: "11px 11px 0 0", background: "#6b7280" }} />
            <div style={{ width: 8, height: 24, borderRadius: "4px 4px 0 0", background: "#f3ead9" }} />
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#a89b8a" }}>
            Tamil Nadu, India · github.com/VikramNolan
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
