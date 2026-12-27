import { Link } from 'react-router-dom'
import PageHero from './Hero'
import { CopyRSSLinkBtn } from './Share'
import XMLViewer from 'react-xml-viewer'

type RssSourceViewProps = {
    tag: string
    title: string
    byline: string
    rssLink: string
    copyLink: string
    tutorialTo: string
    xml: string
    coverMono?: string
    avatarUrl?: string
}

const xmlViewerCustomTheme = {
    overflowBreak: true,
    width: '100%',
    tagColor: '#e3bb8a',
    attributeKeyColor: '#c99767',
    attributeValueColor: '#a99c90',
    textColor: '#f8f4ee',
    separatorColor: '#7d7268',
    commentColor: '#7d7268',
    cdataColor: '#93b07e',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
}

const AppleIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="12" cy="12" r="2" />
        <path d="M12 2a10 10 0 0 0-7.07 17.07l1.42-1.42A8 8 0 1 1 12 20v2a10 10 0 0 0 0-20z" />
    </svg>
)

export default function RssSourceView({
    tag,
    title,
    byline,
    rssLink,
    copyLink,
    tutorialTo,
    xml,
    coverMono,
    avatarUrl,
}: RssSourceViewProps) {
    return (
        <>
            <PageHero
                coverTag={tag}
                coverMono={coverMono || (byline || 'P').trim().charAt(0).toUpperCase()}
                title={title}
                subtitle="Share this stream with any podcast player using the RSS link below."
                bylineAvatar={{ name: byline, imageUrl: avatarUrl }}
                bylineName={byline}
                meta="RSS source"
            />

            <div className="pk-panel mt-8 max-w-3xl">
                <h2 className="pk-panel-title">RSS Link</h2>
                <CopyRSSLinkBtn rssLink={copyLink} />
                <div className="mt-4 flex flex-wrap items-center gap-3">
                    <a
                        className="pk-pill pk-pill--ghost pk-pill--sm"
                        href={rssLink}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Open raw RSS
                    </a>
                    <Link
                        to={tutorialTo}
                        className="pk-pill pk-pill--sm"
                    >
                        <AppleIcon />
                        How to subscribe in Apple Podcasts?
                    </Link>
                </div>
                <p className="mt-4 text-xs text-[var(--pk-ink-3)] leading-relaxed">
                    Copy the RSS link and paste it into Apple Podcasts or your preferred podcast player to subscribe.
                </p>
            </div>

            <div className="pk-panel mt-5 max-w-3xl">
                <h2 className="pk-panel-title">Source preview</h2>
                <div className="pk-xml-wrap">
                    <XMLViewer collapsible theme={xmlViewerCustomTheme} xml={xml} />
                </div>
            </div>
        </>
    )
}
