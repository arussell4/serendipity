"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useAuthFetch } from "@/hooks/useAuthFetch";

type CareerMatch = {
  id: string;
  title: string;
  matchScore: number;
  medianSalary: number;
  salaryRange: { min: number; max: number };
  demandTrend: "growing" | "stable" | "declining";
  demandScore: number;
  skillDeltaCount: number;
  topSkillGaps: string[];
  description: string;
  timeToTransition: string;
};

type ChatMessage = { role: "user" | "assistant"; content: string };

const TREND_COLORS = { growing: "#4ade80", stable: "#60a5fa", declining: "#f87171" };
const TREND_ICONS = { growing: "↑", stable: "→", declining: "↓" };

export default function ExplorePage() {
  const [matches, setMatches] = useState<CareerMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<CareerMatch | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hi! I'm your Serendipity career coach. Ask me anything about career transitions, salaries, or the paths that match your profile." },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const authFetch = useAuthFetch();

  useEffect(() => {
    authFetch("/exploration/matches?limit=10")
      .then((r) => r.json())
      .then((d) => { setMatches(d.matches || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [authFetch]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const sendChat = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    const newMessages: ChatMessage[] = [...chatMessages, { role: "user", content: userMsg }];
    setChatMessages(newMessages);
    setChatLoading(true);

    try {
      const r = await authFetch("/exploration/chat", {
        method: "POST",
        body: JSON.stringify({
          message: userMsg,
          history: newMessages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const d = await r.json();
      setChatMessages([...newMessages, { role: "assistant", content: d.message }]);
    } catch {
      setChatMessages([...newMessages, { role: "assistant", content: "Sorry, I couldn't connect right now. Please try again." }]);
    }
    setChatLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface-950)" }}>
      {/* Header */}
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "20px 40px", display: "flex", alignItems: "center", gap: 16, background: "var(--color-surface-900)" }}>
        <Link href="/dashboard" style={{ color: "rgba(232,234,240,0.45)", textDecoration: "none", fontSize: "0.85rem" }}>← Dashboard</Link>
        <span style={{ color: "rgba(255,255,255,0.15)" }}>/</span>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", color: "#f0f2f8", margin: 0 }}>Career Exploration</h1>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "400px 1fr 360px", height: "calc(100vh - 65px)" }}>

        {/* ── Left: Match List ── */}
        <div style={{ borderRight: "1px solid rgba(255,255,255,0.06)", overflowY: "auto", padding: "24px 16px" }}>
          <div style={{ marginBottom: 16, padding: "0 8px" }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", fontSize: "1rem", marginBottom: 4 }}>Your career matches</h2>
            <p style={{ fontSize: "0.78rem", color: "rgba(232,234,240,0.4)", margin: 0 }}>Ranked by profile compatibility</p>
          </div>

          {loading && (
            <div style={{ padding: "40px 8px", textAlign: "center", color: "rgba(232,234,240,0.35)", fontSize: "0.85rem" }}>
              Analysing your profile…
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {matches.map((match) => (
              <button
                key={match.id}
                onClick={() => setSelected(match)}
                style={{
                  padding: "14px 12px",
                  borderRadius: 10,
                  border: `1px solid ${selected?.id === match.id ? "rgba(91,119,248,0.4)" : "rgba(255,255,255,0.05)"}`,
                  background: selected?.id === match.id ? "rgba(91,119,248,0.1)" : "rgba(255,255,255,0.02)",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "all 0.15s",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontWeight: 600, color: "#e8eaf0", fontSize: "0.875rem" }}>{match.title}</span>
                  <span style={{
                    fontSize: "0.78rem", fontWeight: 700, padding: "2px 8px", borderRadius: 6,
                    background: match.matchScore >= 80 ? "rgba(74,222,128,0.12)" : match.matchScore >= 60 ? "rgba(91,119,248,0.12)" : "rgba(251,191,36,0.1)",
                    color: match.matchScore >= 80 ? "#4ade80" : match.matchScore >= 60 ? "var(--color-brand-400)" : "#fbbf24",
                  }}>
                    {match.matchScore}%
                  </span>
                </div>
                <div style={{ display: "flex", gap: 12, fontSize: "0.75rem", color: "rgba(232,234,240,0.4)" }}>
                  <span>${(match.medianSalary / 1000).toFixed(0)}k median</span>
                  <span style={{ color: TREND_COLORS[match.demandTrend] }}>
                    {TREND_ICONS[match.demandTrend]} {match.demandTrend}
                  </span>
                  <span>{match.skillDeltaCount} skills to learn</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ── Center: Detail ── */}
        <div style={{ overflowY: "auto", padding: 40 }}>
          {!selected ? (
            <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12 }}>
              <div style={{ fontSize: "2.5rem" }}>🗺️</div>
              <p style={{ color: "rgba(232,234,240,0.35)", fontSize: "0.9rem" }}>Select a career path to explore</p>
            </div>
          ) : (
            <div>
              {/* Title & score */}
              <div style={{ marginBottom: 32 }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 12 }}>
                  <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", fontWeight: 800, color: "#f0f2f8", margin: 0 }}>
                    {selected.title}
                  </h2>
                  <div style={{ textAlign: "center", flexShrink: 0 }}>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: "2rem", fontWeight: 800, color: selected.matchScore >= 80 ? "#4ade80" : "var(--color-brand-400)" }}>
                      {selected.matchScore}%
                    </div>
                    <div style={{ fontSize: "0.7rem", color: "rgba(232,234,240,0.4)" }}>match</div>
                  </div>
                </div>
                <p style={{ color: "rgba(232,234,240,0.6)", lineHeight: 1.65, margin: 0 }}>{selected.description}</p>
              </div>

              {/* Metrics grid */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 32 }}>
                {[
                  { label: "Median salary", value: `$${(selected.medianSalary / 1000).toFixed(0)}k` },
                  { label: "Salary range", value: `$${(selected.salaryRange.min / 1000).toFixed(0)}k–$${(selected.salaryRange.max / 1000).toFixed(0)}k` },
                  { label: "Demand", value: `${TREND_ICONS[selected.demandTrend]} ${selected.demandTrend}`, color: TREND_COLORS[selected.demandTrend] },
                  { label: "Demand score", value: `${selected.demandScore}/100` },
                  { label: "Skills to learn", value: `${selected.skillDeltaCount}` },
                  { label: "Time to transition", value: selected.timeToTransition },
                ].map((m) => (
                  <div key={m.label} className="glass-card" style={{ padding: 16 }}>
                    <div style={{ fontSize: "0.72rem", color: "rgba(232,234,240,0.4)", marginBottom: 4 }}>{m.label}</div>
                    <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: (m as any).color || "#e8eaf0", fontSize: "1rem" }}>{m.value}</div>
                  </div>
                ))}
              </div>

              {/* Skill gaps */}
              {selected.topSkillGaps.length > 0 && (
                <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
                  <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", marginBottom: 16, fontSize: "0.95rem" }}>
                    Top skill gaps to close
                  </h3>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {selected.topSkillGaps.map((skill) => (
                      <span key={skill} style={{ padding: "6px 12px", background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.2)", borderRadius: 8, fontSize: "0.82rem", color: "#fbbf24" }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* CTAs */}
              <div style={{ display: "flex", gap: 12 }}>
                <Link href={`/dashboard/learning?target=${encodeURIComponent(selected.id)}&title=${encodeURIComponent(selected.title)}`} className="btn-primary">
                  Build learning roadmap →
                </Link>
                <Link href={`/dashboard/explore/${selected.id}`} className="btn-secondary">
                  Full archetype detail
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* ── Right: AI Coach Chat ── */}
        <div style={{ borderLeft: "1px solid rgba(255,255,255,0.06)", display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4ade80", boxShadow: "0 0 6px rgba(74,222,128,0.6)" }} />
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: "0.875rem", color: "#e8eaf0" }}>AI Career Coach</span>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
            {chatMessages.map((msg, i) => (
              <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                <div style={{
                  maxWidth: "85%",
                  padding: "10px 14px",
                  borderRadius: msg.role === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                  background: msg.role === "user" ? "rgba(91,119,248,0.25)" : "rgba(255,255,255,0.05)",
                  border: `1px solid ${msg.role === "user" ? "rgba(91,119,248,0.3)" : "rgba(255,255,255,0.06)"}`,
                  fontSize: "0.85rem",
                  color: "#e8eaf0",
                  lineHeight: 1.5,
                }}>
                  {msg.content}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div style={{ display: "flex", justifyContent: "flex-start" }}>
                <div style={{ padding: "10px 14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "14px 14px 14px 4px", color: "rgba(232,234,240,0.4)", fontSize: "0.85rem" }}>
                  Thinking…
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(255,255,255,0.05)", display: "flex", gap: 8 }}>
            <input
              className="input-field"
              placeholder="Ask about career paths, salaries…"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendChat()}
              style={{ flex: 1, fontSize: "0.85rem", padding: "10px 14px" }}
            />
            <button className="btn-primary" onClick={sendChat} disabled={chatLoading} style={{ padding: "10px 14px", flexShrink: 0 }}>
              ↑
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
