import { test, expect } from "@playwright/test"

test.describe("Navigation", () => {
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

  test("can navigate to employees page", async ({ page }) => {
    await page.route("**/api/employees*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: [
            {
              id: 1,
              employee_id: "EMP-001",
              first_name: "John",
              last_name: "Doe",
              full_name: "John Doe",
              hire_date: "2026-01-15",
              status: "active",
            },
          ],
        }),
      })
    })

    await page.goto("/employees")
    await expect(page.locator("text=Data Karyawan")).toBeVisible()
  })

  test("can navigate to attendance page", async ({ page }) => {
    await page.route("**/api/attendance/my*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: [] }),
      })
    })

    await page.goto("/attendance")
    await expect(page.getByRole("heading", { name: "Absensi" })).toBeVisible()
  })

  test("can navigate to leave page", async ({ page }) => {
    await page.route("**/api/leaves*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ data: [] }),
      })
    })

    await page.goto("/leaves")
    await expect(page.getByRole("heading", { name: "Cuti" })).toBeVisible({ timeout: 10000 })
  })

  test("can navigate to payroll page", async ({ page }) => {
    await page.route("**/api/payrolls*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ data: [] }),
      })
    })

    await page.goto("/payroll")
    await expect(page.getByRole("heading", { name: "Payroll", exact: true })).toBeVisible()
  })
})
