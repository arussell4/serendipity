"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useAuthFetch } from "@/hooks/useAuthFetch";

export default function ResumePage() {
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState<any>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [analysing, setAnalysing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const authFetch = useAuthFetch();

  const handleUpload = async (file: File) => {
    setUploading(true);
    const form = new FormData();
    form.append("resume", file);
    try {
      const r = await authFetch(`/resumes/upload`, { method: "POST", body: form });
      const d = await r.json();
      setUploaded(d);
    } catch {}
    setUploading(false);
  };

  const handleAnalyse = async () => {
    if (!uploaded?.resume?.id) return;
    setAnalysing(true);
    try {
      const r = await authFetch(`/resumes/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId: uploaded.resume.id }),
      });
      const d = await r.json();
      setAnalysis(d.analysis);
    } catch {}
    setAnalysing(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface-950)" }}>
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "20px 40px", display: "flex", alignItems: "center", gap: 16, background: "var(--color-surface-900)" }}>
        <Link href="/dashboard" style={{ color: "rgba(232,234,240,0.45)", textDecoration: "none", fontSize: "0.85rem" }}>← Dashboard</Link>
        <span style={{ color: "rgba(255,255,255,0.15)" }}>/</span>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", color: "#f0f2f8", margin: 0 }}>Resume Intelligence</h1>
      </div>

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "48px 24px" }}>
        {/* Upload Zone */}
        {!uploaded && (
          <div
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleUpload(f); }}
            style={{
              border: "2px dashed rgba(91,119,248,0.3)",
              borderRadius: 16,
              padding: "64px 40px",
              textAlign: "center",
              cursor: "pointer",
              background: "rgba(91,119,248,0.04)",
              transition: "all 0.2s",
              marginBottom: 40,
            }}
          >
            <div style={{ fontSize: "2.5rem", marginBottom: 16 }}>📄</div>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", marginBottom: 8 }}>
              {uploading ? "Parsing your resume…" : "Upload your resume"}
            </h2>
            <p style={{ color: "rgba(232,234,240,0.45)", margin: "0 0 20px", fontSize: "0.875rem" }}>
              PDF or DOCX · Up to 10MB
            </p>
            {!uploading && <button className="btn-primary" style={{ pointerEvents: "none" }}>Choose file</button>}
          </div>
        )}
        <input ref={fileRef} type="file" accept=".pdf,.docx" style={{ display: "none" }} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }} />

        {/* Uploaded */}
        {uploaded && (
          <div className="glass-card" style={{ padding: 28, marginBottom: 32 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <span style={{ fontSize: "1.5rem" }}>✅</span>
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8" }}>Resume uploaded & parsed</div>
                <div style={{ fontSize: "0.8rem", color: "rgba(232,234,240,0.45)" }}>
                  {uploaded.parsedContent?.workHistory?.length ?? 0} roles · {uploaded.parsedContent?.skills?.length ?? 0} skills detected
                </div>
              </div>
              <button onClick={() => { setUploaded(null); setAnalysis(null); }} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "rgba(232,234,240,0.35)", fontSize: "0.8rem" }}>
                Replace
              </button>
            </div>

            {!analysis && (
              <button className="btn-primary" onClick={handleAnalyse} disabled={analysing}>
                {analysing ? "Analysing…" : "🔍 Analyse for weaknesses"}
              </button>
            )}
          </div>
        )}

        {/* Analysis results */}
        {analysis && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Score cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
              {[
                { label: "Overall Score", value: analysis.overallScore, suffix: "/100" },
                { label: "ATS Compatibility", value: analysis.atsCompatibility, suffix: "/100" },
                { label: "Achievement Score", value: analysis.achievementScore, suffix: "/100" },
              ].map((s) => (
                <div key={s.label} className="metric-card" style={{ textAlign: "center" }}>
                  <div className="metric-value" style={{ fontSize: "2.2rem", marginBottom: 4 }}>{s.value}</div>
                  <div style={{ fontSize: "0.72rem", color: "rgba(232,234,240,0.4)" }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Top issues */}
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", marginBottom: 16, fontSize: "0.95rem" }}>
                ⚠️ Top issues to fix
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {(analysis.topIssues || []).map((issue: string, i: number) => (
                  <div key={i} style={{ display: "flex", gap: 10, fontSize: "0.875rem", color: "rgba(232,234,240,0.7)" }}>
                    <span style={{ color: "#f87171", flexShrink: 0 }}>{i + 1}.</span> {issue}
                  </div>
                ))}
              </div>
            </div>

            {/* Keyword gaps */}
            {analysis.keywordGaps?.length > 0 && (
              <div className="glass-card" style={{ padding: 24 }}>
                <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", marginBottom: 16, fontSize: "0.95rem" }}>
                  🔑 Missing ATS keywords
                </h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {analysis.keywordGaps.map((kw: string) => (
                    <span key={kw} style={{ padding: "4px 10px", background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.2)", borderRadius: 6, fontSize: "0.8rem", color: "#fbbf24" }}>
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: "flex", gap: 12 }}>
              <Link href="/dashboard/pipeline" className="btn-primary">
                Start applying with tailored resumes →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
