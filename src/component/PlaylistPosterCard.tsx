import { Link } from 'react-router-dom'
import { formatDateTime, parseHtmlStrinText } from '../libs/Common'
import type { UserPlaylistDto } from '../types/playlist'
import { EditPlaylistInfoBtn } from './EditPlaylistInfo'
import { FauxBarcode, PosterArtwork, stableHash } from './PosterArtwork'

type PlaylistPosterCardProps = {
    item: UserPlaylistDto
    userId: string
    index: number
}

const ListIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3" aria-hidden="true">
        <path d="M4 6h10M4 12h10M4 18h7" />
        <circle cx="18" cy="7" r="1.5" />
        <path d="M19.5 7v8.5a2 2 0 1 1-3 0" />
    </svg>
)

export default function PlaylistPosterCard({ item, userId, index }: PlaylistPosterCardProps) {
    const href = `/playlist/${userId}/${item.Id}`
    const seed = stableHash(`${item.PlaylistName}|${item.Id}`)

    const descriptionText = parseHtmlStrinText(item.Description || '').replace(/\s+/g, ' ').trim()
    const subtitle = descriptionText || 'Freshly created podcast collection'
    const itemCount = item.Count ?? 0
    const itemsText = `${itemCount} item${itemCount === 1 ? '' : 's'}`
    const createdText = item.RegDate ? formatDateTime(item.RegDate.toLocaleString()) : '—'

    const posterContent = (
        <>
            <div className="pk-poster-top">
                <span className="pk-poster-index">PL / {String(index).padStart(2, '0')}</span>
                <span className="pk-poster-country pk-poster-count">
                    <ListIcon />
                    {itemCount}
                </span>
            </div>
            <h2 className="pk-poster-title">{item.PlaylistName}</h2>
            <p className="pk-poster-sub pk-poster-sub--clamp">{subtitle}</p>
        </>
    )

    return (
        <article className="group relative pk-poster-card has-[details[open]]:z-30">
            <div className="pk-poster-art">
                <PosterArtwork seed={seed} className="pk-poster-canvas" />
                <Link
                    to={href}
                    className="pk-poster-overlay focus-visible:ring-2 focus-visible:ring-[var(--pk-accent)]/40"
                    aria-label={`${item.PlaylistName}, ${itemsText}`}
                >
                    {posterContent}
                </Link>
            </div>

            <div className="pk-poster-menu absolute top-2.5 right-2.5 z-20">
                <EditPlaylistInfoBtn CreatorId={userId!} PlaylistId={item.Id} />
            </div>

            <div className="pk-poster-ticket">
                <div className="pk-poster-dash" aria-hidden="true" />

                <div className="pk-poster-ticket-row">
                    <div className="pk-poster-ticket-cell">
                        <span className="pk-poster-label">Items</span>
                        <strong className="pk-poster-value pk-poster-value--mono">{itemsText}</strong>
                    </div>
                    <FauxBarcode seed={seed} />
                </div>

                <div className="pk-poster-ticket-row">
                    <div className="pk-poster-ticket-cell">
                        <span className="pk-poster-label">Created</span>
                        <span className="pk-poster-value">{createdText}</span>
                    </div>
                    <Link to={href} className="pk-poster-cta">
                        Open
                        <span className="pk-poster-cta-arrow" aria-hidden="true">→</span>
                    </Link>
                </div>
            </div>
        </article>
    )
}
