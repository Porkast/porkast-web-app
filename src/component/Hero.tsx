import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { GeneratedAvatar, UserAvatar } from './AvatarArtwork'

type HeroByline = {
    imageUrl?: string
    name?: string
    /** Use the procedural avatar background when no image is set (in-app user avatars only). */
    allowGenerated?: boolean
    seedKey?: string
}

export type PageHeroProps = {
    coverImage?: string
    coverFallbacks?: Array<string | undefined | null>
    coverTag?: string
    coverMono?: string
    /** When no cover image exists, render the generated avatar artwork seeded by this key. */
    coverGeneratedSeed?: string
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
    coverGeneratedSeed,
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
    const coverKey = candidates.join('|')

    useEffect(() => {
        setCoverIndex(0)
    }, [coverKey])

    const activeCover = candidates[coverIndex]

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
                ) : coverGeneratedSeed ? (
                    <GeneratedAvatar
                        name={coverMono || bylineAvatar?.name || 'P'}
                        seedKey={coverGeneratedSeed}
                        className="pk-cover-art"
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
                            <UserAvatar
                                imageUrl={bylineAvatar?.imageUrl}
                                name={bylineAvatar?.name}
                                seedKey={bylineAvatar?.seedKey || bylineAvatar?.name}
                                allowGenerated={bylineAvatar?.allowGenerated === true}
                                alt=""
                            />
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
