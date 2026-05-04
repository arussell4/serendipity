"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuthFetch } from "@/hooks/useAuthFetch";

type Stage = "setup" | "questions" | "answer" | "results";

export default function InterviewPrepPage() {
  const [stage, setStage] = useState<Stage>("setup");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<any>(null);
  const [sessionSummary, setSessionSummary] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const authFetch = useAuthFetch();

  const startSession = async () => {
    if (!company || !role) return;
    setLoading(true);
    try {
      const [qRes, sRes] = await Promise.all([
        authFetch(`/interview-prep/questions`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ company, role, jobDescription: jobDesc }),
        }).then((r) => r.json()),
        authFetch(`/interview-prep/sessions`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ company, role }),
        }).then((r) => r.json()),
      ]);
      setQuestions(qRes.questions?.slice(0, 10) || []);
      setSessionId(sRes.session?.id || null);
      setStage("answer");
    } catch {}
    setLoading(false);
  };

  const submitAnswer = async () => {
    if (!answer.trim() || !sessionId || !questions[currentQ]) return;
    setLoading(true);
    try {
      const r = await authFetch(`/interview-prep/sessions/${sessionId}/answer`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText: questions[currentQ].question,
          questionType: questions[currentQ].type || "behavioral",
          answerText: answer,
        }),
      });
      const d = await r.json();
      setFeedback(d.feedback);
    } catch {}
    setLoading(false);
  };

  const next = () => {
    setFeedback(null);
    setAnswer("");
    if (currentQ >= questions.length - 1) {
      completeSession();
    } else {
      setCurrentQ(currentQ + 1);
    }
  };

  const completeSession = async () => {
    if (!sessionId) return;
    setLoading(true);
    try {
      const r = await authFetch(`/interview-prep/sessions/${sessionId}/complete`, { method: "POST" });
      const d = await r.json();
      setSessionSummary(d.summary);
      setStage("results");
    } catch {}
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface-950)" }}>
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "20px 40px", display: "flex", alignItems: "center", gap: 16, background: "var(--color-surface-900)" }}>
        <Link href="/dashboard" style={{ color: "rgba(232,234,240,0.45)", textDecoration: "none", fontSize: "0.85rem" }}>← Dashboard</Link>
        <span style={{ color: "rgba(255,255,255,0.15)" }}>/</span>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", color: "#f0f2f8", margin: 0 }}>Interview Preparation</h1>
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px" }}>

        {/* ── Setup ── */}
        {stage === "setup" && (
          <div>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", fontWeight: 800, color: "#f0f2f8", marginBottom: 8 }}>
              Prepare for your interview
            </h2>
            <p style={{ color: "rgba(232,234,240,0.5)", marginBottom: 40 }}>
              Provide details about the role and we&apos;ll generate targeted questions with AI feedback.
            </p>
            <div className="glass-card" style={{ padding: 32, display: "flex", flexDirection: "column", gap: 20 }}>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>Company *</label>
                <input className="input-field" placeholder="e.g. Stripe" value={company} onChange={(e) => setCompany(e.target.value)} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>Role *</label>
                <input className="input-field" placeholder="e.g. Senior Software Engineer" value={role} onChange={(e) => setRole(e.target.value)} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>Job description (optional but recommended)</label>
                <textarea className="input-field" rows={4} placeholder="Paste the job description here…" value={jobDesc} onChange={(e) => setJobDesc(e.target.value)} style={{ resize: "vertical" }} />
              </div>
              <button className="btn-primary" onClick={startSession} disabled={loading || !company || !role}>
                {loading ? "Generating questions…" : "Start mock interview →"}
              </button>
            </div>
          </div>
        )}

        {/* ── Answer ── */}
        {stage === "answer" && questions[currentQ] && (
          <div>
            {/* Progress */}
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24, fontSize: "0.8rem", color: "rgba(232,234,240,0.4)" }}>
              <span>Question {currentQ + 1} of {questions.length}</span>
              <span style={{ padding: "3px 10px", background: "rgba(91,119,248,0.12)", borderRadius: 6, color: "var(--color-brand-400)", fontSize: "0.75rem", fontWeight: 600 }}>
                {questions[currentQ].type}
              </span>
            </div>
            <div style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,0.06)", marginBottom: 32 }}>
              <div style={{ height: "100%", width: `${((currentQ + 1) / questions.length) * 100}%`, background: "var(--gradient-brand)", borderRadius: 2 }} />
            </div>

            <div className="glass-card" style={{ padding: 32, marginBottom: 24 }}>
              <p style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 700, color: "#f0f2f8", lineHeight: 1.4, marginBottom: 8 }}>
                {questions[currentQ].question}
              </p>
              {questions[currentQ].tip && (
                <p style={{ fontSize: "0.82rem", color: "rgba(91,119,248,0.7)", margin: 0, padding: "8px 12px", background: "rgba(91,119,248,0.06)", borderRadius: 6, borderLeft: "2px solid rgba(91,119,248,0.4)" }}>
                  💡 {questions[currentQ].tip}
                </p>
              )}
            </div>

            {!feedback ? (
              <div>
                <textarea
                  className="input-field"
                  rows={6}
                  placeholder="Type your answer here (aim for 2–3 minutes worth of speech)…"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  style={{ resize: "vertical", marginBottom: 16 }}
                />
                <button className="btn-primary" onClick={submitAnswer} disabled={loading || !answer.trim()}>
                  {loading ? "Evaluating…" : "Submit for feedback →"}
                </button>
              </div>
            ) : (
              <div className="glass-card" style={{ padding: 28 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", margin: 0 }}>AI Feedback</h3>
                  <div style={{
                    fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.5rem",
                    color: feedback.score >= 70 ? "#4ade80" : feedback.score >= 50 ? "#fbbf24" : "#f87171",
                  }}>
                    {feedback.score}/100
                  </div>
                </div>

                {/* STAR compliance */}
                {feedback.starCompliance && (
                  <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
                    {Object.entries(feedback.starCompliance).map(([k, v]) => (
                      <span key={k} style={{
                        padding: "4px 10px", borderRadius: 6, fontSize: "0.75rem", fontWeight: 600,
                        background: v ? "rgba(74,222,128,0.1)" : "rgba(248,113,113,0.1)",
                        color: v ? "#4ade80" : "#f87171",
                        border: `1px solid ${v ? "rgba(74,222,128,0.2)" : "rgba(248,113,113,0.2)"}`,
                      }}>
                        {k.replace("has", "").replace(/([A-Z])/g, " $1").trim()}: {v ? "✓" : "✗"}
                      </span>
                    ))}
                  </div>
                )}

                <p style={{ color: "rgba(232,234,240,0.65)", fontSize: "0.875rem", lineHeight: 1.65, marginBottom: 20 }}>
                  {feedback.overallFeedback}
                </p>

                {feedback.improvements?.length > 0 && (
                  <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "rgba(232,234,240,0.45)", marginBottom: 8 }}>TO IMPROVE</div>
                    {feedback.improvements.map((imp: string, i: number) => (
                      <div key={i} style={{ display: "flex", gap: 8, fontSize: "0.85rem", color: "rgba(232,234,240,0.65)", marginBottom: 4 }}>
                        <span style={{ color: "#fbbf24" }}>→</span> {imp}
                      </div>
                    ))}
                  </div>
                )}

                <button className="btn-primary" onClick={next}>
                  {currentQ >= questions.length - 1 ? "Complete session →" : "Next question →"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── Results ── */}
        {stage === "results" && sessionSummary && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <div style={{ fontSize: "2.5rem", marginBottom: 16 }}>🎯</div>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "2rem", fontWeight: 800, color: "#f0f2f8", marginBottom: 8 }}>
                Session Complete
              </h2>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "3rem", fontWeight: 900, background: "var(--gradient-brand)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                {sessionSummary.overallScore}/100
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 32 }}>
              <div className="glass-card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: "0.85rem", fontWeight: 700, color: "#4ade80", marginBottom: 12 }}>💪 Strengths</h3>
                {sessionSummary.strengths?.map((s: string, i: number) => (
                  <div key={i} style={{ fontSize: "0.85rem", color: "rgba(232,234,240,0.65)", marginBottom: 6 }}>• {s}</div>
                ))}
              </div>
              <div className="glass-card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: "0.85rem", fontWeight: 700, color: "#fbbf24", marginBottom: 12 }}>🎯 Priorities</h3>
                {sessionSummary.improvementPriorities?.map((s: string, i: number) => (
                  <div key={i} style={{ fontSize: "0.85rem", color: "rgba(232,234,240,0.65)", marginBottom: 6 }}>• {s}</div>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button className="btn-primary" onClick={() => { setStage("setup"); setCurrentQ(0); setFeedback(null); setSessionSummary(null); }}>
                Practice again
              </button>
              <Link href="/dashboard" className="btn-secondary">Back to dashboard</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
