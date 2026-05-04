"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Skill = { name: string; score: number; selfReported: boolean };
type WorkEntry = { company: string; title: string; years: string };

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"work" | "skills" | "goals">("work");

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

  useEffect(() => {
    fetch(`${API}/profiles/me`)
      .then((r) => r.json())
      .then((d) => {
        setProfile(d.profile);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [API]);

  const save = async (patch: Record<string, unknown>) => {
    setSaving(true);
    await fetch(`${API}/profiles/me`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    setSaving(false);
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--color-surface-950)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "rgba(232,234,240,0.4)", fontSize: "0.9rem" }}>Loading profile…</div>
      </div>
    );
  }

  const completeness = profile?.completenessScore ?? 0;
  const workHistory: WorkEntry[] = profile ? JSON.parse(profile.workHistory || "[]") : [];
  const skills: Skill[] = profile ? JSON.parse(profile.skills || "[]") : [];
  const careerGoals = profile ? JSON.parse(profile.careerGoals || "{}") : {};
  const targetRoles: string[] = profile ? JSON.parse(profile.targetRoles || "[]") : [];

  const tabs = [
    { id: "work", label: "Work History" },
    { id: "skills", label: "Skills" },
    { id: "goals", label: "Goals & Targets" },
  ] as const;

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface-950)" }}>
      {/* Header */}
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "20px 40px", display: "flex", alignItems: "center", gap: 16, background: "var(--color-surface-900)" }}>
        <Link href="/dashboard" style={{ color: "rgba(232,234,240,0.45)", textDecoration: "none", fontSize: "0.85rem" }}>
          ← Dashboard
        </Link>
        <span style={{ color: "rgba(255,255,255,0.15)" }}>/</span>
        <span style={{ color: "rgba(232,234,240,0.7)", fontSize: "0.85rem" }}>Career Profile</span>
        {saving && <span style={{ marginLeft: "auto", color: "rgba(232,234,240,0.35)", fontSize: "0.8rem" }}>Saving…</span>}
      </div>

      <div style={{ maxWidth: 800, margin: "0 auto", padding: "40px 24px" }}>
        {/* Completeness Banner */}
        <div className="glass-card" style={{ padding: 24, marginBottom: 32, display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", fontSize: "1rem" }}>
                Profile Completeness
              </span>
              <span style={{ fontWeight: 700, color: "var(--color-brand-400)", fontSize: "1.1rem" }}>
                {completeness}%
              </span>
            </div>
            <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.06)" }}>
              <div style={{ height: "100%", width: `${completeness}%`, background: "var(--gradient-brand)", borderRadius: 3, transition: "width 0.4s" }} />
            </div>
            {completeness < 70 && (
              <p style={{ marginTop: 10, fontSize: "0.8rem", color: "rgba(232,234,240,0.45)" }}>
                A complete profile enables better job matches and AI agent accuracy.
              </p>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 28, background: "rgba(255,255,255,0.03)", padding: 4, borderRadius: 12, width: "fit-content" }}>
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                padding: "8px 20px",
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                fontSize: "0.875rem",
                fontWeight: 500,
                background: activeTab === t.id ? "rgba(91,119,248,0.2)" : "transparent",
                color: activeTab === t.id ? "var(--color-brand-300)" : "rgba(232,234,240,0.5)",
                transition: "all 0.15s",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Work History Tab */}
        {activeTab === "work" && (
          <WorkHistoryEditor
            entries={workHistory}
            onSave={(updated) => save({ workHistory: updated })}
          />
        )}

        {/* Skills Tab */}
        {activeTab === "skills" && (
          <SkillsEditor
            skills={skills}
            onSave={(updated) => save({ skills: updated })}
          />
        )}

        {/* Goals Tab */}
        {activeTab === "goals" && (
          <GoalsEditor
            careerGoals={careerGoals}
            targetRoles={targetRoles}
            onSave={(goals, roles) => save({ careerGoals: goals, targetRoles: roles })}
          />
        )}
      </div>
    </div>
  );
}

// ─── Work History Editor ──────────────────────────────────────────────────────

function WorkHistoryEditor({ entries, onSave }: { entries: WorkEntry[]; onSave: (e: WorkEntry[]) => void }) {
  const [items, setItems] = useState<WorkEntry[]>(entries.length ? entries : [{ company: "", title: "", years: "" }]);

  return (
    <div className="glass-card" style={{ padding: 28 }}>
      <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", marginBottom: 24 }}>Work History</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {items.map((entry, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <input className="input-field" placeholder="Company" value={entry.company} onChange={(e) => { const u = [...items]; u[i] = { ...u[i], company: e.target.value }; setItems(u); }} />
            <input className="input-field" placeholder="Job title" value={entry.title} onChange={(e) => { const u = [...items]; u[i] = { ...u[i], title: e.target.value }; setItems(u); }} />
            <input className="input-field" placeholder="Years (e.g. 2021–2024)" value={entry.years} onChange={(e) => { const u = [...items]; u[i] = { ...u[i], years: e.target.value }; setItems(u); }} style={{ gridColumn: "span 2" }} />
          </div>
        ))}
        <div style={{ display: "flex", gap: 12 }}>
          <button className="btn-secondary" style={{ fontSize: "0.85rem", padding: "8px 16px" }} onClick={() => setItems([...items, { company: "", title: "", years: "" }])}>
            + Add role
          </button>
          <button className="btn-primary" style={{ fontSize: "0.85rem", padding: "8px 20px" }} onClick={() => onSave(items.filter((e) => e.company))}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Skills Editor ────────────────────────────────────────────────────────────

function SkillsEditor({ skills, onSave }: { skills: Skill[]; onSave: (s: Skill[]) => void }) {
  const [items, setItems] = useState<Skill[]>(skills);
  const [input, setInput] = useState("");

  const add = () => {
    if (!input.trim()) return;
    setItems([...items, { name: input.trim(), score: 50, selfReported: true }]);
    setInput("");
  };

  return (
    <div className="glass-card" style={{ padding: 28 }}>
      <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", marginBottom: 20 }}>Skills</h3>
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <input className="input-field" placeholder="Add a skill…" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} style={{ flex: 1 }} />
        <button className="btn-primary" style={{ padding: "12px 20px" }} onClick={add}>Add</button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
        {items.map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ flex: 1, fontSize: "0.9rem", color: "#e8eaf0" }}>{s.name}</span>
            <input type="range" min={0} max={100} value={s.score} onChange={(e) => { const u = [...items]; u[i] = { ...u[i], score: +e.target.value }; setItems(u); }} style={{ width: 120, accentColor: "#5b77f8" }} />
            <span style={{ width: 36, textAlign: "right", fontSize: "0.8rem", color: "var(--color-brand-400)" }}>{s.score}</span>
            <button onClick={() => setItems(items.filter((_, j) => j !== i))} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(232,234,240,0.35)", fontSize: "1rem" }}>×</button>
          </div>
        ))}
        {items.length === 0 && <p style={{ color: "rgba(232,234,240,0.3)", fontSize: "0.85rem" }}>No skills yet.</p>}
      </div>
      <button className="btn-primary" style={{ fontSize: "0.875rem" }} onClick={() => onSave(items)}>Save skills</button>
    </div>
  );
}

// ─── Goals Editor ─────────────────────────────────────────────────────────────

function GoalsEditor({ careerGoals, targetRoles, onSave }: { careerGoals: any; targetRoles: string[]; onSave: (g: any, r: string[]) => void }) {
  const [goals, setGoals] = useState({ summary: careerGoals.summary || "", timeline: careerGoals.timeline || "1-2 years" });
  const [roles, setRoles] = useState<string[]>(targetRoles);
  const [input, setInput] = useState("");

  return (
    <div className="glass-card" style={{ padding: 28 }}>
      <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", marginBottom: 20 }}>Career Goals</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div>
          <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>Career goal</label>
          <textarea className="input-field" rows={3} value={goals.summary} onChange={(e) => setGoals({ ...goals, summary: e.target.value })} placeholder="Describe what you're working toward…" style={{ resize: "vertical" }} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>Timeline</label>
          <select className="input-field" value={goals.timeline} onChange={(e) => setGoals({ ...goals, timeline: e.target.value })}>
            <option value="asap">As soon as possible</option>
            <option value="3-6 months">3–6 months</option>
            <option value="6-12 months">6–12 months</option>
            <option value="1-2 years">1–2 years</option>
            <option value="exploring">Just exploring</option>
          </select>
        </div>
        <div>
          <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>Target roles</label>
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <input className="input-field" placeholder="e.g. Senior Product Manager" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && input.trim()) { setRoles([...roles, input.trim()]); setInput(""); } }} style={{ flex: 1 }} />
            <button className="btn-primary" style={{ padding: "12px 16px" }} onClick={() => { if (input.trim()) { setRoles([...roles, input.trim()]); setInput(""); } }}>Add</button>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {roles.map((r) => (
              <div key={r} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", background: "rgba(139,92,246,0.12)", border: "1px solid rgba(139,92,246,0.25)", borderRadius: 8, fontSize: "0.85rem", color: "#a78bfa" }}>
                {r}
                <button onClick={() => setRoles(roles.filter((x) => x !== r))} style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", padding: 0 }}>×</button>
              </div>
            ))}
          </div>
        </div>
        <button className="btn-primary" style={{ alignSelf: "flex-start" }} onClick={() => onSave(goals, roles)}>Save goals</button>
      </div>
    </div>
  );
}
