import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your Serendipity career intelligence dashboard",
};

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--color-surface-950)",
        display: "flex",
      }}
    >
      {/* Sidebar */}
      <aside
        style={{
          width: 240,
          flexShrink: 0,
          borderRight: "1px solid rgba(255,255,255,0.06)",
          padding: "24px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          background: "var(--color-surface-900)",
        }}
      >
        {/* Logo */}
        <div style={{ padding: "8px 12px", marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 7,
                background: "var(--gradient-brand)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.85rem",
              }}
            >
              ✦
            </div>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: "1rem",
                color: "#e8eaf0",
              }}
            >
              Serendipity
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 12px",
                borderRadius: 8,
                textDecoration: "none",
                color: "rgba(232,234,240,0.6)",
                fontSize: "0.875rem",
                fontWeight: 500,
                transition: "background 0.15s, color 0.15s",
              }}
              className="nav-link"
            >
              <span style={{ fontSize: "1rem" }}>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Upgrade CTA */}
        <div style={{ marginTop: "auto" }}>
          <div
            className="glass-card"
            style={{
              padding: 16,
              background: "linear-gradient(135deg, rgba(91,119,248,0.15), rgba(139,92,246,0.1))",
              border: "1px solid rgba(91,119,248,0.2)",
            }}
          >
            <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "#e8eaf0", marginBottom: 6 }}>
              Upgrade to Pro
            </div>
            <div style={{ fontSize: "0.75rem", color: "rgba(232,234,240,0.5)", marginBottom: 12 }}>
              Unlock auto-applications and unlimited resume tailoring.
            </div>
            <Link
              href="/pricing"
              className="btn-primary"
              style={{ padding: "8px 16px", fontSize: "0.8rem", width: "100%", justifyContent: "center" }}
            >
              Upgrade →
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main
        style={{
          marginLeft: 240,
          flex: 1,
          padding: "40px 40px 60px",
          maxWidth: "calc(100vw - 240px)",
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.8rem",
              fontWeight: 800,
              color: "#f0f2f8",
              marginBottom: 8,
            }}
          >
            Good afternoon ✦
          </h1>
          <p style={{ color: "rgba(232,234,240,0.5)", fontSize: "0.9rem" }}>
            Your agent is active. Here&apos;s what&apos;s happening with your career.
          </p>
        </div>

        {/* Stats Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 16,
            marginBottom: 40,
          }}
        >
          {dashboardStats.map((stat) => (
            <div key={stat.label} className="metric-card">
              <div style={{ fontSize: "1.4rem", marginBottom: 8 }}>{stat.icon}</div>
              <div className="metric-value" style={{ fontSize: "2rem", marginBottom: 4 }}>
                {stat.value}
              </div>
              <div style={{ color: "rgba(232,234,240,0.45)", fontSize: "0.8rem" }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Main Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 360px",
            gap: 24,
          }}
        >
          {/* Pipeline Preview */}
          <div className="glass-card" style={{ padding: 28 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <h2
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.05rem",
                  fontWeight: 700,
                  color: "#f0f2f8",
                }}
              >
                Application Pipeline
              </h2>
              <Link
                href="/dashboard/pipeline"
                style={{
                  fontSize: "0.8rem",
                  color: "var(--color-brand-400)",
                  textDecoration: "none",
                }}
              >
                View all →
              </Link>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {pipelinePreview.map((item) => (
                <div
                  key={item.company}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    padding: "12px 0",
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background: item.gradient,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1.1rem",
                      flexShrink: 0,
                    }}
                  >
                    {item.logo}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "#e8eaf0", marginBottom: 2 }}>
                      {item.role}
                    </div>
                    <div style={{ color: "rgba(232,234,240,0.45)", fontSize: "0.78rem" }}>
                      {item.company}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div
                      style={{
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        padding: "3px 8px",
                        borderRadius: 6,
                        background: item.statusBg,
                        color: item.statusColor,
                        marginBottom: 2,
                      }}
                    >
                      {item.status}
                    </div>
                    <div style={{ fontSize: "0.7rem", color: "rgba(232,234,240,0.3)" }}>
                      {item.matchScore}% match
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Agent Status */}
            <div
              className="glass-card"
              style={{
                padding: 24,
                border: "1px solid rgba(74,222,128,0.15)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 12,
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "#4ade80",
                    boxShadow: "0 0 8px rgba(74,222,128,0.6)",
                  }}
                />
                <span
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: "#4ade80",
                  }}
                >
                  Agent Active
                </span>
              </div>
              <p style={{ fontSize: "0.8rem", color: "rgba(232,234,240,0.5)", margin: "0 0 16px" }}>
                Monitoring 3 job boards. Next scan in 2h 14m.
              </p>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                }}
              >
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.5rem", color: "#e8eaf0" }}>23</div>
                  <div style={{ fontSize: "0.7rem", color: "rgba(232,234,240,0.4)" }}>Jobs scanned today</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.5rem", color: "#e8eaf0" }}>4</div>
                  <div style={{ fontSize: "0.7rem", color: "rgba(232,234,240,0.4)" }}>Pending review</div>
                </div>
              </div>
            </div>

            {/* Profile Completeness */}
            <div className="glass-card" style={{ padding: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#e8eaf0", fontSize: "0.95rem" }}>
                  Profile Completeness
                </h3>
                <span style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--color-brand-400)" }}>
                  68%
                </span>
              </div>
              <div
                style={{
                  height: 6,
                  borderRadius: 3,
                  background: "rgba(255,255,255,0.06)",
                  overflow: "hidden",
                  marginBottom: 16,
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: "68%",
                    background: "var(--gradient-brand)",
                    borderRadius: 3,
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {completenessItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      textDecoration: "none",
                      color: "rgba(232,234,240,0.6)",
                      fontSize: "0.8rem",
                    }}
                  >
                    <span style={{ color: item.done ? "#4ade80" : "#fbbf24" }}>
                      {item.done ? "✓" : "○"}
                    </span>
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// ─── Data ────────────────────────────────────────────────────────────────────

const navItems = [
  { icon: "⊞", label: "Overview", href: "/dashboard" },
  { icon: "📋", label: "Pipeline", href: "/dashboard/pipeline" },
  { icon: "🗺️", label: "Explore Careers", href: "/dashboard/explore" },
  { icon: "📄", label: "Resume", href: "/dashboard/resume" },
  { icon: "📚", label: "Learning", href: "/dashboard/learning" },
  { icon: "🎯", label: "Interview Prep", href: "/dashboard/interview" },
  { icon: "🤖", label: "Agent Settings", href: "/dashboard/agent" },
  { icon: "⚙️", label: "Account", href: "/account" },
];

const dashboardStats = [
  { icon: "📤", value: "47", label: "Applications sent" },
  { icon: "📅", value: "6", label: "Interviews scheduled" },
  { icon: "🎁", value: "2", label: "Offers received" },
  { icon: "📊", value: "84%", label: "Avg. ATS score" },
];

const pipelinePreview = [
  {
    logo: "S",
    gradient: "linear-gradient(135deg, rgba(91,119,248,0.3), rgba(91,119,248,0.1))",
    role: "Senior Software Engineer",
    company: "Stripe",
    status: "Interview",
    statusBg: "rgba(167,139,250,0.12)",
    statusColor: "#a78bfa",
    matchScore: 94,
  },
  {
    logo: "A",
    gradient: "linear-gradient(135deg, rgba(251,191,36,0.2), rgba(251,191,36,0.05))",
    role: "Staff Engineer",
    company: "Anthropic",
    status: "Applied",
    statusBg: "rgba(96,165,250,0.1)",
    statusColor: "#60a5fa",
    matchScore: 91,
  },
  {
    logo: "L",
    gradient: "linear-gradient(135deg, rgba(34,197,94,0.15), rgba(34,197,94,0.05))",
    role: "Principal Engineer",
    company: "Linear",
    status: "Pending Review",
    statusBg: "rgba(251,191,36,0.1)",
    statusColor: "#fbbf24",
    matchScore: 88,
  },
];

const completenessItems = [
  { label: "Work history", done: true, href: "/profile" },
  { label: "Skills assessment", done: true, href: "/dashboard/assess" },
  { label: "Career goals", done: false, href: "/profile#goals" },
  { label: "Target roles set", done: false, href: "/dashboard/agent" },
];
