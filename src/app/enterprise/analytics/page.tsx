"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Analytics = {
  seatsTotal: number;
  seatsUsed: number;
  avgProfileCompleteness: number;
  totalApplications: number;
  totalInterviews: number;
  totalOffers: number;
  conversionRate: number;
  topSkillGaps: string[];
  applicationsByStatus: Record<string, number>;
};

type OutcomeRow = {
  anonymizedId: string;
  industry: string;
  salaryRange: string;
  timeToOfferDays: number;
  offerAccepted: boolean;
};

export default function EnterpriseAnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [outcomes, setOutcomes] = useState<OutcomeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "outcomes">("overview");

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

  useEffect(() => {
    Promise.all([
      fetch(`${API}/enterprise/analytics`).then((r) => r.json()),
      fetch(`${API}/enterprise/outcomes`).then((r) => r.json()),
    ])
      .then(([a, o]) => { setAnalytics(a.analytics); setOutcomes(o.outcomes || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [API]);

  const exportCSV = async () => {
    setExporting(true);
    try {
      const r = await fetch(`${API}/enterprise/analytics/export`);
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `serendipity-cohort-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {}
    setExporting(false);
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--color-surface-950)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "rgba(232,234,240,0.4)" }}>Loading analytics…</div>
      </div>
    );
  }

  const seatsPercent = analytics ? Math.round((analytics.seatsUsed / analytics.seatsTotal) * 100) : 0;

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface-950)" }}>
      {/* Header */}
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "20px 40px", display: "flex", alignItems: "center", gap: 16, background: "var(--color-surface-900)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: "var(--gradient-brand)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem" }}>✦</div>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#e8eaf0" }}>Enterprise Admin</span>
        </div>
        <span style={{ color: "rgba(255,255,255,0.15)" }}>|</span>
        <nav style={{ display: "flex", gap: 20 }}>
          {[
            { label: "Overview", href: "/enterprise" },
            { label: "Members", href: "/enterprise/members" },
            { label: "Analytics", href: "/enterprise/analytics" },
            { label: "Settings", href: "/enterprise/settings" },
          ].map((n) => (
            <Link key={n.label} href={n.href} style={{ color: n.href === "/enterprise/analytics" ? "#e8eaf0" : "rgba(232,234,240,0.45)", fontSize: "0.875rem", textDecoration: "none", fontWeight: n.href === "/enterprise/analytics" ? 600 : 400 }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <button onClick={exportCSV} disabled={exporting} className="btn-secondary" style={{ marginLeft: "auto", fontSize: "0.82rem", padding: "8px 16px" }}>
          {exporting ? "Exporting…" : "⬇ Export CSV"}
        </button>
      </div>

      <div style={{ padding: "40px" }}>
        {/* Top metrics */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 40 }}>
          {analytics && [
            { label: "Seats used", value: `${analytics.seatsUsed} / ${analytics.seatsTotal}`, sub: `${seatsPercent}% capacity`, icon: "👥" },
            { label: "Avg. profile completeness", value: `${analytics.avgProfileCompleteness}%`, sub: "Across all members", icon: "📊" },
            { label: "Total applications", value: analytics.totalApplications.toLocaleString(), sub: "All time", icon: "📤" },
            { label: "Interviews", value: analytics.totalInterviews.toLocaleString(), sub: "Scheduled or completed", icon: "📅" },
            { label: "Offers", value: analytics.totalOffers.toLocaleString(), sub: "Received", icon: "🎁" },
            { label: "Conversion rate", value: `${analytics.conversionRate}%`, sub: "Applied → Offer", icon: "📈" },
          ].map((m) => (
            <div key={m.label} className="metric-card">
              <div style={{ fontSize: "1.2rem", marginBottom: 8 }}>{m.icon}</div>
              <div className="metric-value" style={{ fontSize: "1.8rem", marginBottom: 4 }}>{m.value}</div>
              <div style={{ fontSize: "0.72rem", color: "rgba(232,234,240,0.4)", marginBottom: 2 }}>{m.label}</div>
              <div style={{ fontSize: "0.68rem", color: "rgba(232,234,240,0.3)" }}>{m.sub}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 28, background: "rgba(255,255,255,0.03)", padding: 4, borderRadius: 12, width: "fit-content" }}>
          {(["overview", "outcomes"] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: "8px 20px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: "0.875rem", fontWeight: 500, background: activeTab === tab ? "rgba(91,119,248,0.2)" : "transparent", color: activeTab === tab ? "var(--color-brand-300)" : "rgba(232,234,240,0.5)", transition: "all 0.15s" }}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {activeTab === "overview" && analytics && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            {/* Applications by status */}
            <div className="glass-card" style={{ padding: 28 }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", marginBottom: 20, fontSize: "0.95rem" }}>
                Applications by Status
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {Object.entries(analytics.applicationsByStatus).map(([status, count]) => {
                  const total = Object.values(analytics.applicationsByStatus).reduce((a, b) => a + b, 0);
                  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                  return (
                    <div key={status}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: "0.8rem" }}>
                        <span style={{ color: "rgba(232,234,240,0.6)", textTransform: "capitalize" }}>{status.replace("_", " ")}</span>
                        <span style={{ color: "#e8eaf0", fontWeight: 600 }}>{count} ({pct}%)</span>
                      </div>
                      <div style={{ height: 5, borderRadius: 3, background: "rgba(255,255,255,0.06)" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: "var(--gradient-brand)", borderRadius: 3 }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top skill gaps */}
            <div className="glass-card" style={{ padding: 28 }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", marginBottom: 20, fontSize: "0.95rem" }}>
                Top Skill Gaps (Cohort)
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {analytics.topSkillGaps.map((skill, i) => (
                  <div key={skill} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ width: 20, color: "rgba(232,234,240,0.3)", fontSize: "0.78rem", fontWeight: 700 }}>#{i + 1}</span>
                    <span style={{ flex: 1, fontSize: "0.875rem", color: "rgba(232,234,240,0.7)" }}>{skill}</span>
                    <div style={{ width: 80, height: 5, borderRadius: 3, background: "rgba(255,255,255,0.06)" }}>
                      <div style={{ height: "100%", width: `${100 - i * 12}%`, background: "var(--gradient-brand)", borderRadius: 3 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "outcomes" && (
          <div className="glass-card" style={{ padding: 0, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  {["Anonymous ID", "Industry", "Salary Range", "Time to Offer", "Accepted"].map((h) => (
                    <th key={h} style={{ padding: "14px 20px", textAlign: "left", fontSize: "0.78rem", fontWeight: 600, color: "rgba(232,234,240,0.4)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {outcomes.map((row) => (
                  <tr key={row.anonymizedId} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <td style={{ padding: "12px 20px", fontSize: "0.82rem", color: "rgba(232,234,240,0.35)", fontFamily: "monospace" }}>{row.anonymizedId}</td>
                    <td style={{ padding: "12px 20px", fontSize: "0.875rem", color: "rgba(232,234,240,0.7)" }}>{row.industry}</td>
                    <td style={{ padding: "12px 20px", fontSize: "0.875rem", color: "#e8eaf0", fontWeight: 600 }}>{row.salaryRange}</td>
                    <td style={{ padding: "12px 20px", fontSize: "0.875rem", color: "rgba(232,234,240,0.7)" }}>{row.timeToOfferDays}d</td>
                    <td style={{ padding: "12px 20px" }}>
                      <span style={{ padding: "3px 8px", borderRadius: 6, fontSize: "0.75rem", fontWeight: 600, background: row.offerAccepted ? "rgba(74,222,128,0.1)" : "rgba(248,113,113,0.1)", color: row.offerAccepted ? "#4ade80" : "#f87171" }}>
                        {row.offerAccepted ? "Accepted" : "Declined"}
                      </span>
                    </td>
                  </tr>
                ))}
                {outcomes.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ padding: "40px 20px", textAlign: "center", color: "rgba(232,234,240,0.3)", fontSize: "0.875rem" }}>
                      No placement data yet. Outcomes will appear as members receive and accept offers.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
