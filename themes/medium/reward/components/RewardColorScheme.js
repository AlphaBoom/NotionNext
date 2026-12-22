import { GlobalContext } from '@/lib/global'
import {
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { readNight, writeNight } from '../lib/rewardState'

const useBrowserLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect

// NEW GAME! opens in its own pastel daylight and keeps its own night switch.
// The blog's normal preference stays untouched in the parent context/storage,
// while both CSS and JS-rendered widgets follow the hidden theme's choice.
export default function RewardColorScheme({ active, children }) {
  const global = useContext(GlobalContext)
  const [night, setNight] = useState(false)
  useBrowserLayoutEffect(() => setNight(readNight()), [])
  const preference = useRef(global?.isDarkMode)
  preference.current = global?.isDarkMode
  useBrowserLayoutEffect(() => {
    if (!active) return
    const html = document.documentElement
    const originalDark = html.classList.contains('dark')
    const originalScheme = html.style.colorScheme
    html.classList.toggle('dark', night)
    html.classList.toggle('light', !night)
    html.style.colorScheme = night ? 'dark' : 'light'
    return () => {
      const dark = preference.current ?? originalDark
      html.classList.toggle('dark', dark)
      html.classList.toggle('light', !dark)
      html.style.colorScheme = originalScheme
    }
  }, [active, night, global?.isDarkMode])
  const appearance = useMemo(() => {
    if (!active) return global
    const choose = value => {
      setNight(value)
      writeNight(value)
    }
    return {
      ...global,
      isDarkMode: night,
      toggleDarkMode: () => choose(!night),
      updateDarkMode: choose
    }
  }, [active, night, global])
  return (
    <GlobalContext.Provider value={appearance}>
      {children}
    </GlobalContext.Provider>
  )
}
