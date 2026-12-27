import { useEffect, useRef } from 'react'

/**
 * Web port of the iOS `PosterArtwork` / `PosterPalette` renderer.
 * Procedurally draws the keyword poster background on a <canvas>:
 * diagonal stripes + one of three motifs (sun & hills, broadcast waves, waveform),
 * seeded by the keyword + subscription id so each card keeps a stable identity.
 */

export type PosterPalette = {
    top: string
    bottom: string
    accent: string
    ink: string
}

export const POSTER_PALETTES: PosterPalette[] = [
    { top: 'rgb(245,171,201)', bottom: 'rgb(235,130,173)', accent: 'rgb(230,69,48)', ink: 'rgb(28,26,51)' },
    { top: 'rgb(122,212,207)', bottom: 'rgb(59,168,176)', accent: 'rgb(250,158,64)', ink: 'rgb(23,36,51)' },
    { top: 'rgb(252,212,128)', bottom: 'rgb(245,168,82)', accent: 'rgb(61,92,219)', ink: 'rgb(38,31,46)' },
    { top: 'rgb(191,176,250)', bottom: 'rgb(148,125,230)', accent: 'rgb(250,140,158)', ink: 'rgb(31,26,56)' },
    { top: 'rgb(163,201,250)', bottom: 'rgb(105,161,235)', accent: 'rgb(247,189,77)', ink: 'rgb(23,28,56)' },
    { top: 'rgb(186,230,186)', bottom: 'rgb(125,201,150)', accent: 'rgb(230,92,112)', ink: 'rgb(26,41,36)' },
]

export function posterPalette(seed: bigint): PosterPalette {
    return POSTER_PALETTES[Number(seed % BigInt(POSTER_PALETTES.length))]
}

/** FNV-1a 64-bit hash, same as the iOS `stableHash`. */
export function stableHash(value: string): bigint {
    let hash = 14695981039346656037n
    for (const byte of new TextEncoder().encode(value)) {
        hash ^= BigInt(byte)
        hash = (hash * 1099511628211n) & 0xffffffffffffffffn
    }
    return hash
}

const frac = (seed: bigint, shift: number): number => {
    const bits = (seed >> BigInt(shift & 0x3f)) & 0xffffn
    return Number(bits) / 0xffff
}

export function flagEmoji(country: string | null | undefined): string | null {
    const code = (country || '').trim().toUpperCase()
    if (code.length !== 2 || !/^[A-Z]{2}$/.test(code)) return null
    return String.fromCodePoint(
        0x1f1e6 + code.charCodeAt(0) - 65,
        0x1f1e6 + code.charCodeAt(1) - 65,
    )
}

export function drawPosterArtwork(ctx: CanvasRenderingContext2D, w: number, h: number, seed: bigint) {
    const palette = posterPalette(seed)
    const motif = Number((seed >> 8n) % 3n)

    // Gradient background (top-leading -> bottom-right)
    const gradient = ctx.createLinearGradient(0, 0, w, h)
    gradient.addColorStop(0, palette.top)
    gradient.addColorStop(1, palette.bottom)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, w, h)

    // Diagonal stripes
    const spacing = 14
    let x = -h
    while (x < w + h) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x + h, h)
        ctx.strokeStyle = hexToRgba(palette.ink, 0.05)
        ctx.lineWidth = 1
        ctx.stroke()
        x += spacing
    }

    if (motif === 0) drawSunAndHills(ctx, w, h, seed, palette)
    else if (motif === 1) drawBroadcastWaves(ctx, w, h, seed, palette)
    else drawWaveform(ctx, w, h, seed, palette)
}

function drawSunAndHills(ctx: CanvasRenderingContext2D, w: number, h: number, seed: bigint, palette: PosterPalette) {
    const sunRadius = w * (0.16 + frac(seed, 16) * 0.05)
    const cx = w * (0.68 + frac(seed, 24) * 0.14)
    const cy = h * (0.28 + frac(seed, 32) * 0.06)
    ctx.beginPath()
    ctx.arc(cx, cy, sunRadius, 0, Math.PI * 2)
    ctx.fillStyle = palette.accent
    ctx.fill()

    const layers = [
        { baseline: 0.74, amplitude: 0.10, color: hexToRgba(palette.ink, 0.18) },
        { baseline: 0.82, amplitude: 0.09, color: hexToRgba(palette.bottom, 0.95) },
        { baseline: 0.90, amplitude: 0.07, color: hexToRgba(palette.ink, 0.82) },
    ]
    layers.forEach((layer, index) => {
        const baseline = h * (layer.baseline + frac(seed, 40 + index * 8) * 0.03)
        const amplitude = h * layer.amplitude
        const phase = frac(seed, 48 + index * 8)
        ctx.beginPath()
        ctx.moveTo(0, h)
        ctx.lineTo(0, baseline)
        ctx.bezierCurveTo(
            w * (0.28 + phase * 0.18), baseline - amplitude,
            w * (0.62 + phase * 0.16), baseline + amplitude * 0.7,
            w, baseline + amplitude * 0.15,
        )
        ctx.lineTo(w, h)
        ctx.closePath()
        ctx.fillStyle = layer.color
        ctx.fill()
    })
}

function drawBroadcastWaves(ctx: CanvasRenderingContext2D, w: number, h: number, seed: bigint, palette: PosterPalette) {
    const ox = w * (0.28 + frac(seed, 16) * 0.1)
    const oy = h * (0.78 + frac(seed, 24) * 0.06)
    for (let ring = 1; ring <= 5; ring++) {
        const radius = w * (0.16 * ring + frac(seed, 32) * 0.04)
        ctx.beginPath()
        ctx.arc(ox, oy, radius, 0, Math.PI * 2)
        ctx.strokeStyle = hexToRgba(palette.ink, ring % 2 === 0 ? 0.22 : 0.42)
        ctx.lineWidth = ring === 1 ? 4 : 2
        ctx.stroke()
    }
    ctx.beginPath()
    ctx.arc(ox, oy, 10, 0, Math.PI * 2)
    ctx.fillStyle = palette.accent
    ctx.fill()

    const dotCount = 3 + Math.floor(frac(seed, 40) * 3)
    for (let dot = 0; dot < dotCount; dot++) {
        const angle = frac(seed, 48 + dot * 5) * Math.PI * 0.9 + Math.PI * 1.05
        const distance = w * (0.22 + frac(seed, 56 + dot * 5) * 0.3)
        const px = ox + Math.cos(angle) * distance
        const py = oy + Math.sin(angle) * distance
        const size = 4 + frac(seed, 64 + dot * 5) * 6
        ctx.beginPath()
        ctx.arc(px, py, size / 2, 0, Math.PI * 2)
        ctx.fillStyle = hexToRgba(palette.ink, 0.6)
        ctx.fill()
    }
}

function drawWaveform(ctx: CanvasRenderingContext2D, w: number, h: number, seed: bigint, palette: PosterPalette) {
    const baseY = h * 0.72
    const barCount = 15
    const spacing = w * 0.045
    const barWidth = w * 0.028
    const totalWidth = spacing * (barCount - 1) + barWidth
    const startX = (w - totalWidth) / 2

    for (let bar = 0; bar < barCount; bar++) {
        const amplitude = h * (0.06 + frac(seed, 16 + bar * 4) * 0.22)
        const bx = startX + bar * spacing
        drawRoundedRect(ctx, bx, baseY - amplitude, barWidth, amplitude * 2, barWidth / 2)
        ctx.fillStyle = bar % 4 === 0 ? palette.accent : hexToRgba(palette.ink, 0.55)
        ctx.fill()
    }

    const sunRadius = w * 0.11
    ctx.beginPath()
    ctx.arc(w * 0.74, h * 0.22, sunRadius, 0, Math.PI * 2)
    ctx.strokeStyle = palette.accent
    ctx.lineWidth = 6
    ctx.stroke()
}

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    const radius = Math.min(r, w / 2, h / 2)
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.arcTo(x + w, y, x + w, y + h, radius)
    ctx.arcTo(x + w, y + h, x, y + h, radius)
    ctx.arcTo(x, y + h, x, y, radius)
    ctx.arcTo(x, y, x + w, y, radius)
    ctx.closePath()
}

/** Converts `rgb(r, g, b)` palette strings into rgba with the given alpha. */
function hexToRgba(color: string, alpha: number): string {
    const match = color.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/)
    if (!match) return color
    return `rgba(${match[1]}, ${match[2]}, ${match[3]}, ${alpha})`
}

type PosterArtworkProps = {
    seed: bigint
    className?: string
}

/** Canvas background renderer for a keyword poster. */
export function PosterArtwork({ seed, className }: PosterArtworkProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const draw = () => {
            const rect = canvas.getBoundingClientRect()
            if (rect.width === 0 || rect.height === 0) return
            const dpr = window.devicePixelRatio || 1
            canvas.width = Math.round(rect.width * dpr)
            canvas.height = Math.round(rect.height * dpr)
            const ctx = canvas.getContext('2d')
            if (!ctx) return
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, rect.width, rect.height)
            drawPosterArtwork(ctx, rect.width, rect.height, seed)
        }
        draw()
        const observer = new ResizeObserver(draw)
        observer.observe(canvas)
        return () => observer.disconnect()
    }, [seed])

    return <canvas ref={canvasRef} className={className} aria-hidden="true" />
}

/** Deterministic faux barcode rendered on the poster ticket, matching iOS `FauxBarcodeView`. */
export function FauxBarcode({ seed }: { seed: bigint }) {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const width = 60
        const height = 30
        const dpr = window.devicePixelRatio || 1
        canvas.width = width * dpr
        canvas.height = height * dpr
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, width, height)

        let x = 0
        let state = seed & 0xffffffffffffffffn
        const mask = 0xffffffffffffffffn
        while (x < width) {
            state = (state * 6364136223846793005n + 1442695040888963407n) & mask
            const barWidth = Number((state >> 60n) % 3n + 1n) * 1.4
            ctx.fillStyle = 'rgba(248, 244, 238, 0.72)'
            ctx.fillRect(x, 0, barWidth, height)
            x += barWidth + Number((state >> 56n) % 3n + 1n)
        }
    }, [seed])

    return <canvas ref={canvasRef} className="pk-poster-barcode" width={60} height={30} aria-hidden="true" />
}
