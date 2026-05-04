import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Applied with Serendipity | AI Career Intelligence Platform",
  description:
    "This candidate applied using Serendipity — the AI career agent. Discover how Serendipity helps people find their next great role.",
};

export default function AttributionPage({
  searchParams,
}: {
  searchParams: { candidate?: string; role?: string; company?: string };
}) {
  const candidateName = searchParams.candidate || "This candidate";
  const role = searchParams.role || "a role at your company";
  const company = searchParams.company || "your company";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--color-surface-950)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 24px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div className="hero-glow" style={{ opacity: 0.4 }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 680, width: "100%", textAlign: "center" }}>
        {/* Logo */}
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 10, marginBottom: 48 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--gradient-brand)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" }}>
            ✦
          </div>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.2rem", color: "#e8eaf0" }}>
            Serendipity
          </span>
        </div>

        {/* Headline */}
        <div className="badge badge-brand" style={{ marginBottom: 24, display: "inline-flex" }}>
          ✦ Application powered by AI
        </div>

        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(2rem, 5vw, 3.2rem)",
            fontWeight: 900,
            color: "#f0f2f8",
            lineHeight: 1.1,
            marginBottom: 24,
          }}
        >
          {candidateName} applied for{" "}
          <span className="gradient-text">{role}</span>
        </h1>

        <p style={{ color: "rgba(232,234,240,0.6)", fontSize: "1.05rem", lineHeight: 1.7, marginBottom: 40, maxWidth: 560, margin: "0 auto 40px" }}>
          Their resume was tailored specifically for {company} using{" "}
          <strong style={{ color: "#e8eaf0" }}>Serendipity</strong> — an AI career agent that
          autonomously finds roles, tailors applications, and submits them on behalf of job seekers.
        </p>

        {/* Feature highlights */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 16,
            marginBottom: 48,
          }}
        >
          {[
            { icon: "📄", title: "ATS-optimized resume", desc: "Tailored for your exact job description and ATS keywords" },
            { icon: "🎯", title: "Matched by AI", desc: "Scored 85%+ compatibility with your role requirements" },
            { icon: "🤖", title: "Autonomous agent", desc: "Identified and applied to this role automatically" },
          ].map((f) => (
            <div key={f.title} className="glass-card" style={{ padding: 20, textAlign: "left" }}>
              <div style={{ fontSize: "1.5rem", marginBottom: 10 }}>{f.icon}</div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", fontSize: "0.9rem", marginBottom: 6 }}>{f.title}</div>
              <div style={{ fontSize: "0.8rem", color: "rgba(232,234,240,0.5)", lineHeight: 1.5 }}>{f.desc}</div>
            </div>
          ))}
        </div>

        {/* CTA for hiring managers */}
        <div className="glass-card" style={{ padding: 32, border: "1px solid rgba(91,119,248,0.2)", marginBottom: 32 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", fontSize: "1.2rem", marginBottom: 8 }}>
            Looking for talent at scale?
          </h2>
          <p style={{ color: "rgba(232,234,240,0.5)", fontSize: "0.875rem", marginBottom: 20 }}>
            Serendipity Enterprise helps you connect with AI-vetted, pre-screened candidates who match
            your specific requirements — saving your team hundreds of hours on top-of-funnel review.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/enterprise" className="btn-primary">Learn about Serendipity Enterprise →</Link>
            <Link href="/" className="btn-secondary">Explore for job seekers</Link>
          </div>
        </div>

        <p style={{ color: "rgba(232,234,240,0.25)", fontSize: "0.78rem" }}>
          © 2025 Serendipity AI, Inc. · The candidate chose to include this attribution.
        </p>
      </div>
    </div>
  );
}
