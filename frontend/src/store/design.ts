import { create } from 'zustand'
import type { DesignParams, PatternType } from '../types'
import { THEMES } from '../themes/palettes'

interface DesignStore extends DesignParams {
  svgContent: string
  comparisonMode: boolean
  schemeA: DesignParams | null
  schemeB: DesignParams | null
  setParam: <K extends keyof DesignParams>(key: K, value: DesignParams[K]) => void
  setPattern: (p: PatternType) => void
  setTheme: (id: string) => void
  randomSeed: () => void
  setSvgContent: (s: string) => void
  exportSvg: () => void
  exportPng: () => void
  saveScheme: (slot: 'A' | 'B') => void
  applyScheme: (slot: 'A' | 'B') => void
  toggleComparisonMode: () => void
  exitComparison: () => void
}

const DEFAULT_PARAMS: DesignParams = {
  pattern: 'spiral',
  seed: 42,
  iterations: 200,
  scale: 1.0,
  rotation: 0,
  strokeWidth: 1.5,
  opacity: 0.8,
  bgColor: '#030712',
  palette: THEMES[0].colors,
  width: 800,
  height: 1000,
}

export const useDesignStore = create<DesignStore>((set, get) => ({
  ...DEFAULT_PARAMS,
  svgContent: '',
  comparisonMode: false,
  schemeA: null,
  schemeB: null,
  setParam: (key, value) => set({ [key]: value } as any),
  setPattern: (p) => set({ pattern: p }),
  setTheme: (id) => {
    const theme = THEMES.find(t => t.id === id)
    if (theme) set({ palette: theme.colors })
  },
  randomSeed: () => set({ seed: Math.floor(Math.random() * 99999) }),
  setSvgContent: (s) => set({ svgContent: s }),
  exportSvg: () => {
    const { svgContent } = get()
    const blob = new Blob([svgContent], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `art-${get().seed}.svg`; a.click()
    URL.revokeObjectURL(url)
  },
  exportPng: () => {
    const { svgContent, width, height } = get()
    const canvas = document.createElement('canvas')
    canvas.width = width; canvas.height = height
    const ctx = canvas.getContext('2d')!
    const img = new Image()
    const svgBlob = new Blob([svgContent], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(svgBlob)
    img.onload = () => {
      ctx.drawImage(img, 0, 0)
      URL.revokeObjectURL(url)
      canvas.toBlob(blob => {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob!)
        a.download = `art-${get().seed}.png`; a.click()
      })
    }
    img.src = url
  },
  saveScheme: (slot) => {
    const state = get()
    const params: DesignParams = {
      pattern: state.pattern,
      seed: state.seed,
      iterations: state.iterations,
      scale: state.scale,
      rotation: state.rotation,
      strokeWidth: state.strokeWidth,
      opacity: state.opacity,
      bgColor: state.bgColor,
      palette: [...state.palette],
      width: state.width,
      height: state.height,
    }
    if (slot === 'A') set({ schemeA: params })
    else set({ schemeB: params })
  },
  applyScheme: (slot) => {
    const state = get()
    const scheme = slot === 'A' ? state.schemeA : state.schemeB
    if (scheme) {
      set({
        ...scheme,
        palette: [...scheme.palette],
        comparisonMode: false,
      })
    }
  },
  toggleComparisonMode: () => {
    const state = get()
    if (state.schemeA && state.schemeB) {
      set({ comparisonMode: !state.comparisonMode })
    } else if (!state.comparisonMode) {
      if (!state.schemeA) {
        const params: DesignParams = {
          pattern: state.pattern,
          seed: state.seed,
          iterations: state.iterations,
          scale: state.scale,
          rotation: state.rotation,
          strokeWidth: state.strokeWidth,
          opacity: state.opacity,
          bgColor: state.bgColor,
          palette: [...state.palette],
          width: state.width,
          height: state.height,
        }
        set({ schemeA: params })
      } else {
        const params: DesignParams = {
          pattern: state.pattern,
          seed: state.seed,
          iterations: state.iterations,
          scale: state.scale,
          rotation: state.rotation,
          strokeWidth: state.strokeWidth,
          opacity: state.opacity,
          bgColor: state.bgColor,
          palette: [...state.palette],
          width: state.width,
          height: state.height,
        }
        set({ schemeB: params, comparisonMode: true })
      }
    } else {
      set({ comparisonMode: false })
    }
  },
  exitComparison: () => set({ comparisonMode: false }),
}))
