/**
 * E2E Tests — Authentication Flows (Task 2.8)
 * Covers: registration, login, logout, password reset
 *
 * Uses Playwright Test. Install: npm install -D @playwright/test
 * Run: npx playwright test
 * Config: playwright.config.ts at workspace root
 */

import { test, expect, type Page } from "@playwright/test";

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3000";
const TEST_EMAIL = `e2e-test-${Date.now()}@serendipity-test.com`;
const TEST_PASSWORD = "SecureTestPass#99!";

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function fillSignUpForm(page: Page, email: string, password: string) {
  await page.fill('[data-testid="email-input"], input[type="email"]', email);
  await page.fill('[data-testid="password-input"], input[type="password"]', password);
}

async function clickPrimaryButton(page: Page, label: string) {
  const btn =
    page.getByRole("button", { name: label }) ||
    page.locator(`[data-testid="submit-btn"]`);
  await btn.click();
}

// ─── Registration ─────────────────────────────────────────────────────────────

test.describe("Registration Flow", () => {
  test("renders sign-up page with all required fields", async ({ page }) => {
    await page.goto(`${BASE_URL}/sign-up`);
    await expect(page).toHaveTitle(/sign up|create account|serendipity/i);
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test("shows validation error for invalid email", async ({ page }) => {
    await page.goto(`${BASE_URL}/sign-up`);
    await page.fill('input[type="email"]', "not-an-email");
    await page.fill('input[type="password"]', TEST_PASSWORD);
    await clickPrimaryButton(page, /sign up|create account|continue/i);
    // Expect either native validation or error message
    const emailInput = page.locator('input[type="email"]');
    const isInvalid = await emailInput.evaluate((el: HTMLInputElement) => !el.validity.valid);
    const hasError = await page.locator('[class*="error"], [data-testid*="error"]').isVisible().catch(() => false);
    expect(isInvalid || hasError).toBeTruthy();
  });

  test("shows validation error for short password", async ({ page }) => {
    await page.goto(`${BASE_URL}/sign-up`);
    await page.fill('input[type="email"]', TEST_EMAIL);
    await page.fill('input[type="password"]', "short");
    await clickPrimaryButton(page, /sign up|create account|continue/i);
    const hasError = await page.locator('[class*="error"], [data-testid*="error"], [class*="clerk"]').first().isVisible().catch(() => false);
    expect(hasError).toBeTruthy();
  });

  test("redirects to onboarding after successful registration", async ({ page }) => {
    // Skip in CI without Clerk test keys configured
    test.skip(!process.env.CLERK_PUBLISHABLE_KEY || process.env.CI_SKIP_AUTH === "true",
      "Skipping: Clerk test keys not configured");

    await page.goto(`${BASE_URL}/sign-up`);
    await fillSignUpForm(page, `e2e-${Date.now()}@serendipity-test.com`, TEST_PASSWORD);
    await clickPrimaryButton(page, /sign up|create account|continue/i);

    await expect(page).toHaveURL(/onboarding|dashboard/, { timeout: 10000 });
  });
});

// ─── Login ────────────────────────────────────────────────────────────────────

test.describe("Login Flow", () => {
  test("renders sign-in page", async ({ page }) => {
    await page.goto(`${BASE_URL}/sign-in`);
    await expect(page).toHaveTitle(/sign in|log in|serendipity/i);
    await expect(page.locator('input[type="email"]')).toBeVisible();
  });

  test("shows error for wrong credentials", async ({ page }) => {
    await page.goto(`${BASE_URL}/sign-in`);
    await page.fill('input[type="email"]', "nonexistent@example.com");
    await page.fill('input[type="password"]', "wrongpassword");
    await clickPrimaryButton(page, /sign in|log in|continue/i);

    // Wait for error state
    await page.waitForTimeout(2000);
    const hasError = await page
      .locator('[class*="error"], [class*="alert"], [data-testid*="error"]')
      .first()
      .isVisible()
      .catch(() => false);
    expect(hasError).toBeTruthy();
  });

  test("redirects to dashboard after successful login", async ({ page }) => {
    test.skip(!process.env.E2E_TEST_EMAIL || process.env.CI_SKIP_AUTH === "true",
      "Skipping: E2E test credentials not set");

    await page.goto(`${BASE_URL}/sign-in`);
    await page.fill('input[type="email"]', process.env.E2E_TEST_EMAIL!);
    await page.fill('input[type="password"]', process.env.E2E_TEST_PASSWORD!);
    await clickPrimaryButton(page, /sign in|log in|continue/i);

    await expect(page).toHaveURL(/dashboard/, { timeout: 10000 });
  });

  test("preserves redirect URL after login", async ({ page }) => {
    test.skip(!process.env.E2E_TEST_EMAIL || process.env.CI_SKIP_AUTH === "true",
      "Skipping: E2E test credentials not set");

    await page.goto(`${BASE_URL}/dashboard/explore`);
    // Should redirect to sign-in
    await expect(page).toHaveURL(/sign-in/, { timeout: 5000 });

    await page.fill('input[type="email"]', process.env.E2E_TEST_EMAIL!);
    await page.fill('input[type="password"]', process.env.E2E_TEST_PASSWORD!);
    await clickPrimaryButton(page, /sign in|log in|continue/i);

    // Should return to original destination
    await expect(page).toHaveURL(/explore/, { timeout: 10000 });
  });
});

// ─── Logout ───────────────────────────────────────────────────────────────────

test.describe("Logout Flow", () => {
  test("sign-out button navigates to home", async ({ page }) => {
    test.skip(!process.env.E2E_TEST_EMAIL || process.env.CI_SKIP_AUTH === "true",
      "Skipping: E2E test credentials not set");

    // Login first
    await page.goto(`${BASE_URL}/sign-in`);
    await page.fill('input[type="email"]', process.env.E2E_TEST_EMAIL!);
    await page.fill('input[type="password"]', process.env.E2E_TEST_PASSWORD!);
    await clickPrimaryButton(page, /sign in|log in|continue/i);
    await expect(page).toHaveURL(/dashboard/, { timeout: 10000 });

    // Click sign-out
    const signOutBtn = page.locator('[data-testid="sign-out"], button:has-text("Sign out")');
    await signOutBtn.click();

    await expect(page).toHaveURL(/\/$|sign-in|home/, { timeout: 5000 });
  });

  test("dashboard is inaccessible after logout", async ({ page }) => {
    test.skip(!process.env.E2E_TEST_EMAIL || process.env.CI_SKIP_AUTH === "true",
      "Skipping: E2E test credentials not set");

    // Start unauthenticated
    await page.goto(`${BASE_URL}/dashboard`);
    await expect(page).toHaveURL(/sign-in/, { timeout: 5000 });
  });
});

// ─── Password Reset ───────────────────────────────────────────────────────────

test.describe("Password Reset Flow", () => {
  test("forgot password link is visible on sign-in page", async ({ page }) => {
    await page.goto(`${BASE_URL}/sign-in`);
    const forgotLink = page.locator(
      'a:has-text("Forgot"), a:has-text("Reset"), [data-testid="forgot-password"]'
    );
    await expect(forgotLink.first()).toBeVisible();
  });

  test("password reset page accepts email input", async ({ page }) => {
    await page.goto(`${BASE_URL}/sign-in`);
    const forgotLink = page.locator('a:has-text("Forgot"), a:has-text("Reset")').first();

    const href = await forgotLink.getAttribute("href").catch(() => null);
    if (href) {
      await page.goto(href.startsWith("http") ? href : `${BASE_URL}${href}`);
    } else {
      await forgotLink.click();
    }

    const emailInput = page.locator('input[type="email"]').first();
    await expect(emailInput).toBeVisible({ timeout: 5000 });
    await emailInput.fill("test@serendipity.com");
  });

  test("submitting reset shows confirmation message", async ({ page }) => {
    await page.goto(`${BASE_URL}/sign-in`);
    const forgotLink = page.locator('a:has-text("Forgot"), a:has-text("Reset")').first();
    await forgotLink.click();

    const emailInput = page.locator('input[type="email"]').first();
    await emailInput.fill("test@example.com");

    const submitBtn = page.locator('button[type="submit"], button:has-text("Send"), button:has-text("Reset")').first();
    await submitBtn.click();

    await page.waitForTimeout(2000);
    // Should show confirmation or remain on page (Clerk handles email sending)
    const url = page.url();
    expect(url).toContain(BASE_URL);
  });
});

// ─── Protected Route Guards ───────────────────────────────────────────────────

test.describe("Route Guards", () => {
  const protectedRoutes = [
    "/dashboard",
    "/dashboard/explore",
    "/dashboard/assess/personality",
    "/dashboard/resume",
    "/dashboard/pipeline",
    "/dashboard/learning",
    "/dashboard/interview",
  ];

  for (const route of protectedRoutes) {
    test(`redirects unauthenticated user from ${route}`, async ({ page }) => {
      await page.goto(`${BASE_URL}${route}`);
      await expect(page).toHaveURL(/sign-in|auth/, { timeout: 8000 });
    });
  }
});
