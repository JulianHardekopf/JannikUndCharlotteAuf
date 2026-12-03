import type { CSSProperties } from 'react'
import type { Background, Mood } from '../api/types'
import { imageUrl } from '../api/client'

interface MoodColors {
  text: string
  muted: string
  accent: string
  surface: string
  overlay: string
}

/** Farbstimmungen: bestimmen Text-, Akzent- und Kartenfarben über einem Hintergrund. */
export const MOODS: Record<Mood, MoodColors & { label: string }> = {
  LIGHT: { label: 'Hell', text: '#2b2622', muted: '#6d645c', accent: '#8a6f5a', surface: 'rgba(255,255,255,0.78)', overlay: 'rgba(255,255,255,0.35)' },
  WARM: { label: 'Warm', text: '#3a2617', muted: '#7a5d48', accent: '#b5653c', surface: 'rgba(255,250,244,0.8)', overlay: 'rgba(255,244,232,0.35)' },
  EARTHY: { label: 'Erdig', text: '#2f2a22', muted: '#6e6455', accent: '#7b6a4f', surface: 'rgba(250,246,240,0.8)', overlay: 'rgba(245,238,228,0.35)' },
  COOL: { label: 'Kühl', text: '#1f2d2f', muted: '#56696b', accent: '#4f7a78', surface: 'rgba(246,250,250,0.8)', overlay: 'rgba(236,244,244,0.35)' },
  DARK: { label: 'Dunkel', text: '#f4efe9', muted: '#cbbfb3', accent: '#e2b18f', surface: 'rgba(28,24,22,0.6)', overlay: 'rgba(15,12,10,0.45)' },
}

export const MOOD_ORDER: Mood[] = ['LIGHT', 'WARM', 'EARTHY', 'COOL', 'DARK']

const HEX = /^#[0-9a-fA-F]{6}$/
const safe = (c: string | null | undefined, fallback: string) => (c && HEX.test(c) ? c : fallback)

/** CSS-Hintergrund als String, z. B. für eine Vorschau. */
export function backgroundCss(bg: Background, mood: Mood): string {
  switch (bg.type) {
    case 'GRADIENT':
      return `linear-gradient(${bg.angle ?? 135}deg, ${safe(bg.color1, '#f7f3ee')}, ${safe(bg.color2, '#e8ddd0')})`
    case 'IMAGE': {
      const overlay = MOODS[mood].overlay
      const url = bg.imageId ? `url("${imageUrl(bg.imageId)}")` : 'none'
      return `linear-gradient(${overlay}, ${overlay}), ${url} center / cover no-repeat, ${safe(bg.color1, '#d9cfc4')}`
    }
    default:
      return safe(bg.color1, '#f7f3ee')
  }
}

/** Inline-Style für eine Fläche mit Hintergrund und Farbstimmung (setzt CSS-Variablen). */
export function themedStyle(bg: Background, mood: Mood): CSSProperties {
  const m = MOODS[mood]
  return {
    background: backgroundCss(bg, mood),
    color: m.text,
    ['--mood-text' as string]: m.text,
    ['--mood-muted' as string]: m.muted,
    ['--mood-accent' as string]: m.accent,
    ['--mood-surface' as string]: m.surface,
  }
}

/** Ruhige Vorschläge für schnelle Auswahl. */
export const COLOR_PRESETS = ['#f7f3ee', '#f3e7da', '#e9dccb', '#dfe6e1', '#e4e9ef', '#efe1e1', '#d9cbbb', '#3b3430', '#2f3a3c']
export const GRADIENT_PRESETS: [string, string][] = [
  ['#f6ede1', '#ecd9c0'],
  ['#efe9e1', '#d9cbbb'],
  ['#e9efe9', '#c9d8cf'],
  ['#eef1f4', '#cfd8e2'],
  ['#f4e6e4', '#e2c7c2'],
  ['#3b3430', '#1f1b19'],
]
