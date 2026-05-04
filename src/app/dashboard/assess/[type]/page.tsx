"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useAuthFetch } from "@/hooks/useAuthFetch";

const LIKERT = [
  { label: "Strongly\ndisagree", value: 1 },
  { label: "Disagree", value: 2 },
  { label: "Neutral", value: 3 },
  { label: "Agree", value: 4 },
  { label: "Strongly\nagree", value: 5 },
];

type Question = {
  id: string;
  text: string;
  type: "likert" | "multiple_choice";
  options?: { label: string; value: number }[];
};

export default function AssessmentPage() {
  const params = useParams();
  const router = useRouter();
  const type = params.type as string; // "personality" | "cognitive"

  const [questions, setQuestions] = useState<Question[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  const authFetch = useAuthFetch();

  useEffect(() => {
    // Load questions and start a session
    Promise.all([
      authFetch(`/assessments/questions/${type}`).then((r) => r.json()),
      authFetch(`/assessments/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      }).then((r) => r.json()),
    ])
      .then(([qData, sData]) => {
        setQuestions(qData.questions || []);
        setSessionId(sData.session?.id || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [type, API]);

  const currentQ = questions[currentIndex];
  const progress = questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0;
  const isLast = currentIndex === questions.length - 1;

  const handleAnswer = async (value: number) => {
    setSelected(value);

    // Save answer
    if (sessionId && currentQ) {
      await authFetch(`/assessments/sessions/${sessionId}/answer`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: currentQ.id, answer: value }),
      });
      setResponses({ ...responses, [currentQ.id]: value });
    }

    // Auto-advance after short delay
    setTimeout(async () => {
      setSelected(null);
      if (isLast) {
        await complete();
      } else {
        setCurrentIndex(currentIndex + 1);
      }
    }, 400);
  };

  const complete = async () => {
    if (!sessionId) return;
    setCompleting(true);
    await authFetch(`/assessments/sessions/${sessionId}/complete`, { method: "POST" });
    router.push(`/dashboard/assess/results?session=${sessionId}`);
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--color-surface-950)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "rgba(232,234,240,0.4)" }}>Loading assessment…</div>
      </div>
    );
  }

  if (completing) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--color-surface-950)", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
        <div style={{ fontSize: "2rem" }}>🧠</div>
        <p style={{ color: "rgba(232,234,240,0.6)" }}>Analysing your results…</p>
      </div>
    );
  }

  const typeLabel = type === "personality" ? "Personality Assessment" : "Cognitive Strengths Assessment";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--color-surface-950)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "40px 24px 80px",
      }}
    >
      {/* Progress */}
      <div style={{ width: "100%", maxWidth: 640, marginBottom: 48 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, alignItems: "center" }}>
          <Link href="/dashboard" style={{ color: "rgba(232,234,240,0.35)", textDecoration: "none", fontSize: "0.8rem" }}>← Exit</Link>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: "0.9rem", color: "rgba(232,234,240,0.7)" }}>
            {typeLabel}
          </span>
          <span style={{ color: "rgba(232,234,240,0.4)", fontSize: "0.8rem" }}>
            {currentIndex + 1} / {questions.length}
          </span>
        </div>
        <div style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,0.06)" }}>
          <div style={{ height: "100%", width: `${progress}%`, background: "var(--gradient-brand)", borderRadius: 2, transition: "width 0.3s ease" }} />
        </div>
      </div>

      {/* Question card */}
      {currentQ && (
        <div
          className="glass-card animate-fade-up"
          style={{ width: "100%", maxWidth: 640, padding: "48px 40px" }}
          key={currentQ.id}
        >
          <p
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.3rem",
              fontWeight: 700,
              color: "#f0f2f8",
              lineHeight: 1.4,
              marginBottom: 40,
              textAlign: "center",
            }}
          >
            {currentQ.text}
          </p>

          {/* Likert scale */}
          {currentQ.type === "likert" && (
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              {LIKERT.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => handleAnswer(opt.value)}
                  style={{
                    flex: 1,
                    maxWidth: 96,
                    padding: "16px 8px",
                    borderRadius: 12,
                    border: `2px solid ${selected === opt.value ? "rgba(91,119,248,0.8)" : "rgba(255,255,255,0.08)"}`,
                    background: selected === opt.value ? "rgba(91,119,248,0.2)" : "rgba(255,255,255,0.02)",
                    cursor: "pointer",
                    color: selected === opt.value ? "var(--color-brand-300)" : "rgba(232,234,240,0.55)",
                    fontSize: "0.72rem",
                    textAlign: "center",
                    lineHeight: 1.3,
                    transition: "all 0.15s",
                    fontWeight: selected === opt.value ? 600 : 400,
                  }}
                >
                  <div style={{ fontSize: "1.2rem", marginBottom: 8 }}>
                    {["😤", "🙁", "😐", "🙂", "😊"][opt.value - 1]}
                  </div>
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {/* Multiple choice */}
          {currentQ.type === "multiple_choice" && currentQ.options && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {currentQ.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(opt.value)}
                  style={{
                    padding: "14px 20px",
                    borderRadius: 10,
                    border: `1px solid ${selected === opt.value ? "rgba(91,119,248,0.6)" : "rgba(255,255,255,0.08)"}`,
                    background: selected === opt.value ? "rgba(91,119,248,0.15)" : "rgba(255,255,255,0.02)",
                    cursor: "pointer",
                    color: selected === opt.value ? "var(--color-brand-300)" : "rgba(232,234,240,0.75)",
                    fontSize: "0.9rem",
                    textAlign: "left",
                    transition: "all 0.15s",
                  }}
                >
                  {String.fromCharCode(65 + i)}. {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
