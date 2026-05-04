"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STEPS = [
  { id: "intro", title: "Welcome to Serendipity" },
  { id: "work-history", title: "Your work history" },
  { id: "skills", title: "Your skills" },
  { id: "values", title: "What matters to you" },
  { id: "goals", title: "Where you want to go" },
  { id: "preferences", title: "Job preferences" },
];

type WorkEntry = { company: string; title: string; years: string };

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  // Form state
  const [workHistory, setWorkHistory] = useState<WorkEntry[]>([
    { company: "", title: "", years: "" },
  ]);
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [values, setValues] = useState<string[]>([]);
  const [goals, setGoals] = useState({ summary: "", timeline: "1-2 years" });
  const [targetRoles, setTargetRoles] = useState<string[]>([]);
  const [roleInput, setRoleInput] = useState("");
  const [prefs, setPrefs] = useState({
    remoteOnly: false,
    salaryMin: "",
    locations: "",
  });

  const progress = ((step + 1) / STEPS.length) * 100;

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const addRole = () => {
    if (roleInput.trim() && !targetRoles.includes(roleInput.trim())) {
      setTargetRoles([...targetRoles, roleInput.trim()]);
      setRoleInput("");
    }
  };

  const toggleValue = (v: string) =>
    setValues((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]
    );

  const handleFinish = async () => {
    setSaving(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
      await fetch(`${apiUrl}/profiles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workHistory: workHistory.filter((w) => w.company),
          skills: skills.map((name) => ({ name, score: 50, selfReported: true })),
          values,
          careerGoals: goals,
          targetRoles,
          applicationPreferences: {
            remoteOnly: prefs.remoteOnly,
            preferredSalaryMin: prefs.salaryMin ? parseInt(prefs.salaryMin) : null,
            preferredLocations: prefs.locations
              ? prefs.locations.split(",").map((l) => l.trim())
              : [],
          },
        }),
      });
      router.push("/dashboard");
    } catch {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--color-surface-950)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "48px 24px 80px",
      }}
    >
      {/* Logo */}
      <div style={{ marginBottom: 48, display: "flex", alignItems: "center", gap: 8 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: "var(--gradient-brand)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ✦
        </div>
        <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.1rem", color: "#e8eaf0" }}>
          Serendipity
        </span>
      </div>

      {/* Progress bar */}
      <div style={{ width: "100%", maxWidth: 560, marginBottom: 40 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ fontSize: "0.78rem", color: "rgba(232,234,240,0.4)" }}>
            Step {step + 1} of {STEPS.length}
          </span>
          <span style={{ fontSize: "0.78rem", color: "rgba(232,234,240,0.4)" }}>
            {Math.round(progress)}% complete
          </span>
        </div>
        <div style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,0.06)" }}>
          <div
            style={{
              height: "100%",
              width: `${progress}%`,
              background: "var(--gradient-brand)",
              borderRadius: 2,
              transition: "width 0.4s ease",
            }}
          />
        </div>
      </div>

      {/* Card */}
      <div
        className="glass-card"
        style={{ width: "100%", maxWidth: 560, padding: 40, minHeight: 360 }}
      >
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "1.5rem",
            fontWeight: 800,
            color: "#f0f2f8",
            marginBottom: 8,
          }}
        >
          {STEPS[step].title}
        </h2>

        {/* ── Intro ── */}
        {step === 0 && (
          <div>
            <p style={{ color: "rgba(232,234,240,0.6)", lineHeight: 1.7, marginBottom: 24 }}>
              We&apos;ll build your Career Intelligence Profile in about 5 minutes. This profile
              powers everything — job matching, resume tailoring, and your AI career agent.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {["Work history & experience", "Your skills & strengths", "What you value in work", "Where you want to go", "Job preferences & criteria"].map((item) => (
                <div key={item} style={{ display: "flex", gap: 10, alignItems: "center", fontSize: "0.9rem", color: "rgba(232,234,240,0.7)" }}>
                  <span style={{ color: "#4ade80" }}>✓</span> {item}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Work History ── */}
        {step === 1 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <p style={{ color: "rgba(232,234,240,0.5)", fontSize: "0.875rem", margin: "0 0 8px" }}>
              Add your most recent positions. We&apos;ll use these to build your profile.
            </p>
            {workHistory.map((entry, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <input
                  className="input-field"
                  placeholder="Company name"
                  value={entry.company}
                  onChange={(e) => {
                    const updated = [...workHistory];
                    updated[i] = { ...updated[i], company: e.target.value };
                    setWorkHistory(updated);
                  }}
                />
                <input
                  className="input-field"
                  placeholder="Job title"
                  value={entry.title}
                  onChange={(e) => {
                    const updated = [...workHistory];
                    updated[i] = { ...updated[i], title: e.target.value };
                    setWorkHistory(updated);
                  }}
                />
                <input
                  className="input-field"
                  placeholder="Years (e.g. 2021–2024)"
                  value={entry.years}
                  onChange={(e) => {
                    const updated = [...workHistory];
                    updated[i] = { ...updated[i], years: e.target.value };
                    setWorkHistory(updated);
                  }}
                />
                {i < workHistory.length - 1 && (
                  <div className="glow-line" />
                )}
              </div>
            ))}
            <button
              className="btn-secondary"
              style={{ alignSelf: "flex-start", fontSize: "0.85rem", padding: "8px 16px" }}
              onClick={() => setWorkHistory([...workHistory, { company: "", title: "", years: "" }])}
            >
              + Add another role
            </button>
          </div>
        )}

        {/* ── Skills ── */}
        {step === 2 && (
          <div>
            <p style={{ color: "rgba(232,234,240,0.5)", fontSize: "0.875rem", marginBottom: 16 }}>
              Add your professional skills — technical, functional, or soft skills.
            </p>
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              <input
                className="input-field"
                placeholder="e.g. Python, Product Strategy, SQL…"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addSkill()}
                style={{ flex: 1 }}
              />
              <button className="btn-primary" style={{ padding: "12px 20px" }} onClick={addSkill}>
                Add
              </button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {skills.map((s) => (
                <div
                  key={s}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "6px 12px",
                    background: "rgba(91,119,248,0.12)",
                    border: "1px solid rgba(91,119,248,0.25)",
                    borderRadius: 8,
                    fontSize: "0.85rem",
                    color: "var(--color-brand-300)",
                  }}
                >
                  {s}
                  <button
                    onClick={() => setSkills(skills.filter((x) => x !== s))}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", padding: 0, lineHeight: 1 }}
                  >
                    ×
                  </button>
                </div>
              ))}
              {skills.length === 0 && (
                <p style={{ color: "rgba(232,234,240,0.3)", fontSize: "0.85rem" }}>No skills added yet.</p>
              )}
            </div>
          </div>
        )}

        {/* ── Values ── */}
        {step === 3 && (
          <div>
            <p style={{ color: "rgba(232,234,240,0.5)", fontSize: "0.875rem", marginBottom: 20 }}>
              Select the things that matter most to you in your work. Choose as many as apply.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {VALUE_OPTIONS.map((v) => {
                const selected = values.includes(v);
                return (
                  <button
                    key={v}
                    onClick={() => toggleValue(v)}
                    style={{
                      padding: "10px 16px",
                      borderRadius: 10,
                      border: `1px solid ${selected ? "rgba(91,119,248,0.5)" : "rgba(255,255,255,0.08)"}`,
                      background: selected ? "rgba(91,119,248,0.15)" : "rgba(255,255,255,0.03)",
                      color: selected ? "var(--color-brand-300)" : "rgba(232,234,240,0.65)",
                      cursor: "pointer",
                      fontSize: "0.875rem",
                      fontWeight: selected ? 600 : 400,
                      transition: "all 0.15s",
                    }}
                  >
                    {v}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Goals ── */}
        {step === 4 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>
                Describe your career goal in a sentence
              </label>
              <textarea
                className="input-field"
                rows={3}
                placeholder="e.g. I want to transition from backend engineering to product management at a growth-stage startup."
                value={goals.summary}
                onChange={(e) => setGoals({ ...goals, summary: e.target.value })}
                style={{ resize: "vertical" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>
                Target roles (press Enter to add)
              </label>
              <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <input
                  className="input-field"
                  placeholder="e.g. Product Manager, Senior Engineer…"
                  value={roleInput}
                  onChange={(e) => setRoleInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addRole()}
                  style={{ flex: 1 }}
                />
                <button className="btn-primary" style={{ padding: "12px 20px" }} onClick={addRole}>
                  Add
                </button>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {targetRoles.map((r) => (
                  <div
                    key={r}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 12px",
                      background: "rgba(139,92,246,0.12)",
                      border: "1px solid rgba(139,92,246,0.25)",
                      borderRadius: 8,
                      fontSize: "0.85rem",
                      color: "#a78bfa",
                    }}
                  >
                    {r}
                    <button
                      onClick={() => setTargetRoles(targetRoles.filter((x) => x !== r))}
                      style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", padding: 0 }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>
                Timeline
              </label>
              <select
                className="input-field"
                value={goals.timeline}
                onChange={(e) => setGoals({ ...goals, timeline: e.target.value })}
              >
                <option value="asap">As soon as possible</option>
                <option value="3-6 months">3–6 months</option>
                <option value="6-12 months">6–12 months</option>
                <option value="1-2 years">1–2 years</option>
                <option value="exploring">Just exploring</option>
              </select>
            </div>
          </div>
        )}

        {/* ── Preferences ── */}
        {step === 5 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>
                Preferred locations (comma-separated)
              </label>
              <input
                className="input-field"
                placeholder="e.g. San Francisco, New York, Remote"
                value={prefs.locations}
                onChange={(e) => setPrefs({ ...prefs, locations: e.target.value })}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>
                Minimum salary (USD/year)
              </label>
              <input
                className="input-field"
                type="number"
                placeholder="e.g. 120000"
                value={prefs.salaryMin}
                onChange={(e) => setPrefs({ ...prefs, salaryMin: e.target.value })}
              />
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={prefs.remoteOnly}
                onChange={(e) => setPrefs({ ...prefs, remoteOnly: e.target.checked })}
                style={{ width: 18, height: 18, accentColor: "#5b77f8" }}
              />
              <span style={{ fontSize: "0.9rem", color: "rgba(232,234,240,0.7)" }}>
                Remote only (filter out in-office roles)
              </span>
            </label>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          width: "100%",
          maxWidth: 560,
          marginTop: 24,
          gap: 12,
        }}
      >
        <button
          className="btn-secondary"
          onClick={() => setStep(Math.max(0, step - 1))}
          style={{ visibility: step === 0 ? "hidden" : "visible" }}
        >
          ← Back
        </button>

        {step < STEPS.length - 1 ? (
          <button className="btn-primary" onClick={() => setStep(step + 1)}>
            Continue →
          </button>
        ) : (
          <button className="btn-primary" onClick={handleFinish} disabled={saving}>
            {saving ? "Saving…" : "Build my profile →"}
          </button>
        )}
      </div>

      <p style={{ marginTop: 24, color: "rgba(232,234,240,0.25)", fontSize: "0.78rem" }}>
        Your progress is saved automatically.
      </p>
    </div>
  );
}

const VALUE_OPTIONS = [
  "High impact work",
  "Work-life balance",
  "Competitive pay",
  "Mission-driven",
  "Fast growth",
  "Remote flexibility",
  "Strong team culture",
  "Creative freedom",
  "Mentorship",
  "Job security",
  "Equity / ownership",
  "Learning opportunities",
  "Diverse team",
  "Social good",
];
