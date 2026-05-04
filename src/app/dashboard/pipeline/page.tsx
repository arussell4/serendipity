"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuthFetch } from "@/hooks/useAuthFetch";

const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
  pending_review: { label: "Pending Review", color: "#fbbf24", bg: "rgba(251,191,36,0.1)" },
  approved: { label: "Approved", color: "#60a5fa", bg: "rgba(96,165,250,0.1)" },
  applied: { label: "Applied", color: "#818cf8", bg: "rgba(129,140,248,0.1)" },
  in_progress: { label: "In Progress", color: "#a78bfa", bg: "rgba(167,139,250,0.12)" },
  interview: { label: "Interview", color: "#34d399", bg: "rgba(52,211,153,0.1)" },
  offer: { label: "Offer 🎉", color: "#4ade80", bg: "rgba(74,222,128,0.12)" },
  rejected: { label: "Rejected", color: "#f87171", bg: "rgba(248,113,113,0.1)" },
  skipped: { label: "Skipped", color: "#6b7280", bg: "rgba(107,114,128,0.08)" },
};

const COLUMN_ORDER = ["pending_review", "approved", "applied", "interview", "offer", "rejected"];

export default function PipelinePage() {
  const [pipeline, setPipeline] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [actionId, setActionId] = useState<string | null>(null);

  const authFetch = useAuthFetch();

  const load = useCallback(async () => {
    try {
      const r = await authFetch("/pipeline");
      if (!r.ok) throw new Error(`${r.status}`);
      const d = await r.json();
      setPipeline(d.pipeline || {});
      setTotal(d.total || 0);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => { load(); }, [load]);

  const approve = async (jobId: string, appId: string) => {
    setActionId(appId);
    await authFetch(`/pipeline/${jobId}/approve`, { method: "POST" });
    setActionId(null);
    load();
  };

  const skip = async (jobId: string, appId: string) => {
    setActionId(appId);
    await authFetch(`/pipeline/${jobId}/skip`, { method: "POST" });
    setActionId(null);
    load();
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface-950)" }}>
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "20px 40px", display: "flex", alignItems: "center", gap: 16, background: "var(--color-surface-900)" }}>
        <Link href="/dashboard" style={{ color: "rgba(232,234,240,0.45)", textDecoration: "none", fontSize: "0.85rem" }}>← Dashboard</Link>
        <span style={{ color: "rgba(255,255,255,0.15)" }}>/</span>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", color: "#f0f2f8", margin: 0 }}>Application Pipeline</h1>
        <span style={{ marginLeft: "auto", fontSize: "0.8rem", color: "rgba(232,234,240,0.4)" }}>{total} total applications</span>
      </div>

      {loading ? (
        <div style={{ padding: 80, textAlign: "center", color: "rgba(232,234,240,0.35)" }}>Loading pipeline…</div>
      ) : error ? (
        <div style={{ padding: 80, textAlign: "center", color: "#f87171" }}>Failed to load pipeline: {error}</div>
      ) : (
        <div style={{ overflowX: "auto", padding: "32px 24px" }}>
          <div style={{ display: "flex", gap: 16, minWidth: "max-content" }}>
            {COLUMN_ORDER.map((status) => {
              const meta = STATUS_META[status];
              const apps = pipeline[status] || [];
              return (
                <div key={status} style={{ width: 280, flexShrink: 0 }}>
                  {/* Column header */}
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, padding: "8px 12px", background: meta.bg, borderRadius: 8 }}>
                    <span style={{ fontWeight: 600, fontSize: "0.8rem", color: meta.color }}>{meta.label}</span>
                    <span style={{ marginLeft: "auto", fontSize: "0.75rem", color: meta.color, opacity: 0.7 }}>
                      {apps.length}
                    </span>
                  </div>

                  {/* Cards */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {apps.map((app) => (
                      <div key={app.id} className="glass-card" style={{ padding: 16 }}>
                        <div style={{ fontWeight: 600, color: "#e8eaf0", fontSize: "0.85rem", marginBottom: 4 }}>
                          {app.job?.title}
                        </div>
                        <div style={{ fontSize: "0.78rem", color: "rgba(232,234,240,0.45)", marginBottom: 8 }}>
                          {app.job?.company}
                          {app.job?.location && ` · ${app.job.location}`}
                          {app.job?.remote && " · Remote"}
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{
                            fontSize: "0.72rem", fontWeight: 600,
                            padding: "2px 8px", borderRadius: 6,
                            background: app.matchScore >= 80 ? "rgba(74,222,128,0.1)" : "rgba(91,119,248,0.1)",
                            color: app.matchScore >= 80 ? "#4ade80" : "var(--color-brand-400)",
                          }}>
                            {app.matchScore}% match
                          </span>
                          {app.atsScore && <span style={{ fontSize: "0.72rem", color: "rgba(232,234,240,0.35)" }}>ATS {app.atsScore}</span>}
                        </div>

                        {/* Actions for pending review */}
                        {status === "pending_review" && (
                          <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
                            <button
                              className="btn-primary"
                              style={{ flex: 1, padding: "6px 8px", fontSize: "0.75rem" }}
                              disabled={actionId === app.id}
                              onClick={() => approve(app.job?.id, app.id)}
                            >
                              Apply ✓
                            </button>
                            <button
                              className="btn-secondary"
                              style={{ padding: "6px 8px", fontSize: "0.75rem" }}
                              disabled={actionId === app.id}
                              onClick={() => skip(app.job?.id, app.id)}
                            >
                              Skip
                            </button>
                          </div>
                        )}

                        {/* Update status for applied/in_progress */}
                        {["applied", "in_progress", "interview"].includes(status) && (
                          <select
                            className="input-field"
                            style={{ marginTop: 8, padding: "6px 10px", fontSize: "0.75rem" }}
                            defaultValue={status}
                            onChange={async (e) => {
                              await authFetch(`/pipeline/${app.id}/status`, {
                                method: "PATCH",
                                body: JSON.stringify({ status: e.target.value }),
                              });
                              load();
                            }}
                          >
                            <option value="applied">Applied</option>
                            <option value="in_progress">In Progress</option>
                            <option value="interview">Interview</option>
                            <option value="offer">Offer</option>
                            <option value="rejected">Rejected</option>
                            <option value="withdrawn">Withdrawn</option>
                          </select>
                        )}
                      </div>
                    ))}
                    {apps.length === 0 && (
                      <div style={{ padding: "20px 12px", textAlign: "center", color: "rgba(232,234,240,0.2)", fontSize: "0.8rem" }}>
                        No applications
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
