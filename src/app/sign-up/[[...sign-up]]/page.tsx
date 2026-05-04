import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign Up",
  description: "Create your Serendipity account and start your AI-powered career journey",
};

export default function SignUpPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--color-surface-950)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div className="hero-glow" style={{ opacity: 0.5 }} />

      <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 480, padding: "0 24px" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 16,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "var(--gradient-brand)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.1rem",
              }}
            >
              ✦
            </div>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: "1.25rem",
                color: "#e8eaf0",
              }}
            >
              Serendipity
            </span>
          </div>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.6rem",
              fontWeight: 800,
              color: "#f0f2f8",
              margin: "0 0 8px",
            }}
          >
            Start your journey
          </h1>
          <p style={{ color: "rgba(232,234,240,0.5)", fontSize: "0.9rem", margin: 0 }}>
            Your AI career agent is ready to go to work.
          </p>
        </div>

        <SignUp
          appearance={{
            variables: {
              colorPrimary: "#5b77f8",
              colorBackground: "#161823",
              colorText: "#e8eaf0",
              colorTextSecondary: "rgba(232,234,240,0.55)",
              colorInputBackground: "rgba(255,255,255,0.04)",
              colorInputText: "#e8eaf0",
              borderRadius: "10px",
              fontFamily: "var(--font-sans)",
            },
            elements: {
              card: {
                background: "rgba(22,24,35,0.95)",
                border: "1px solid rgba(255,255,255,0.08)",
                boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
              },
              headerTitle: { display: "none" },
              headerSubtitle: { display: "none" },
              socialButtonsBlockButton: {
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "#e8eaf0",
              },
              formButtonPrimary: {
                background: "linear-gradient(135deg, #5b77f8, #8b5cf6)",
              },
              footerActionLink: { color: "#7b97fb" },
            },
          }}
        />
      </div>
    </div>
  );
}
