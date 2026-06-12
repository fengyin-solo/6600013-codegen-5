import { useEffect, useRef, useMemo } from 'react'
import { useDesignStore } from '../store/design'
import type { DesignParams } from '../types'
import { createRng, generateSpiral, generateFractal, generateWave, generateCircles, generateNoise } from '../generators/patterns'

const PARAM_LABELS: Record<string, string> = {
  pattern: '图案类型',
  seed: '种子值',
  iterations: '迭代数',
  scale: '缩放',
  rotation: '旋转角度',
  strokeWidth: '描边宽度',
  opacity: '透明度',
  bgColor: '背景色',
  palette: '调色板',
}

const PATTERN_LABELS: Record<string, string> = {
  spiral: '🌀 螺旋',
  fractal: '🌳 分形树',
  wave: '🌊 波浪',
  circles: '⭕ 圆环',
  noise: '🎲 噪声场',
  voronoi: '🔷 泰森多边形',
}

function generateSvg(params: DesignParams): string {
  const rng = createRng(params.seed)
  const { width, height, pattern, iterations, scale, palette, strokeWidth, opacity, bgColor, rotation } = params
  let content = ''
  switch (pattern) {
    case 'spiral':  content = generateSpiral(width, height, iterations, scale, palette, rng, strokeWidth, opacity); break
    case 'fractal': content = generateFractal(width, height, iterations, scale, palette, rng, strokeWidth, opacity); break
    case 'wave':    content = generateWave(width, height, iterations, scale, palette, rng, strokeWidth, opacity); break
    case 'circles': content = generateCircles(width, height, iterations, scale, palette, rng, strokeWidth, opacity); break
    case 'noise':   content = generateNoise(width, height, iterations, scale, palette, rng, strokeWidth, opacity); break
    default:        content = generateSpiral(width, height, iterations, scale, palette, rng, strokeWidth, opacity)
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="${bgColor}"/>
  <g transform="rotate(${rotation},${width/2},${height/2})">${content}</g>
</svg>`
}

function formatValue(key: string, value: any): string {
  if (key === 'pattern') return PATTERN_LABELS[value as string] || value
  if (key === 'palette') return (value as string[]).join(', ')
  if (key === 'rotation') return `${value}°`
  if (key === 'opacity' || key === 'scale') return (value as number).toFixed(2)
  if (key === 'strokeWidth') return (value as number).toFixed(1)
  return String(value)
}

function diffParams(a: DesignParams, b: DesignParams): string[] {
  const diffs: string[] = []
  const keys: (keyof DesignParams)[] = ['pattern', 'seed', 'iterations', 'scale', 'rotation', 'strokeWidth', 'opacity', 'bgColor', 'palette']
  for (const key of keys) {
    const va = a[key]
    const vb = b[key]
    if (Array.isArray(va) && Array.isArray(vb)) {
      if (va.join(',') !== vb.join(',')) diffs.push(key)
    } else if (va !== vb) {
      diffs.push(key)
    }
  }
  return diffs
}

interface SchemeCardProps {
  label: 'A' | 'B'
  params: DesignParams
  accentColor: string
  borderColor: string
  onSelect: () => void
  containerRef: React.RefObject<HTMLDivElement>
  diffKeys: string[]
  otherParams: DesignParams
}

function SchemeCard({ label, params, accentColor, borderColor, onSelect, containerRef, diffKeys, otherParams }: SchemeCardProps) {
  return (
    <div className={`flex flex-col items-center gap-4 p-4 rounded-xl border-2 ${borderColor} bg-gray-900/60`}>
      <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold ${accentColor}`}>
        方案 {label}
      </div>
      <div
        ref={containerRef}
        className="shadow-2xl rounded border border-gray-700 overflow-hidden"
        style={{ maxWidth: '100%', maxHeight: '55vh' }}
      />
      <div className="w-full max-w-sm">
        <h3 className="text-xs text-gray-400 font-medium mb-2">参数差异</h3>
        <div className="grid grid-cols-1 gap-1.5">
          {diffKeys.length === 0 ? (
            <p className="text-xs text-gray-500 italic">两个方案参数完全相同</p>
          ) : (
            diffKeys.map(key => (
              <div key={key} className="flex justify-between items-center text-xs bg-gray-800/80 rounded px-2 py-1">
                <span className="text-gray-400">{PARAM_LABELS[key] || key}</span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 line-through">{formatValue(key, otherParams[key as keyof DesignParams])}</span>
                  <span className="text-white font-medium">→ {formatValue(key, params[key as keyof DesignParams])}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <button
        onClick={onSelect}
        className={`w-full py-2.5 rounded-lg text-sm font-bold text-white ${accentColor} hover:opacity-90 transition-opacity`}
      >
        ✨ 选择此方案继续细调
      </button>
    </div>
  )
}

export default function ComparisonView() {
  const schemeARef = useRef<HTMLDivElement>(null)
  const schemeBRef = useRef<HTMLDivElement>(null)
  const { schemeA, schemeB, applyScheme, exitComparison } = useDesignStore()

  const diffKeys = useMemo(() => {
    if (!schemeA || !schemeB) return []
    return diffParams(schemeA, schemeB)
  }, [schemeA, schemeB])

  useEffect(() => {
    if (schemeA && schemeARef.current) {
      schemeARef.current.innerHTML = generateSvg(schemeA)
    }
  }, [schemeA])

  useEffect(() => {
    if (schemeB && schemeBRef.current) {
      schemeBRef.current.innerHTML = generateSvg(schemeB)
    }
  }, [schemeB])

  if (!schemeA || !schemeB) return null

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-6 overflow-auto">
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-bold text-white">⚖️ 方案对比</h2>
        <span className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded">
          共 {diffKeys.length} 处差异
        </span>
        <button
          onClick={exitComparison}
          className="ml-4 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-sm text-gray-300"
        >
          返回编辑
        </button>
      </div>
      <div className="flex items-start gap-6 flex-wrap justify-center">
        <SchemeCard
          label="A"
          params={schemeA}
          accentColor="bg-blue-600"
          borderColor="border-blue-500/50"
          onSelect={() => applyScheme('A')}
          containerRef={schemeARef}
          diffKeys={diffKeys}
          otherParams={schemeB}
        />
        <div className="flex items-center justify-center pt-48">
          <div className="text-4xl text-gray-600 font-light">VS</div>
        </div>
        <SchemeCard
          label="B"
          params={schemeB}
          accentColor="bg-emerald-600"
          borderColor="border-emerald-500/50"
          onSelect={() => applyScheme('B')}
          containerRef={schemeBRef}
          diffKeys={diffKeys}
          otherParams={schemeA}
        />
      </div>
    </div>
  )
}
