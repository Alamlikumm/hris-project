import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

export type Theme = "light" | "dark"
export type Skin = "classic" | "modern"

export const SKINS: { id: Skin; label: string; description: string }[] = [
  { id: "classic", label: "Klasik", description: "Tampilan biru standar HRIS dengan sidebar terang." },
  { id: "modern", label: "Modern", description: "Aksen indigo, sidebar gelap, dan kartu bersudut lembut." },
]

interface ThemeContextValue {
  theme: Theme
  skin: Skin
  toggleTheme: () => void
  setSkin: (skin: Skin) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

const SKIN_STORAGE_KEY = "hris-skin"

function getInitialTheme(): Theme {
  const saved = localStorage.getItem("theme")
  if (saved === "dark" || saved === "light") return saved
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

function getInitialSkin(): Skin {
  const saved = localStorage.getItem(SKIN_STORAGE_KEY)
  return saved === "modern" ? "modern" : "classic"
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [skin, setSkin] = useState<Skin>(getInitialSkin)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle("dark", theme === "dark")
    localStorage.setItem("theme", theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.dataset.skin = skin
    localStorage.setItem(SKIN_STORAGE_KEY, skin)
  }, [skin])

  const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"))

  return (
    <ThemeContext.Provider value={{ theme, skin, toggleTheme, setSkin }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider")
  return ctx
}
