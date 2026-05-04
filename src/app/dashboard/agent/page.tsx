"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthFetch } from "@/hooks/useAuthFetch";

const PLAN_LABELS = {
  explorer: { label: "Explorer", color: "#6b7280" },
  pro: { label: "Pro", color: "#5b77f8" },
  max: { label: "Max", color: "#8b5cf6" },
  enterprise: { label: "Enterprise", color: "#fbbf24" },
};

export default function AgentSettingsPage() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const authFetch = useAuthFetch();

  useEffect(() => {
    authFetch(`/agent/settings`)
      .then((r) => r.json())
      .then((d) => { setSettings(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [authFetch]);

  const save = async () => {
    setSaving(true);
    await authFetch(`/agent/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        agentMode: settings.agentMode,
        matchThreshold: settings.matchThreshold,
        maxApplicationsPerCycle: settings.applicationPreferences?.maxApplicationsPerCycle,
        remoteOnly: settings.applicationPreferences?.remoteOnly,
        preferredSalaryMin: settings.applicationPreferences?.preferredSalaryMin,
        excludedCompanies: settings.applicationPreferences?.excludedCompanies,
        attributionEnabled: settings.applicationPreferences?.attributionEnabled,
      }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const update = (path: string, value: unknown) => {
    if (path.startsWith("prefs.")) {
      const key = path.replace("prefs.", "");
      setSettings({ ...settings, applicationPreferences: { ...settings.applicationPreferences, [key]: value } });
    } else {
      setSettings({ ...settings, [path]: value });
    }
  };

  if (loading) return <div style={{ minHeight: "100vh", background: "var(--color-surface-950)", display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ color: "rgba(232,234,240,0.4)" }}>Loading…</div></div>;

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface-950)" }}>
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "20px 40px", display: "flex", alignItems: "center", gap: 16, background: "var(--color-surface-900)" }}>
        <Link href="/dashboard" style={{ color: "rgba(232,234,240,0.45)", textDecoration: "none", fontSize: "0.85rem" }}>← Dashboard</Link>
        <span style={{ color: "rgba(255,255,255,0.15)" }}>/</span>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", color: "#f0f2f8", margin: 0 }}>Agent Settings</h1>
        {saved && <span style={{ marginLeft: "auto", color: "#4ade80", fontSize: "0.8rem" }}>✓ Saved</span>}
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "48px 24px", display: "flex", flexDirection: "column", gap: 24 }}>

        {/* Mode */}
        <div className="glass-card" style={{ padding: 28 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", marginBottom: 8, fontSize: "1.05rem" }}>
            Agent Mode
          </h2>
          <p style={{ color: "rgba(232,234,240,0.5)", fontSize: "0.875rem", marginBottom: 20 }}>
            In Review mode, the agent surfaces matching jobs for you to approve. In Autonomous mode, it applies automatically.
          </p>
          <div style={{ display: "flex", gap: 12 }}>
            {["review", "autonomous"].map((mode) => (
              <button
                key={mode}
                onClick={() => update("agentMode", mode)}
                style={{
                  flex: 1, padding: "14px 20px", borderRadius: 10, cursor: "pointer",
                  border: `2px solid ${settings?.agentMode === mode ? "rgba(91,119,248,0.6)" : "rgba(255,255,255,0.08)"}`,
                  background: settings?.agentMode === mode ? "rgba(91,119,248,0.15)" : "rgba(255,255,255,0.02)",
                  color: settings?.agentMode === mode ? "var(--color-brand-300)" : "rgba(232,234,240,0.55)",
                  fontWeight: settings?.agentMode === mode ? 700 : 400,
                  transition: "all 0.15s",
                }}
              >
                {mode === "review" ? "🔍 Review mode" : "🤖 Autonomous mode"}
              </button>
            ))}
          </div>
          {settings?.agentMode === "autonomous" && (
            <div style={{ marginTop: 12, padding: "10px 14px", background: "rgba(251,191,36,0.06)", border: "1px solid rgba(251,191,36,0.15)", borderRadius: 8, fontSize: "0.8rem", color: "#fbbf24" }}>
              ⚠️ Autonomous mode requires a Pro or Max subscription.
            </div>
          )}
        </div>

        {/* Match threshold */}
        <div className="glass-card" style={{ padding: 28 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", fontSize: "1.05rem", margin: 0 }}>
              Match Threshold
            </h2>
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "var(--color-brand-400)", fontSize: "1.1rem" }}>
              {settings?.matchThreshold ?? 60}%
            </span>
          </div>
          <p style={{ color: "rgba(232,234,240,0.5)", fontSize: "0.875rem", marginBottom: 20 }}>
            Only jobs scoring at or above this match percentage will be surfaced or applied to.
          </p>
          <input
            type="range" min={30} max={95} step={5}
            value={settings?.matchThreshold ?? 60}
            onChange={(e) => update("matchThreshold", parseInt(e.target.value))}
            style={{ width: "100%", accentColor: "#5b77f8", height: 6 }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "rgba(232,234,240,0.3)", marginTop: 4 }}>
            <span>30% (more jobs)</span>
            <span>95% (perfect matches)</span>
          </div>
        </div>

        {/* Preferences */}
        <div className="glass-card" style={{ padding: 28 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", marginBottom: 20, fontSize: "1.05rem" }}>
            Job Preferences
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>Minimum salary (USD/year)</label>
              <input className="input-field" type="number" placeholder="e.g. 120000"
                value={settings?.applicationPreferences?.preferredSalaryMin || ""}
                onChange={(e) => update("prefs.preferredSalaryMin", e.target.value ? parseInt(e.target.value) : null)} />
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
              <input type="checkbox" checked={settings?.applicationPreferences?.remoteOnly ?? false}
                onChange={(e) => update("prefs.remoteOnly", e.target.checked)}
                style={{ width: 18, height: 18, accentColor: "#5b77f8" }} />
              <span style={{ fontSize: "0.9rem", color: "rgba(232,234,240,0.7)" }}>Remote only</span>
            </label>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>
                Max applications per cycle
              </label>
              <input className="input-field" type="number" min={1} max={20} placeholder="e.g. 10"
                value={settings?.applicationPreferences?.maxApplicationsPerCycle || ""}
                onChange={(e) => update("prefs.maxApplicationsPerCycle", e.target.value ? parseInt(e.target.value) : null)} />
            </div>
          </div>
        </div>

        {/* Attribution */}
        <div className="glass-card" style={{ padding: 28 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 20 }}>
            <div>
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", marginBottom: 4, fontSize: "1.05rem" }}>
                Serendipity Attribution
              </h2>
              <p style={{ color: "rgba(232,234,240,0.5)", fontSize: "0.85rem", margin: 0 }}>
                Include a subtle footer in cover letters crediting Serendipity. Helps hiring managers discover Serendipity and supports the platform.
              </p>
            </div>
            <input type="checkbox" checked={settings?.applicationPreferences?.attributionEnabled ?? true}
              onChange={(e) => update("prefs.attributionEnabled", e.target.checked)}
              style={{ width: 20, height: 20, accentColor: "#5b77f8", flexShrink: 0, marginTop: 2 }} />
          </div>
        </div>

        <button className="btn-primary" onClick={save} disabled={saving} style={{ alignSelf: "flex-end", padding: "12px 32px" }}>
          {saving ? "Saving…" : "Save settings"}
        </button>
      </div>
    </div>
  );
}
