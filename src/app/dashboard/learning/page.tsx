"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { useSearchParams } from "next/navigation";

type RoadmapItem = {
  id: string;
  skillName: string;
  title: string;
  provider?: string;
  providerUrl?: string;
  estimatedHours?: number;
  cost?: string;
  status: "not_started" | "in_progress" | "completed";
};

type Roadmap = {
  id: string;
  targetRoleTitle: string;
  roleReadinessPercent: number;
  estimatedWeeksToReady?: number;
};

export default function LearningPage() {
  const params = useSearchParams();
  const targetId = params.get("target");
  const targetTitle = params.get("title");

  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [activeRoadmap, setActiveRoadmap] = useState<Roadmap | null>(null);
  const [items, setItems] = useState<RoadmapItem[]>([]);
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  const authFetch = useAuthFetch();

  // If coming from explore with a target, auto-generate
  useEffect(() => {
    if (targetId && targetTitle) {
      generateRoadmap(targetId, targetTitle);
    } else {
      setLoading(false);
    }
  }, [targetId, targetTitle]);

  const generateRoadmap = async (id: string, title: string) => {
    setGenerating(true);
    setLoading(true);
    try {
      const r = await authFetch("/learning/roadmap", {
        method: "POST",
        body: JSON.stringify({ targetRoleId: id, targetRoleTitle: title, constraints: { maxHoursPerWeek: 10 } }),
      });
      const d = await r.json();
      if (d.roadmap) {
        setActiveRoadmap(d.roadmap);
        setItems(d.items || []);
      }
    } catch {}
    setGenerating(false);
    setLoading(false);
  };

  const updateItem = async (itemId: string, status: string) => {
    await authFetch(`/learning/roadmap/${itemId}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    setItems((prev) => prev.map((item) => item.id === itemId ? { ...item, status: status as any } : item));
    if (status === "completed" && activeRoadmap) {
      const completed = items.filter((i) => i.id === itemId || i.status === "completed").length;
      setActiveRoadmap({ ...activeRoadmap, roleReadinessPercent: Math.round((completed / items.length) * 100) });
    }
  };

  const STATUS_COLORS = { not_started: "#6b7280", in_progress: "#fbbf24", completed: "#4ade80" };

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface-950)" }}>
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "20px 40px", display: "flex", alignItems: "center", gap: 16, background: "var(--color-surface-900)" }}>
        <Link href="/dashboard" style={{ color: "rgba(232,234,240,0.45)", textDecoration: "none", fontSize: "0.85rem" }}>← Dashboard</Link>
        <span style={{ color: "rgba(255,255,255,0.15)" }}>/</span>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", color: "#f0f2f8", margin: 0 }}>Learning Roadmap</h1>
      </div>

      <div style={{ maxWidth: 800, margin: "0 auto", padding: "48px 24px" }}>
        {(loading || generating) && (
          <div style={{ textAlign: "center", padding: 80 }}>
            <div style={{ fontSize: "2rem", marginBottom: 16 }}>📚</div>
            <p style={{ color: "rgba(232,234,240,0.5)" }}>
              {generating ? `Generating your roadmap for ${targetTitle}…` : "Loading…"}
            </p>
          </div>
        )}

        {!loading && !generating && !activeRoadmap && (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 16 }}>📚</div>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", marginBottom: 12 }}>
              No roadmap yet
            </h2>
            <p style={{ color: "rgba(232,234,240,0.5)", marginBottom: 24 }}>
              Explore career paths and generate a personalised learning roadmap.
            </p>
            <Link href="/dashboard/explore" className="btn-primary">Explore careers →</Link>
          </div>
        )}

        {activeRoadmap && (
          <>
            {/* Readiness Banner */}
            <div className="glass-card" style={{ padding: 28, marginBottom: 32 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, color: "#f0f2f8", fontSize: "1.3rem", marginBottom: 4 }}>
                    {activeRoadmap.targetRoleTitle}
                  </h2>
                  {activeRoadmap.estimatedWeeksToReady && (
                    <p style={{ color: "rgba(232,234,240,0.45)", fontSize: "0.85rem", margin: 0 }}>
                      ~{activeRoadmap.estimatedWeeksToReady} weeks at 10 hrs/week
                    </p>
                  )}
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: "2rem", fontWeight: 800, color: "var(--color-brand-400)" }}>
                    {activeRoadmap.roleReadinessPercent}%
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "rgba(232,234,240,0.4)" }}>Role readiness</div>
                </div>
              </div>
              <div style={{ height: 8, borderRadius: 4, background: "rgba(255,255,255,0.06)" }}>
                <div style={{ height: "100%", width: `${activeRoadmap.roleReadinessPercent}%`, background: "var(--gradient-brand)", borderRadius: 4, transition: "width 0.4s" }} />
              </div>
            </div>

            {/* Items */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {items.map((item, i) => (
                <div key={item.id} className="glass-card" style={{ padding: 20, opacity: item.status === "completed" ? 0.7 : 1 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
                    {/* Step number */}
                    <div style={{
                      width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                      background: item.status === "completed" ? "rgba(74,222,128,0.2)" : "rgba(91,119,248,0.15)",
                      border: `2px solid ${STATUS_COLORS[item.status]}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "0.75rem", fontWeight: 700, color: STATUS_COLORS[item.status],
                    }}>
                      {item.status === "completed" ? "✓" : i + 1}
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <span style={{ fontWeight: 600, color: "#e8eaf0", fontSize: "0.9rem" }}>{item.title}</span>
                        {item.cost && (
                          <span style={{ fontSize: "0.78rem", color: item.cost === "free" ? "#4ade80" : "rgba(232,234,240,0.45)" }}>
                            {item.cost === "free" ? "Free" : item.cost}
                          </span>
                        )}
                      </div>
                      <div style={{ display: "flex", gap: 12, fontSize: "0.78rem", color: "rgba(232,234,240,0.4)", marginBottom: 12 }}>
                        {item.provider && <span>{item.provider}</span>}
                        {item.estimatedHours && <span>~{item.estimatedHours}h</span>}
                        <span style={{ color: STATUS_COLORS[item.status] }}>
                          {item.status === "not_started" ? "Not started" : item.status === "in_progress" ? "In progress" : "Completed"}
                        </span>
                      </div>

                      <div style={{ display: "flex", gap: 8 }}>
                        {item.providerUrl && (
                          <a href={item.providerUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ padding: "6px 12px", fontSize: "0.78rem" }}>
                            Start course ↗
                          </a>
                        )}
                        {item.status === "not_started" && (
                          <button className="btn-secondary" style={{ padding: "6px 12px", fontSize: "0.78rem" }} onClick={() => updateItem(item.id, "in_progress")}>
                            Mark in progress
                          </button>
                        )}
                        {item.status === "in_progress" && (
                          <button className="btn-primary" style={{ padding: "6px 12px", fontSize: "0.78rem" }} onClick={() => updateItem(item.id, "completed")}>
                            Mark complete ✓
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
