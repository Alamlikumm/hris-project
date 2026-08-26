import { test, expect } from "@playwright/test"

test.describe("Attendance", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("token", "fake-token")
    })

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
  })

  test("shows clock in button, clocks in, then shows clock out button, clocks out", async ({ page }) => {
    let clockedIn = false
    let clockedOut = false

    await page.route("**/api/attendance/my*", async (route) => {
      const body = clockedOut
        ? { success: true, data: [{ id: 1, employee_id: 1, date: new Date().toISOString().slice(0, 10), clock_in: "08:00:00", clock_out: "17:00:00", status: "present", notes: null }] }
        : clockedIn
          ? { success: true, data: [{ id: 1, employee_id: 1, date: new Date().toISOString().slice(0, 10), clock_in: "08:00:00", clock_out: null, status: "present", notes: null }] }
          : { success: true, data: [] }
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) })
    })

    await page.route("**/api/attendance/clock-in", async (route) => {
      clockedIn = true
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true, message: "Clock in berhasil",
          data: { id: 1, employee_id: 1, date: new Date().toISOString().slice(0, 10), clock_in: "08:00:00", clock_out: null, status: "present", notes: null },
        }),
      })
    })

    await page.route("**/api/attendance/clock-out", async (route) => {
      clockedOut = true
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true, message: "Clock out berhasil",
          data: { id: 1, employee_id: 1, date: new Date().toISOString().slice(0, 10), clock_in: "08:00:00", clock_out: "17:00:00", status: "present", notes: null },
        }),
      })
    })

    await page.goto("/attendance")
    await page.waitForLoadState("networkidle")

    await expect(page.getByRole("button", { name: /clock in/i })).toBeVisible()

    await page.getByRole("button", { name: /clock in/i }).click()
    await expect(page.getByText("Clock In Berhasil")).toBeVisible({ timeout: 5000 })
    await page.waitForTimeout(2100)

    await expect(page.getByRole("button", { name: /clock out/i })).toBeVisible({ timeout: 5000 })

    await page.getByRole("button", { name: /clock out/i }).click()
    await expect(page.getByText("Clock Out Berhasil")).toBeVisible({ timeout: 5000 })
    await page.waitForTimeout(2100)

    await expect(page.getByText("Selesai")).toBeVisible({ timeout: 5000 })
  })
})
