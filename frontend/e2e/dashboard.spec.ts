import { test, expect } from "@playwright/test"

test.describe("Dashboard", () => {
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
            attendance_chart: [
              { date: "2026-07-01", present: 8, absent: 2 },
              { date: "2026-07-02", present: 9, absent: 1 },
            ],
          },
        }),
      })
    })

    await page.addInitScript(() => {
      localStorage.setItem("token", "fake-token")
    })
  })

  test("loads dashboard page with stats", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByText("Selamat datang")).toBeVisible()
    await expect(page.getByText("Total Karyawan")).toBeVisible()
    await expect(page.getByText("10", { exact: true }).first()).toBeVisible()
  })

  test("shows sidebar navigation links", async ({ page }) => {
    await page.goto("/")

    const menuItems = ["Dashboard", "Karyawan", "Absensi", "Cuti", "Payroll"]
    for (const item of menuItems) {
      await expect(page.locator(`nav >> text=${item}`)).toBeVisible()
    }
  })
})
