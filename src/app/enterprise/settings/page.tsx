"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type TenantSettings = {
  tenantId: string;
  companyName: string;
  logoUrl: string | null;
  primaryColor: string;
  ssoProvider: string | null;
  ssoConfigured: boolean;
  allowedEmailDomains: string[];
  maxSeats: number;
  usedSeats: number;
  whiteLabelEnabled: boolean;
};

const DEFAULT_COLORS = [
  "#5b77f8", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444",
];

export default function EnterpriseTenantSettingsPage() {
  const [settings, setSettings] = useState<TenantSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

  useEffect(() => {
    fetch(`${API}/enterprise/tenant/settings`)
      .then((r) => r.json())
      .then((d) => { setSettings(d.settings); setLoading(false); })
      .catch(() => setLoading(false));
  }, [API]);

  const handleLogoChange = (file: File) => {
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setLogoPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const save = async () => {
    if (!settings) return;
    setSaving(true);

    const form = new FormData();
    form.append("companyName", settings.companyName);
    form.append("primaryColor", settings.primaryColor);
    form.append("allowedEmailDomains", JSON.stringify(settings.allowedEmailDomains));
    form.append("whiteLabelEnabled", String(settings.whiteLabelEnabled));
    if (logoFile) form.append("logo", logoFile);

    try {
      await fetch(`${API}/enterprise/tenant/settings`, { method: "PATCH", body: form });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
    setSaving(false);
  };

  const addDomain = () => {
    if (!settings) return;
    setSettings({ ...settings, allowedEmailDomains: [...settings.allowedEmailDomains, ""] });
  };

  const updateDomain = (i: number, value: string) => {
    if (!settings) return;
    const domains = [...settings.allowedEmailDomains];
    domains[i] = value;
    setSettings({ ...settings, allowedEmailDomains: domains });
  };

  const removeDomain = (i: number) => {
    if (!settings) return;
    setSettings({ ...settings, allowedEmailDomains: settings.allowedEmailDomains.filter((_, idx) => idx !== i) });
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--color-surface-950)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "rgba(232,234,240,0.4)" }}>Loading settings…</div>
      </div>
    );
  }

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
            <Link key={n.label} href={n.href} style={{ color: n.href === "/enterprise/settings" ? "#e8eaf0" : "rgba(232,234,240,0.45)", fontSize: "0.875rem", textDecoration: "none", fontWeight: n.href === "/enterprise/settings" ? 600 : 400 }}>
              {n.label}
            </Link>
          ))}
        </nav>
        {saved && <span style={{ marginLeft: "auto", color: "#4ade80", fontSize: "0.8rem" }}>✓ Saved</span>}
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px", display: "flex", flexDirection: "column", gap: 24 }}>

        {/* White-label branding */}
        <div className="glass-card" style={{ padding: 28 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", fontSize: "1.05rem", marginBottom: 4 }}>
            White-label branding
          </h2>
          <p style={{ color: "rgba(232,234,240,0.5)", fontSize: "0.875rem", marginBottom: 24 }}>
            Apply your company&apos;s branding to the Serendipity interface for your members.
          </p>

          <label style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24, cursor: "pointer" }}>
            <input type="checkbox" checked={settings?.whiteLabelEnabled ?? false}
              onChange={(e) => setSettings(settings ? { ...settings, whiteLabelEnabled: e.target.checked } : null)}
              style={{ width: 18, height: 18, accentColor: "#5b77f8" }} />
            <span style={{ fontSize: "0.9rem", color: "rgba(232,234,240,0.7)" }}>Enable white-label mode</span>
          </label>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {/* Logo upload */}
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>Company logo</label>
              <div
                onClick={() => document.getElementById("logo-upload")?.click()}
                style={{ border: "2px dashed rgba(91,119,248,0.25)", borderRadius: 12, padding: "24px 16px", textAlign: "center", cursor: "pointer", background: "rgba(91,119,248,0.03)" }}
              >
                {logoPreview || settings?.logoUrl ? (
                  <img src={logoPreview || settings?.logoUrl || ""} alt="Logo" style={{ maxHeight: 48, objectFit: "contain" }} />
                ) : (
                  <div style={{ color: "rgba(232,234,240,0.3)", fontSize: "0.8rem" }}>Click to upload</div>
                )}
              </div>
              <input id="logo-upload" type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleLogoChange(f); }} />
            </div>

            {/* Company name */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>Company name</label>
                <input className="input-field" placeholder="Acme Corp" value={settings?.companyName || ""}
                  onChange={(e) => setSettings(settings ? { ...settings, companyName: e.target.value } : null)} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", color: "rgba(232,234,240,0.6)", marginBottom: 8 }}>Brand color</label>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {DEFAULT_COLORS.map((c) => (
                    <button key={c} onClick={() => setSettings(settings ? { ...settings, primaryColor: c } : null)}
                      style={{ width: 28, height: 28, borderRadius: "50%", background: c, border: `3px solid ${settings?.primaryColor === c ? "#fff" : "transparent"}`, cursor: "pointer" }} />
                  ))}
                  <input type="color" value={settings?.primaryColor || "#5b77f8"}
                    onChange={(e) => setSettings(settings ? { ...settings, primaryColor: e.target.value } : null)}
                    style={{ width: 28, height: 28, borderRadius: "50%", border: "none", cursor: "pointer", background: "transparent" }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SSO */}
        <div className="glass-card" style={{ padding: 28 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", fontSize: "1.05rem", marginBottom: 4 }}>
            SAML Single Sign-On
          </h2>
          <p style={{ color: "rgba(232,234,240,0.5)", fontSize: "0.875rem", marginBottom: 20 }}>
            Configure SAML SSO through Clerk so your members can sign in with your identity provider.
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: settings?.ssoConfigured ? "#4ade80" : "#f87171" }} />
            <span style={{ fontSize: "0.875rem", color: "rgba(232,234,240,0.6)" }}>
              SSO {settings?.ssoConfigured ? `configured via ${settings.ssoProvider}` : "not configured"}
            </span>
            <a href="https://dashboard.clerk.com" target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ marginLeft: "auto", fontSize: "0.78rem", padding: "6px 14px" }}>
              Configure in Clerk ↗
            </a>
          </div>
        </div>

        {/* Allowed email domains */}
        <div className="glass-card" style={{ padding: 28 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", fontSize: "1.05rem", marginBottom: 4 }}>
            Allowed email domains
          </h2>
          <p style={{ color: "rgba(232,234,240,0.5)", fontSize: "0.875rem", marginBottom: 20 }}>
            Only members with these email domains can join your workspace.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
            {(settings?.allowedEmailDomains || []).map((d, i) => (
              <div key={i} style={{ display: "flex", gap: 8 }}>
                <input className="input-field" placeholder="acmecorp.com" value={d} onChange={(e) => updateDomain(i, e.target.value)} style={{ flex: 1 }} />
                <button onClick={() => removeDomain(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "#f87171", fontSize: "1rem" }}>✕</button>
              </div>
            ))}
          </div>
          <button className="btn-secondary" style={{ fontSize: "0.8rem" }} onClick={addDomain}>+ Add domain</button>
        </div>

        {/* Seats */}
        <div className="glass-card" style={{ padding: 28 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#f0f2f8", fontSize: "1.05rem", margin: 0 }}>Seats</h2>
            <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "#e8eaf0" }}>{settings?.usedSeats} / {settings?.maxSeats}</span>
          </div>
          <div style={{ height: 8, borderRadius: 4, background: "rgba(255,255,255,0.06)", marginBottom: 8 }}>
            <div style={{ height: "100%", width: `${settings ? (settings.usedSeats / settings.maxSeats) * 100 : 0}%`, background: "var(--gradient-brand)", borderRadius: 4 }} />
          </div>
          <p style={{ fontSize: "0.8rem", color: "rgba(232,234,240,0.35)", margin: 0 }}>Contact your account manager to increase seat count.</p>
        </div>

        <button className="btn-primary" onClick={save} disabled={saving} style={{ alignSelf: "flex-end", padding: "12px 32px" }}>
          {saving ? "Saving…" : "Save settings"}
        </button>
      </div>
    </div>
  );
}
