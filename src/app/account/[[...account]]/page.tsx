"use client";

import { UserProfile } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

// ─── Nav items — paths must match what Clerk expects under the catch-all ──────
const NAV_ITEMS = [
  { id: "profile",  label: "Profile",  icon: "👤", path: "/account" },
  { id: "security", label: "Security", icon: "🔒", path: "/account/security" },
];

// ─── Page ────────────────────────────────────────────────────────────────────

export default function AccountPage() {
  const pathname = usePathname();
  const router   = useRouter();

  // Determine active tab from the current path
  const activeTab = pathname.includes("security") ? "security" : "profile";

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-surface-950)" }}>

      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <div style={{
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        padding: "16px 40px",
        display: "flex",
        alignItems: "center",
        gap: 16,
        background: "var(--color-surface-900)",
      }}>
        <Link href="/dashboard" style={{
          color: "rgba(232,234,240,0.50)",
          textDecoration: "none",
          fontSize: "0.85rem",
          display: "flex",
          alignItems: "center",
          gap: 6,
          transition: "color 0.15s",
        }}>
          ← Dashboard
        </Link>
        <span style={{ color: "rgba(255,255,255,0.15)" }}>/</span>
        <span style={{ color: "rgba(232,234,240,0.80)", fontSize: "0.85rem", fontWeight: 500 }}>
          Account Settings
        </span>
      </div>

      {/* ── Body ────────────────────────────────────────────────────────── */}
      <div style={{
        maxWidth: 960,
        margin: "0 auto",
        padding: "48px 24px 80px",
        display: "flex",
        gap: 28,
        alignItems: "flex-start",
      }}>

        {/* ── Custom Sidebar ──────────────────────────────────────────── */}
        <aside style={{
          width: 220,
          flexShrink: 0,
          background: "var(--color-surface-900)",
          border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: 14,
          padding: "20px 12px",
          position: "sticky",
          top: 24,
        }}>
          {/* Section label */}
          <div style={{
            padding: "4px 12px 12px",
            fontSize: "0.7rem",
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "rgba(232,234,240,0.40)",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            marginBottom: 8,
          }}>
            Account
          </div>

          {/* Nav items — use router.push so Next.js renders the correct catch-all page */}
          <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => router.push(item.path)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    width: "100%",
                    fontSize: "0.875rem",
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? "#e8eaf0" : "rgba(232,234,240,0.70)",
                    background: isActive
                      ? "rgba(91,119,248,0.14)"
                      : "transparent",
                    transition: "background 0.15s, color 0.15s",
                  }}
                >
                  <span style={{
                    fontSize: "0.9rem",
                    opacity: isActive ? 1 : 0.65,
                    transition: "opacity 0.15s",
                  }}>
                    {item.icon}
                  </span>
                  {item.label}
                  {isActive && (
                    <span style={{
                      marginLeft: "auto",
                      width: 4,
                      height: 4,
                      borderRadius: "50%",
                      background: "var(--color-brand-400)",
                    }} />
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* ── Clerk UserProfile — navbar hidden, routing via path ──────── */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <UserProfile
            path="/account"
            routing="path"
            appearance={{
              baseTheme: dark,
              variables: {
                colorPrimary: "#5b77f8",
                colorBackground: "#161823",
                colorText: "#e8eaf0",
                colorTextSecondary: "rgba(232,234,240,0.75)",
                colorInputBackground: "rgba(255,255,255,0.06)",
                colorInputText: "#e8eaf0",
                colorNeutral: "#e8eaf0",
                borderRadius: "10px",
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: "15px",
              },
              elements: {
                // Hide Clerk's built-in sidebar — we render our own
                navbar:            { display: "none" },
                navbarMobileMenuRow: { display: "none" },
                // Card shell
                card: {
                  background:   "rgba(22,24,35,0.98)",
                  border:       "1px solid rgba(255,255,255,0.08)",
                  boxShadow:    "none",
                  borderRadius: "14px",
                  width:        "100%",
                },
                scrollBox:     { padding: "28px" },
                pageScrollBox: { padding: 0 },
                // Content text
                profileSectionTitle:    { color: "#e8eaf0",                    fontWeight: "600" },
                profileSectionItemLabel:{ color: "rgba(232,234,240,0.88)" },
                profileSectionContent:  { color: "rgba(232,234,240,0.80)" },
                profileSectionPrimaryButton: { color: "#7b97fb" },
                // Badge
                badge: {
                  background: "rgba(91,119,248,0.18)",
                  color:      "#7b97fb",
                  border:     "1px solid rgba(91,119,248,0.30)",
                },
                // Inputs
                formFieldInput: {
                  background: "rgba(255,255,255,0.06)",
                  color:      "#e8eaf0",
                  border:     "1px solid rgba(255,255,255,0.12)",
                },
                formFieldLabel:     { color: "rgba(232,234,240,0.85)" },
                formButtonPrimary:  { background: "linear-gradient(135deg, #5b77f8, #8b5cf6)", color: "#fff" },
                formButtonReset:    { color: "rgba(232,234,240,0.65)" },
                footerActionLink:   { color: "#7b97fb" },
                dividerLine:        { background: "rgba(255,255,255,0.07)" },
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
