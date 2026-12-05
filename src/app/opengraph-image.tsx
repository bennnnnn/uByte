import { ImageResponse } from "next/og";

export const alt = "uByte — Learn to code for free with interactive tutorials";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LANGS = ["Python", "JavaScript", "Go", "TypeScript", "SQL", "Java", "Rust", "C++", "C#"];

export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#09090b",
        backgroundImage:
          "radial-gradient(circle at 15% 10%, rgba(99,102,241,0.55), transparent 45%)," +
          "radial-gradient(circle at 90% 30%, rgba(217,70,239,0.45), transparent 45%)," +
          "radial-gradient(circle at 60% 110%, rgba(34,211,238,0.35), transparent 50%)",
        padding: "64px 72px",
        fontFamily: "sans-serif",
        color: "white",
      }}
    >
      {/* Brand row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              fontWeight: 900,
              background: "linear-gradient(135deg, #6366f1, #d946ef)",
            }}
          >
            U
          </div>
          <span style={{ fontSize: 36, fontWeight: 800, letterSpacing: "-1px" }}>uByte</span>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 22px",
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,0.2)",
            background: "rgba(255,255,255,0.08)",
            fontSize: 22,
            fontWeight: 600,
          }}
        >
          <div style={{ width: 12, height: 12, borderRadius: 999, background: "#34d399" }} />
          100% free
        </div>
      </div>

      {/* Headline */}
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 84, fontWeight: 900, lineHeight: 1.02, letterSpacing: "-3px" }}>
          <span>Learn to code by</span>
          <span
            style={{
              backgroundImage: "linear-gradient(90deg, #a5b4fc, #f0abfc, #67e8f9)",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            writing real code.
          </span>
        </div>
        <span style={{ fontSize: 30, color: "rgba(228,228,231,0.85)" }}>
          Interactive lessons that run in your browser · No setup · Instant feedback
        </span>
      </div>

      {/* Language pills */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        {LANGS.map((lang) => (
          <div
            key={lang}
            style={{
              display: "flex",
              padding: "8px 18px",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.15)",
              background: "rgba(255,255,255,0.06)",
              fontSize: 22,
              fontWeight: 600,
              color: "rgba(255,255,255,0.9)",
            }}
          >
            {lang}
          </div>
        ))}
      </div>
    </div>,
    size
  );
}
