import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Serendipity — Your AI Career Agent",
  description:
    "The AI platform that acts on your career — not just advises. Autonomous job applications, career exploration, resume intelligence, and expert coaching.",
};

export default function HomePage() {
  return (
    <div className="min-h-screen" style={{ background: "var(--color-surface-950)" }}>
      {/* ─── Navigation ─────────────────────────────────────── */}
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          background: "rgba(10, 11, 15, 0.85)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "0 24px",
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Logo */}
          <Link href="/" style={{ textDecoration: "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: "var(--gradient-brand)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1rem",
                }}
              >
                ✦
              </div>
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: "1.1rem",
                  color: "#e8eaf0",
                }}
              >
                Serendipity
              </span>
            </div>
          </Link>

          {/* Nav Links */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 32,
            }}
          >
            <Link href="#features" className="nav-link">Features</Link>
            <Link href="#how-it-works" className="nav-link">How it works</Link>
            <Link href="#pricing" className="nav-link">Pricing</Link>

            <Link href="/sign-in" className="nav-link">Sign in</Link>
            <Link href="/sign-up" className="btn-primary" style={{ padding: "8px 18px", fontSize: "0.85rem" }}>
              Join waitlist
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── Hero ───────────────────────────────────────────── */}
      <section
        style={{
          position: "relative",
          overflow: "hidden",
          paddingTop: 160,
          paddingBottom: 120,
          textAlign: "center",
        }}
      >
        <div className="hero-glow" />

        <div
          style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px", position: "relative", zIndex: 1 }}
        >
          {/* Badge */}
          <div
            className="animate-fade-up"
            style={{ display: "flex", justifyContent: "center", marginBottom: 32 }}
          >
            <span className="badge badge-brand">
              ✦ 12,000+ on waitlist — early access open
            </span>
          </div>

          {/* Headline */}
          <h1
            className="animate-fade-up-delay-1"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(2.8rem, 6vw, 5rem)",
              fontWeight: 900,
              lineHeight: 1.05,
              marginBottom: 24,
              color: "#f0f2f8",
            }}
          >
            Your career, on{" "}
            <span className="gradient-text">autopilot.</span>
          </h1>

          {/* Subheading */}
          <p
            className="animate-fade-up-delay-2"
            style={{
              fontSize: "clamp(1.05rem, 2vw, 1.25rem)",
              color: "rgba(232,234,240,0.65)",
              maxWidth: 620,
              margin: "0 auto 48px",
              lineHeight: 1.7,
            }}
          >
            Serendipity is the AI agent that doesn&apos;t just find jobs — it applies to them. 
            Career intelligence, autonomous applications, ATS-optimized resumes, and expert coaching, 
            all in one platform.
          </p>

          {/* CTA */}
          <div
            className="animate-fade-up-delay-3"
            style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}
          >
            <WaitlistForm />
          </div>

          {/* Social proof */}
          <div
            className="animate-fade-up-delay-4"
            style={{
              marginTop: 56,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 32,
              flexWrap: "wrap",
              color: "rgba(232,234,240,0.4)",
              fontSize: "0.85rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ color: "#fbbf24" }}>★★★★★</span>
              <span>4.9 from 800+ beta users</span>
            </div>
            <span style={{ opacity: 0.3 }}>|</span>
            <span>50,000+ applications processed</span>
            <span style={{ opacity: 0.3 }}>|</span>
            <span>No credit card required</span>
          </div>
        </div>
      </section>

      {/* ─── Stats Bar ─────────────────────────────────────── */}
      <section style={{ padding: "32px 24px", borderTop: "1px solid rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
        <div
          style={{
            maxWidth: 1000,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: 40,
            textAlign: "center",
          }}
        >
          {[
            { value: "$51B", label: "Total addressable market" },
            { value: "73%", label: "Apps receive no response" },
            { value: "90+", label: "ATS score, guaranteed" },
            { value: "24/7", label: "Agent monitoring jobs" },
          ].map((stat) => (
            <div key={stat.label}>
              <div
                className="metric-value"
                style={{ fontSize: "2rem", marginBottom: 6 }}
              >
                {stat.value}
              </div>
              <div style={{ color: "rgba(232,234,240,0.45)", fontSize: "0.8rem" }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Features ──────────────────────────────────────── */}
      <section id="features" style={{ padding: "96px 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(2rem, 4vw, 3rem)",
                fontWeight: 800,
                color: "#f0f2f8",
                marginBottom: 16,
              }}
            >
              Everything your career needs.{" "}
              <span className="gradient-text">Nothing it doesn&apos;t.</span>
            </h2>
            <p style={{ color: "rgba(232,234,240,0.55)", maxWidth: 560, margin: "0 auto" }}>
              Seven integrated modules that work together as one intelligent career agent.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
              gap: 20,
            }}
          >
            {features.map((feature, i) => (
              <div
                key={feature.title}
                className="glass-card glass-card-hover"
                style={{
                  padding: 28,
                  animationDelay: `${i * 0.05}s`,
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: feature.gradient,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.4rem",
                    marginBottom: 20,
                  }}
                >
                  {feature.icon}
                </div>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    color: "#f0f2f8",
                    marginBottom: 10,
                  }}
                >
                  {feature.title}
                </h3>
                <p style={{ color: "rgba(232,234,240,0.55)", fontSize: "0.9rem", lineHeight: 1.65 }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How it Works ─────────────────────────────────── */}
      <section
        id="how-it-works"
        style={{
          padding: "96px 24px",
          background: "rgba(255,255,255,0.015)",
          borderTop: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 72 }}>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(2rem, 4vw, 3rem)",
                fontWeight: 800,
                color: "#f0f2f8",
                marginBottom: 16,
              }}
            >
              From profile to <span className="gradient-text">signed offer.</span>
            </h2>
            <p style={{ color: "rgba(232,234,240,0.55)", maxWidth: 480, margin: "0 auto" }}>
              Four steps. Then Serendipity does the heavy lifting.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {steps.map((step, i) => (
              <div
                key={step.title}
                style={{
                  display: "flex",
                  gap: 32,
                  paddingBottom: i < steps.length - 1 ? 48 : 0,
                  position: "relative",
                }}
              >
                {/* Connector line */}
                {i < steps.length - 1 && (
                  <div
                    style={{
                      position: "absolute",
                      left: 23,
                      top: 48,
                      bottom: 0,
                      width: 2,
                      background: "linear-gradient(to bottom, rgba(91,119,248,0.4), rgba(91,119,248,0.1))",
                    }}
                  />
                )}
                {/* Step number */}
                <div
                  style={{
                    flexShrink: 0,
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: "var(--gradient-brand)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "var(--font-display)",
                    fontWeight: 800,
                    fontSize: "1.1rem",
                    color: "white",
                    zIndex: 1,
                  }}
                >
                  {i + 1}
                </div>
                <div style={{ paddingTop: 12 }}>
                  <h3
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "1.15rem",
                      fontWeight: 700,
                      color: "#f0f2f8",
                      marginBottom: 8,
                    }}
                  >
                    {step.title}
                  </h3>
                  <p style={{ color: "rgba(232,234,240,0.55)", lineHeight: 1.65, margin: 0 }}>
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Pricing ──────────────────────────────────────── */}
      <section id="pricing" style={{ padding: "96px 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(2rem, 4vw, 3rem)",
                fontWeight: 800,
                color: "#f0f2f8",
                marginBottom: 16,
              }}
            >
              Simple, transparent <span className="gradient-text">pricing.</span>
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
              gap: 20,
              alignItems: "start",
            }}
          >
            {pricingTiers.map((tier) => (
              <div
                key={tier.name}
                className={tier.featured ? "glass-card animate-pulse-glow" : "glass-card"}
                style={{
                  padding: 32,
                  border: tier.featured
                    ? "1px solid rgba(91,119,248,0.4)"
                    : "1px solid rgba(255,255,255,0.06)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {tier.featured && (
                  <div
                    style={{
                      position: "absolute",
                      top: 16,
                      right: 16,
                    }}
                  >
                    <span className="badge badge-brand">Most popular</span>
                  </div>
                )}
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    color: "#f0f2f8",
                    marginBottom: 8,
                  }}
                >
                  {tier.name}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: 4,
                    marginBottom: 24,
                  }}
                >
                  <span
                    className="metric-value"
                    style={{ fontSize: "2.8rem" }}
                  >
                    {tier.price}
                  </span>
                  {tier.period && (
                    <span style={{ color: "rgba(232,234,240,0.4)", fontSize: "0.9rem" }}>
                      /{tier.period}
                    </span>
                  )}
                </div>
                <p
                  style={{
                    color: "rgba(232,234,240,0.5)",
                    fontSize: "0.875rem",
                    marginBottom: 24,
                    lineHeight: 1.5,
                  }}
                >
                  {tier.description}
                </p>
                <div className="glow-line" style={{ marginBottom: 24 }} />
                <ul style={{ listStyle: "none", padding: 0, margin: "0 0 32px", display: "flex", flexDirection: "column", gap: 10 }}>
                  {tier.features.map((f) => (
                    <li
                      key={f}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 10,
                        fontSize: "0.875rem",
                        color: "rgba(232,234,240,0.7)",
                      }}
                    >
                      <span style={{ color: "#4ade80", flexShrink: 0, marginTop: 2 }}>✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={tier.price === "$0" ? "/sign-up" : "/sign-up?plan=" + tier.name.toLowerCase()}
                  className={tier.featured ? "btn-primary" : "btn-secondary"}
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Footer ────────────────────────────────────────── */}
      <footer
        style={{
          padding: "48px 24px 32px",
          borderTop: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                background: "var(--gradient-brand)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.7rem",
              }}
            >
              ✦
            </div>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                color: "rgba(232,234,240,0.6)",
                fontSize: "0.9rem",
              }}
            >
              Serendipity
            </span>
          </div>
          <p style={{ color: "rgba(232,234,240,0.3)", fontSize: "0.8rem", margin: 0 }}>
            © 2025 Serendipity AI, Inc. · hello@serendipityai.com
          </p>
          <div style={{ display: "flex", gap: 24 }}>
            {["Privacy", "Terms", "Contact"].map((link) => (
              <Link
                key={link}
                href={`/${link.toLowerCase()}`}
                style={{
                  color: "rgba(232,234,240,0.35)",
                  fontSize: "0.8rem",
                  textDecoration: "none",
                }}
              >
                {link}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Waitlist Form Component ──────────────────────────────────────────────────

function WaitlistForm() {
  return (
    <>
      <Link href="/sign-up" className="btn-primary" style={{ fontSize: "1rem", padding: "14px 32px" }}>
        Get early access →
      </Link>
      <Link href="#how-it-works" className="btn-secondary" style={{ fontSize: "1rem", padding: "14px 28px" }}>
        See how it works
      </Link>
    </>
  );
}

// ─── Data ────────────────────────────────────────────────────────────────────

const features = [
  {
    icon: "🧠",
    gradient: "linear-gradient(135deg, rgba(91,119,248,0.3), rgba(91,119,248,0.1))",
    title: "Career Intelligence Profile",
    description:
      "A living career profile that evolves with you — built from a 15-minute adaptive intake covering your history, skills, values, and goals.",
  },
  {
    icon: "🤖",
    gradient: "linear-gradient(135deg, rgba(139,92,246,0.3), rgba(139,92,246,0.1))",
    title: "Autonomous Application Agent",
    description:
      "Monitors 24/7, scores every job against your profile, and applies autonomously with perfectly tailored materials. You just review the offers.",
  },
  {
    icon: "📄",
    gradient: "linear-gradient(135deg, rgba(34,197,94,0.2), rgba(34,197,94,0.05))",
    title: "Resume & ATS Intelligence",
    description:
      "Auto-generates a tailored resume version for every single application, achieving ATS scores above 90. Your applications will be read.",
  },
  {
    icon: "🗺️",
    gradient: "linear-gradient(135deg, rgba(251,191,36,0.2), rgba(251,191,36,0.05))",
    title: "Career Exploration Engine",
    description:
      "Maps your profile against 900+ career archetypes with market viability scores, salary trajectories, and transition case studies.",
  },
  {
    icon: "📚",
    gradient: "linear-gradient(135deg, rgba(249,115,22,0.2), rgba(249,115,22,0.05))",
    title: "Skills Gap & Learning Roadmap",
    description:
      "Identifies exactly what stands between you and your target role — then curates a personalized learning roadmap with courses and certifications.",
  },
  {
    icon: "🎯",
    gradient: "linear-gradient(135deg, rgba(236,72,153,0.2), rgba(236,72,153,0.05))",
    title: "Interview Preparation Suite",
    description:
      "Company research, role-specific question sets, mock interviews with AI feedback, and real-market negotiation coaching.",
  },
];

const steps = [
  {
    title: "Build your Career Intelligence Profile",
    description:
      "Complete a 15-minute adaptive intake. Serendipity builds a living profile from your work history, skills, values, and goals — the foundation for everything that follows.",
  },
  {
    title: "Set your target roles and preferences",
    description:
      "Tell Serendipity what you're looking for: role types, location, salary floor, remote preferences, and companies to avoid. Set your match threshold.",
  },
  {
    title: "Let the agent work",
    description:
      "Serendipity monitors job boards 24/7, scores every posting against your profile, tailors a resume and cover letter, and applies — all while you sleep.",
  },
  {
    title: "Show up for interviews, negotiate offers",
    description:
      "Use the interview prep suite to practice. When offers arrive, use our real-market compensation data to negotiate confidently.",
  },
];

const pricingTiers = [
  {
    name: "Explorer",
    price: "$0",
    period: "month",
    description: "Start exploring your career intelligence. No credit card required.",
    featured: false,
    cta: "Start free",
    features: [
      "Career Intelligence Profile",
      "3 resume tailorings / month",
      "Career exploration (top 10 matches)",
      "Basic skills assessment",
      "Job board search (read-only)",
    ],
  },
  {
    name: "Pro",
    price: "$29",
    period: "month",
    description: "The full agent experience for serious job seekers.",
    featured: true,
    cta: "Start with Pro",
    features: [
      "Everything in Explorer",
      "50 auto-applications / month",
      "Unlimited resume tailorings",
      "Full AI career coach",
      "Skills gap & learning roadmap",
      "Interview prep suite",
      "Offer negotiation coaching",
      "Real-time pipeline dashboard",
    ],
  },
  {
    name: "Max",
    price: "$59",
    period: "month",
    description: "Unlimited applications for the fastest path to your next role.",
    featured: false,
    cta: "Start with Max",
    features: [
      "Everything in Pro",
      "Unlimited auto-applications",
      "Priority processing",
      "Advanced pipeline analytics",
      "LinkedIn profile optimization",
      "Salary benchmarking (real-time)",
      "Dedicated support",
    ],
  },
];
