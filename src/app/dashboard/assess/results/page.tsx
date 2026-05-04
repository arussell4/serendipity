"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuthFetch } from "@/hooks/useAuthFetch";

const DIMENSION_META: Record<string, { icon: string; label: string; description: (score: number) => string }> = {
  openness: { icon: "💡", label: "Openness", description: (s) => s >= 60 ? "You thrive on creativity and exploration of new ideas." : "You prefer structure and proven approaches." },
  conscientiousness: { icon: "📋", label: "Conscientiousness", description: (s) => s >= 60 ? "You excel at planning, detail, and follow-through." : "You work best in flexible, dynamic environments." },
  extraversion: { icon: "🌟", label: "Extraversion", description: (s) => s >= 60 ? "You energize teams and thrive in collaborative roles." : "You do deep-focus work and choose meaningful interactions." },
  agreeableness: { icon: "🤝", label: "Agreeableness", description: (s) => s >= 60 ? "You build trust and create psychologically safe environments." : "You make tough calls objectively and challenge assumptions." },
  neuroticism: { icon: "⚡", label: "Emotional Stability", description: (s) => s >= 60 ? "You remain composed and resilient under pressure." : "You are sensitive and attuned to subtle environmental cues." },
  verbal_reasoning: { icon: "📝", label: "Verbal Reasoning", description: (s) => s >= 60 ? "Strong aptitude for language, communication, and argument." : "May prefer quantitative or spatial domains." },
  numerical_reasoning: { icon: "🔢", label: "Numerical Reasoning", description: (s) => s >= 60 ? "Excels at working with data and quantitative problems." : "May prefer qualitative or creative domains." },
  logical_reasoning: { icon: "🔍", label: "Logical Reasoning", description: (s) => s >= 60 ? "Strong systematic thinking and deductive reasoning." : "May prefer creative or interpersonal domains." },
  spatial_reasoning: { icon: "🗺️", label: "Spatial Reasoning", description: (s) => s >= 60 ? "Excellent at visualizing structures and physical systems." : "May prefer conceptual or interpersonal work." },
};

export default function AssessmentResultsPage() {
  const params = useSearchParams();
  const sessionId = params.get("session");
  const [results, setResults] = useState<{ type: string; scores: Record<string, number> } | null>(null);
  const [loading, setLoading] = useState(true);

  const authFetch = useAuthFetch();

  useEffect(() => {
    authFetch(`/assessments/results`)
      .then((r) => r.json())
      .then((d) => {
        const match = sessionId
          ? d.results?.find((r: any) => r.id === sessionId)
          : d.results?.[d.results.length - 1];
        setResults(match || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [sessionId, API]);

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface-950)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ color: "rgba(232,234,240,0.4)" }}>Loading results…</div>
    </div>
  );

  if (!results) return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface-950)", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
      <p style={{ color: "rgba(232,234,240,0.5)" }}>No results found.</p>
      <Link href="/dashboard" className="btn-secondary">Back to dashboard</Link>
    </div>
  );

  const scores = results.scores || {};
  const entries = Object.entries(scores);

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface-950)", padding: "0 0 80px" }}>
      {/* Header */}
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "20px 40px", background: "var(--color-surface-900)", display: "flex", alignItems: "center", gap: 16 }}>
        <Link href="/dashboard" style={{ color: "rgba(232,234,240,0.45)", textDecoration: "none", fontSize: "0.85rem" }}>← Dashboard</Link>
        <span style={{ color: "rgba(255,255,255,0.15)" }}>/</span>
        <span style={{ color: "rgba(232,234,240,0.7)", fontSize: "0.85rem" }}>Assessment Results</span>
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px" }}>
        {/* Headline */}
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div style={{ fontSize: "2.5rem", marginBottom: 16 }}>🧠</div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2rem", fontWeight: 800, color: "#f0f2f8", marginBottom: 12 }}>
            Your{" "}
            {results.type === "personality" ? "Personality Profile" : "Cognitive Strengths Profile"}
          </h1>
          <p style={{ color: "rgba(232,234,240,0.5)", fontSize: "0.9rem" }}>
            These results have been saved to your Career Intelligence Profile and will improve your job matches.
          </p>
        </div>

        {/* Dimension cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 48 }}>
          {entries.map(([dim, score]) => {
            const meta = DIMENSION_META[dim];
            if (!meta) return null;
            const pct = score as number;
            return (
              <div key={dim} className="glass-card" style={{ padding: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <span style={{ fontSize: "1.4rem" }}>{meta.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", fontSize: "0.95rem" }}>{meta.label}</span>
                      <span style={{ fontWeight: 700, color: pct >= 70 ? "#4ade80" : pct >= 40 ? "var(--color-brand-400)" : "#fb923c", fontSize: "0.9rem" }}>{pct}%</span>
                    </div>
                    <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.06)" }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: pct >= 70 ? "linear-gradient(90deg,#22c55e,#4ade80)" : pct >= 40 ? "var(--gradient-brand)" : "linear-gradient(90deg,#f97316,#fb923c)", borderRadius: 3 }} />
                    </div>
                  </div>
                </div>
                <p style={{ fontSize: "0.85rem", color: "rgba(232,234,240,0.55)", margin: 0 }}>{meta.description(pct)}</p>
              </div>
            );
          })}
        </div>

        {/* CTAs */}
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/dashboard/explore" className="btn-primary">
            Explore matching careers →
          </Link>
          <Link href="/dashboard" className="btn-secondary">
            Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
