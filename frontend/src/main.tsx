import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import * as Sentry from "@sentry/react"
import { ThemeProvider } from "./contexts/ThemeContext"
import ErrorFallback from "./components/ui/ErrorFallback"
import ErrorBoundary from "./components/ui/ErrorBoundary"
import AppRoutes from "./App"
import "./index.css"

if (import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.VITE_APP_ENV || "local",
    tracesSampleRate: import.meta.env.VITE_APP_ENV === "production" ? 0.2 : 0,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
  })
}

const rootElement = document.getElementById("root")
if (!rootElement) throw new Error("Root element not found")

const App = import.meta.env.VITE_SENTRY_DSN
  ? Sentry.withErrorBoundary(AppRoutes, { fallback: (p) => <ErrorFallback {...p} /> })
  : () => <ErrorBoundary><AppRoutes /></ErrorBoundary>

createRoot(rootElement).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
