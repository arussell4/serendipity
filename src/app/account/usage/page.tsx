"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type UsageData = {
  tier: string;
  billingPeriodEnd: string | null;
  usage: {
    applications: { used: number; limit: number; unlimited: boolean };
    tailorings: { used: number; limit: number; unlimited: boolean };
    mockSessions: { used: number; limit: number; unlimited: boolean };
  };
};

const TIER_COLORS: Record<string, string> = {
  explorer: "#6b7280",
  pro: "#5b77f8",
  max: "#8b5cf6",
  enterprise: "#fbbf24",
};

function UsageBar({ used, limit, unlimited }: { used: number; limit: number; unlimited: boolean }) {
  const pct = unlimited ? 0 : limit > 0 ? Math.min((used / limit) * 100, 100) : 100;
  const isNearLimit = !unlimited && pct >= 80;
  const isAtLimit = !unlimited && pct >= 100;

  return (
    <div>
      <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.06)" }}>
        {unlimited ? (
          <div style={{ height: "100%", width: "100%", background: "linear-gradient(90deg, rgba(91,119,248,0.4), rgba(139,92,246,0.2))", borderRadius: 3, backgroundSize: "200% 100%", animation: "shimmer 2s linear infinite" }} />
        ) : (
          <div style={{
            height: "100%",
            width: `${pct}%`,
            background: isAtLimit ? "linear-gradient(90deg,#ef4444,#f87171)" : isNearLimit ? "linear-gradient(90deg,#f59e0b,#fbbf24)" : "var(--gradient-brand)",
            borderRadius: 3,
            transition: "width 0.5s ease",
          }} />
        )}
      </div>
    </div>
  );
}

export default function UsagePage() {
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [loading, setLoading] = useState(true);

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

  useEffect(() => {
    fetch(`${API}/account/usage`)
      .then((r) => r.json())
      .then((d) => { setUsage(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [API]);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--color-surface-950)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "rgba(232,234,240,0.4)" }}>Loading usage…</div>
      </div>
    );
  }

  const tier = usage?.tier || "explorer";
  const tierColor = TIER_COLORS[tier] || "#6b7280";
  const daysLeft = usage?.billingPeriodEnd
    ? Math.max(0, Math.ceil((new Date(usage.billingPeriodEnd).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  const usageItems = usage
    ? [
        { label: "Applications sent", icon: "📤", data: usage.usage.applications },
        { label: "Resume tailorings", icon: "📄", data: usage.usage.tailorings },
        { label: "Mock interview sessions", icon: "🎯", data: usage.usage.mockSessions },
      ]
    : [];

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface-950)" }}>
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "20px 40px", display: "flex", alignItems: "center", gap: 16, background: "var(--color-surface-900)" }}>
        <Link href="/dashboard" style={{ color: "rgba(232,234,240,0.45)", textDecoration: "none", fontSize: "0.85rem" }}>← Dashboard</Link>
        <span style={{ color: "rgba(255,255,255,0.15)" }}>/</span>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", color: "#f0f2f8", margin: 0 }}>Usage & Billing</h1>
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px", display: "flex", flexDirection: "column", gap: 24 }}>

        {/* Plan card */}
        <div
          className="glass-card"
          style={{ padding: 28, border: `1px solid ${tierColor}30` }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                <span style={{
                  fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.2rem", color: "#f0f2f8",
                }}>
                  {tier.charAt(0).toUpperCase() + tier.slice(1)} Plan
                </span>
                <span style={{ padding: "3px 10px", borderRadius: 6, background: `${tierColor}20`, color: tierColor, fontSize: "0.75rem", fontWeight: 700, border: `1px solid ${tierColor}40` }}>
                  Active
                </span>
              </div>
              {daysLeft !== null && (
                <p style={{ color: "rgba(232,234,240,0.4)", fontSize: "0.82rem", margin: 0 }}>
                  Billing period resets in {daysLeft} days
                </p>
              )}
            </div>
            <Link href="/pricing" className="btn-secondary" style={{ fontSize: "0.82rem", padding: "8px 16px" }}>
              Upgrade plan
            </Link>
          </div>

          <div className="glow-line" />
        </div>

        {/* Usage breakdown */}
        <div className="glass-card" style={{ padding: 28 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", fontSize: "1rem", marginBottom: 24 }}>
            This month&apos;s usage
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {usageItems.map((item) => (
              <div key={item.label}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span>{item.icon}</span>
                    <span style={{ fontSize: "0.875rem", color: "rgba(232,234,240,0.7)" }}>{item.label}</span>
                  </div>
                  <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#e8eaf0" }}>
                    {item.data.used}
                    {item.data.unlimited ? " / ∞" : ` / ${item.data.limit}`}
                  </span>
                </div>
                <UsageBar used={item.data.used} limit={item.data.limit} unlimited={item.data.unlimited} />
              </div>
            ))}
          </div>
        </div>

        {/* Upgrade CTA if on Explorer */}
        {tier === "explorer" && (
          <div
            className="glass-card"
            style={{ padding: 28, background: "linear-gradient(135deg, rgba(91,119,248,0.1), rgba(139,92,246,0.05))", border: "1px solid rgba(91,119,248,0.2)", textAlign: "center" }}
          >
            <div style={{ fontSize: "1.8rem", marginBottom: 12 }}>🚀</div>
            <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 800, color: "#f0f2f8", marginBottom: 8 }}>
              Ready to let Serendipity apply for you?
            </h3>
            <p style={{ color: "rgba(232,234,240,0.5)", fontSize: "0.875rem", marginBottom: 20 }}>
              Upgrade to Pro for 50 auto-applications/month, unlimited resume tailoring, and full interview prep.
            </p>
            <Link href="/pricing" className="btn-primary">
              Upgrade to Pro — $29/month →
            </Link>
          </div>
        )}

        {/* Manage billing */}
        {tier !== "explorer" && (
          <div className="glass-card" style={{ padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontWeight: 600, color: "#e8eaf0", marginBottom: 4 }}>Manage subscription</div>
                <div style={{ fontSize: "0.82rem", color: "rgba(232,234,240,0.4)" }}>Update payment method, view invoices, or cancel.</div>
              </div>
              <a
                href="/api/billing/portal"
                className="btn-secondary"
                style={{ fontSize: "0.82rem", padding: "8px 16px" }}
              >
                Billing portal ↗
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
