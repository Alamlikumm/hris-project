import { test, expect } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

test.describe("Accessibility", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("**/api/auth/me", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: { id: 1, name: "Admin User", email: "admin@hris.com", roles: ["admin"], permissions: [] },
        }),
      })
    })

    await page.addInitScript(() => {
      localStorage.setItem("token", "fake-token")
    })
  })

  test("login page has no critical accessibility violations", async ({ page }) => {
    await page.goto("/login")
    await page.waitForLoadState("networkidle")

    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations.filter((v) => v.impact === "critical" || v.impact === "serious")).toHaveLength(0)
  })

  test("dashboard page has no critical accessibility violations", async ({ page }) => {
    await page.route("**/api/dashboard/stats", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: {
            total_employees: 10,
            present_today: 8,
            pending_leaves: 2,
            monthly_payroll: 50000000,
            attendance_chart: [{ date: "2026-07-01", present: 8, absent: 2 }],
          },
        }),
      })
    })

    await page.goto("/")
    await page.waitForLoadState("networkidle")

    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations.filter((v) => v.impact === "critical" || v.impact === "serious")).toHaveLength(0)
  })
})
