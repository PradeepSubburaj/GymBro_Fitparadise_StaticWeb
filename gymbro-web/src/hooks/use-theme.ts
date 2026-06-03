import { useEffect, useState } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'

const THEME_KEY = 'gymbro.theme'

function resolveTheme(theme: ThemeMode): 'light' | 'dark' {
  if (theme !== 'system') return theme
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function useTheme(): { theme: ThemeMode; setTheme: (next: ThemeMode) => void } {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored
    }
    return 'system'
  })

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme)
    const applied = resolveTheme(theme)
    document.documentElement.classList.toggle('dark', applied === 'dark')
  }, [theme])

  return { theme, setTheme: setThemeState }
}
