import { useEffect, useId, useMemo, useState } from 'react'
import { stableHash } from './PosterArtwork'

/**
 * Procedurally generated fallback avatar background for users without an avatar image.
 * Deliberately uses a different visual language from the poster cards (no diagonal
 * stripes / ticket motifs): soft aurora blobs, orbits, rays, waves and dot fields.
 * Seeded by the user identity so the same user always gets the same artwork.
 */

type AvatarPalette = {
    from: string
    to: string
    accent: string
    ink: string
}

const AVATAR_PALETTES: AvatarPalette[] = [
    { from: '#ff9a8b', to: '#ff5c8a', accent: '#ffd6a5', ink: '#35102b' },
    { from: '#5eead4', to: '#0d9488', accent: '#fde68a', ink: '#04221f' },
    { from: '#8b7bf7', to: '#4c2fd0', accent: '#f9a8d4', ink: '#f6f3ff' },
    { from: '#ffd166', to: '#ff8a3d', accent: '#fff3b0', ink: '#3b2003' },
    { from: '#7dd3fc', to: '#1d6fd8', accent: '#fef08a', ink: '#041f3d' },
    { from: '#f9a8d4', to: '#db2777', accent: '#fde68a', ink: '#3a0a23' },
    { from: '#bef264', to: '#16a34a', accent: '#fef9c3', ink: '#0c2a11' },
    { from: '#475569', to: '#141b2d', accent: '#fbbf24', ink: '#eef2ff' },
]

const frac = (seed: bigint, shift: number): number => {
    const bits = (seed >> BigInt(shift & 0x3f)) & 0xffffn
    return Number(bits) / 0xffff
}

function buildSeed(seedKey: string): bigint {
    return stableHash(`avatar|${seedKey || 'porkast'}`)
}

function normalizeImageUrl(url?: string | null): string {
    if (!url) return ''
    const trimmed = url.trim()
    if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return ''
    return trimmed
}

function initialOf(name?: string): string {
    return (name || 'P').trim().charAt(0).toUpperCase() || 'P'
}

function PaletteBackground({ from, to, id }: { from: string; to: string; id: string }) {
    return (
        <>
            <defs>
                <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={from} />
                    <stop offset="100%" stopColor={to} />
                </linearGradient>
            </defs>
            <rect width="100" height="100" fill={`url(#${id})`} />
        </>
    )
}

function AvatarMotif({ motif, seed, palette, gradientId }: { motif: number; seed: bigint; palette: AvatarPalette; gradientId: string }) {
    switch (motif) {
        case 0: {
            // Soft aurora blobs
            const cx1 = 24 + frac(seed, 8) * 26
            const cy1 = 30 + frac(seed, 16) * 24
            const r1 = 34 + frac(seed, 24) * 18
            const cx2 = 62 + frac(seed, 32) * 24
            const cy2 = 62 + frac(seed, 40) * 22
            const r2 = 30 + frac(seed, 48) * 20
            return (
                <g>
                    <circle cx={cx1} cy={cy1} r={r1} fill={palette.accent} opacity="0.45" />
                    <circle cx={cx2} cy={cy2} r={r2} fill={palette.ink} opacity="0.16" />
                    <circle cx={90 - cx1 * 0.4} cy={18 + frac(seed, 20) * 18} r={16 + frac(seed, 36) * 10} fill="#ffffff" opacity="0.2" />
                </g>
            )
        }
        case 1: {
            // Orbit rings
            const cx = 38 + frac(seed, 8) * 28
            const cy = 46 + frac(seed, 16) * 22
            return (
                <g fill="none">
                    <circle cx={cx} cy={cy} r="26" stroke={palette.ink} strokeWidth="3" opacity="0.22" />
                    <circle cx={cx} cy={cy} r="40" stroke={palette.ink} strokeWidth="2" opacity="0.16" strokeDasharray="7 6" />
                    <circle cx={cx} cy={cy} r="13" fill={palette.accent} opacity="0.85" />
                    <circle cx={cx + 28} cy={cy - 26} r="5" fill={palette.ink} opacity="0.45" />
                </g>
            )
        }
        case 2: {
            // Sunburst rays from corner
            const rays = 7
            return (
                <g>
                    {Array.from({ length: rays }).map((_, i) => {
                        const angle = (i * (90 / rays) + frac(seed, 8) * 12) * (Math.PI / 180)
                        const x2 = Math.cos(angle) * 130
                        const y2 = Math.sin(angle) * 130
                        return (
                            <line
                                key={i}
                                x1="0"
                                y1="0"
                                x2={x2}
                                y2={y2}
                                stroke={i % 2 === 0 ? palette.accent : palette.ink}
                                strokeWidth={i % 2 === 0 ? 11 : 5}
                                opacity={i % 2 === 0 ? 0.35 : 0.16}
                                strokeLinecap="round"
                            />
                        )
                    })}
                    <circle cx={18 + frac(seed, 24) * 16} cy={18 + frac(seed, 32) * 16} r="15" fill={palette.ink} opacity="0.14" />
                </g>
            )
        }
        case 3: {
            // Wave bands
            const phase = frac(seed, 8)
            return (
                <g>
                    <path
                        d={`M0 ${54 + phase * 8} C 22 ${34 + phase * 6}, 44 ${76 - phase * 8}, 66 ${52} S 94 ${38 + phase * 6}, 100 ${50}`}
                        fill="none"
                        stroke={palette.accent}
                        strokeWidth="12"
                        strokeLinecap="round"
                        opacity="0.5"
                    />
                    <path
                        d={`M0 ${76 - phase * 4} C 26 ${58}, 48 ${96}, 72 ${74} S 96 ${62}, 100 ${70}`}
                        fill="none"
                        stroke={palette.ink}
                        strokeWidth="7"
                        strokeLinecap="round"
                        opacity="0.2"
                    />
                    <circle cx={78 + phase * 8} cy={22 + phase * 10} r="10" fill={palette.accent} opacity="0.7" />
                </g>
            )
        }
        case 4: {
            // Dot field
            const cell = 16
            const dots = []
            for (let row = 0; row < 7; row++) {
                for (let col = 0; col < 7; col++) {
                    const jitter = frac(seed, (row * 7 + col) * 3 + 8)
                    const radius = 1.2 + jitter * 3.2
                    dots.push(
                        <circle
                            key={`${row}-${col}`}
                            cx={8 + col * cell + jitter * 3}
                            cy={8 + row * cell + jitter * 2}
                            r={radius}
                            fill={jitter > 0.82 ? palette.accent : palette.ink}
                            opacity={0.14 + jitter * 0.22}
                        />,
                    )
                }
            }
            return <g>{dots}</g>
        }
        default: {
            // Mosaic tiles
            const u = 18 + frac(seed, 8) * 8
            return (
                <g>
                    <rect x={-10} y={-10} width={u * 2.4} height={u * 2.4} rx="8" fill={palette.accent} opacity="0.42" transform="rotate(18 20 20)" />
                    <rect x={52} y={46} width={u * 1.8} height={u * 1.8} rx="7" fill={palette.ink} opacity="0.18" transform="rotate(-16 70 70)" />
                    <circle cx={74} cy={24} r="17" fill="#ffffff" opacity="0.18" />
                    <rect x={12} y={64} width={u * 1.2} height={u * 1.2} rx="6" fill={palette.ink} opacity="0.22" transform="rotate(28 28 78)" />
                </g>
            )
        }
    }
}

export function GeneratedAvatar({
    name,
    seedKey,
    className,
}: {
    name?: string
    seedKey?: string
    className?: string
}) {
    const gradientId = useId().replace(/[:]/g, '')
    const seed = useMemo(() => buildSeed(seedKey || name || 'porkast'), [seedKey, name])
    const palette = AVATAR_PALETTES[Number(seed % BigInt(AVATAR_PALETTES.length))]
    const motif = Number((seed >> 12n) % 6n)
    const initial = initialOf(name)

    return (
        <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="xMidYMid slice"
            className={className || 'pk-avatar-art'}
            aria-hidden="true"
        >
            <PaletteBackground from={palette.from} to={palette.to} id={gradientId} />
            <AvatarMotif motif={motif} seed={seed} palette={palette} gradientId={gradientId} />
            <text
                x="50"
                y="52"
                textAnchor="middle"
                dominantBaseline="middle"
                fill={palette.ink}
                fontSize="44"
                fontWeight="700"
                fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                style={{ letterSpacing: '-0.02em' }}
            >
                {initial}
            </text>
        </svg>
    )
}

type UserAvatarProps = {
    imageUrl?: string | null
    name?: string
    seedKey?: string
    /** When false, falls back to a plain initial (used for shared/public pages). */
    allowGenerated?: boolean
    alt?: string
    className?: string
}

/**
 * Avatar used inside the Porkast web app: shows the user's avatar image when set,
 * otherwise a procedurally generated background avatar (unique per user).
 */
export function UserAvatar({
    imageUrl,
    name,
    seedKey,
    allowGenerated = true,
    alt,
    className,
}: UserAvatarProps) {
    const url = normalizeImageUrl(imageUrl)
    const [failedUrl, setFailedUrl] = useState<string | null>(null)
    const showImage = Boolean(url) && failedUrl !== url

    useEffect(() => {
        setFailedUrl(null)
    }, [url])

    if (showImage) {
        return (
            <img
                key={url}
                src={url}
                alt={alt || name || 'Avatar'}
                referrerPolicy="no-referrer"
                className={className || 'pk-avatar-img'}
                onError={() => setFailedUrl(url)}
            />
        )
    }

    if (allowGenerated) {
        return <GeneratedAvatar name={name} seedKey={seedKey || name} className={className || 'pk-avatar-art'} />
    }

    return <span className={className || 'pk-avatar-initial'}>{initialOf(name)}</span>
}
