import { test, expect } from "@playwright/test"

test.describe("Login Page", () => {
  test("shows login form", async ({ page }) => {
    await page.goto("/login")

    await expect(page.locator("h2")).toHaveText("Login")
    await expect(page.locator("#email")).toBeVisible()
    await expect(page.locator("#password")).toBeVisible()
    await expect(page.getByRole("button", { name: /login/i })).toBeVisible()
  })

  test("shows validation errors for empty fields", async ({ page }) => {
    await page.goto("/login")
    await page.getByRole("button", { name: /login/i }).click()
    await expect(page.locator("text=Email wajib diisi")).toBeVisible()
    await expect(page.locator("text=Password wajib diisi")).toBeVisible()
  })

  test("redirects to dashboard on successful login", async ({ page }) => {
    await page.route("**/api/auth/login", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: {
            token: "fake-token",
            user: { id: 1, name: "Admin", email: "admin@hris.com", roles: ["admin"], permissions: [] },
          },
        }),
      })
    })

    await page.route("**/api/auth/me", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: { id: 1, name: "Admin", email: "admin@hris.com", roles: ["admin"], permissions: [] },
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
            total_employees: 5,
            present_today: 3,
            pending_leaves: 1,
            monthly_payroll: 25000000,
            attendance_chart: [],
          },
        }),
      })
    })

    await page.goto("/login")
    await page.fill("#email", "admin@hris.com")
    await page.fill("#password", "password")
    await page.getByRole("button", { name: /login/i }).click()

    await page.waitForTimeout(3000)
    await expect(page.getByText("Selamat datang")).toBeVisible({ timeout: 10000 })
    await expect(page).toHaveURL("/", { timeout: 5000 })
  })

  test("shows error on invalid credentials", async ({ page }) => {
    let apiCalled = false
    await page.route("**/api/auth/login", async (route) => {
      apiCalled = true
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({ success: false, message: "Unauthorized" }),
      })
    })

    await page.goto("/login")
    await page.fill("#email", "wrong@example.com")
    await page.fill("#password", "wrong")
    await page.getByRole("button", { name: /login/i }).click()

    expect(apiCalled).toBeTruthy()
    await expect(page).toHaveURL("/login", { timeout: 3000 })
  })
})
