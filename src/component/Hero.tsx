import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

type HeroByline = {
    imageUrl?: string
    name?: string
}

export type PageHeroProps = {
    coverImage?: string
    coverFallbacks?: Array<string | undefined | null>
    coverTag?: string
    coverMono?: string
    title: ReactNode
    subtitle?: ReactNode
    bylineAvatar?: HeroByline
    bylineName: ReactNode
    meta?: ReactNode
    actions?: ReactNode
    className?: string
}

function normalize(url?: string | null): string {
    if (!url) return ''
    const trimmed = url.trim()
    if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return ''
    return trimmed
}

export default function PageHero({
    coverImage,
    coverFallbacks,
    coverTag,
    coverMono,
    title,
    subtitle,
    bylineAvatar,
    bylineName,
    meta,
    actions,
    className,
}: PageHeroProps) {
    const candidates = useMemo(() => {
        const list = [coverImage, ...(coverFallbacks || [])].map(normalize).filter(Boolean)
        return Array.from(new Set(list))
    }, [coverImage, coverFallbacks])

    const [coverIndex, setCoverIndex] = useState(0)
    const [avatarFailed, setAvatarFailed] = useState(false)
    const coverKey = candidates.join('|')

    useEffect(() => {
        setCoverIndex(0)
    }, [coverKey])

    useEffect(() => {
        setAvatarFailed(false)
    }, [bylineAvatar?.imageUrl])

    const activeCover = candidates[coverIndex]
    const avatarUrl = normalize(bylineAvatar?.imageUrl)
    const showAvatarImage = Boolean(avatarUrl) && !avatarFailed
    const avatarInitial = (bylineAvatar?.name || 'P').trim().charAt(0).toUpperCase()

    return (
        <section className={`pk-hero ${className || ''}`}>
            <div className="pk-hero-cover">
                {activeCover ? (
                    <img
                        key={activeCover}
                        src={activeCover}
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={() => setCoverIndex((index) => index + 1)}
                    />
                ) : (
                    <span className="pk-cover-mono" aria-hidden="true">{coverMono || 'P'}</span>
                )}
                {coverTag ? <span className="pk-cover-tag">{coverTag}</span> : null}
            </div>

            <div className="pk-hero-body">
                <h1 className="pk-hero-title">{title}</h1>
                {subtitle ? <p className="pk-hero-sub">{subtitle}</p> : null}

                <div className="pk-hero-meta">
                    <span className="pk-byline">
                        <span className="pk-byline-av" aria-hidden="true">
                            {showAvatarImage ? (
                                <img
                                    src={avatarUrl}
                                    alt=""
                                    referrerPolicy="no-referrer"
                                    onError={() => setAvatarFailed(true)}
                                />
                            ) : (
                                avatarInitial
                            )}
                        </span>
                        <span className="pk-byline-name">{bylineName}</span>
                        {meta ? (
                            <>
                                <span className="pk-dot" aria-hidden="true">·</span>
                                <span className="pk-count">{meta}</span>
                            </>
                        ) : null}
                    </span>

                    {actions ? <span className="pk-hero-actions">{actions}</span> : null}
                </div>
            </div>
        </section>
    )
}
