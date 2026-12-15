import { useEffect, useMemo, useState } from 'react'
import parse from 'html-react-parser'
import { Link } from 'react-router-dom'
import AudioPlayButton from './AudioPlayButton'
import AddListenLaterButton from './AddListenLaterButton'
import AddToPlaylistButton from './AddToPlaylistButton'
import { parseHtmlStrinText } from '../libs/Common'
import { buildPodcastEpisodePath } from '../libs/episodeUrl'

type ExcludeFunction = (channelTitle: string, feedId: string) => void

type EpisodeCardProps = {
    data: {
        itemId: string;
        channelId: string;
        title: string;
        description: string;
        image: string;
        fallbackImages?: Array<string | undefined | null>;
        link: string;
        rssLink: string;
        channelName: string;
        authorName: string;
        pubDate: string;
        audioLength: string;
        audioSrc: string;
        showExcludeBtn?: boolean;
        hideListenLaterBtn?: boolean;
        hideAddToPlaylistBtn?: boolean;
    };
    onExcludeModalBtnClick?: ExcludeFunction;
    onPlay?: () => void;
};

function normalizeUrl(url?: string | null): string {
    if (!url) return ''
    const trimmed = url.trim()
    if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return ''
    return trimmed
}

function shortDateLabel(pubDate: string): string {
    if (!pubDate) return ''
    const parsed = new Date(pubDate)
    if (Number.isNaN(parsed.getTime())) return ''
    return parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

const ChevronRightIcon = () => (
    <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 4l5 5-5 5" />
    </svg>
)

const ExternalLinkIcon = () => (
    <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10.5 2.8h4.7v4.7M15.2 2.8L8.1 9.9" />
        <path d="M13.4 10.3v3.9a1.2 1.2 0 0 1-1.2 1.2H3.7a1.2 1.2 0 0 1-1.2-1.2V5.7a1.2 1.2 0 0 1 1.2-1.2h3.9" />
    </svg>
)

const ExcludeIcon = () => (
    <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="9" cy="9" r="6.4" />
        <path d="M5.4 9h7.2" />
    </svg>
)

const RssIcon = () => (
    <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <path d="M3 12.4a2.6 2.6 0 0 1 2.6 2.6" />
        <path d="M3 8.2a6.8 6.8 0 0 1 6.8 6.8" />
        <path d="M3 4a11 11 0 0 1 11 11" />
    </svg>
)

export default function EpisodeCard(props: EpisodeCardProps) {
    const { data, onPlay } = props
    const podcastEpisodeLink = buildPodcastEpisodePath(data.channelId, data.itemId)
    const podcastChannelLink = '/podcast/' + data.channelId

    const displayTitle = (data.title || '').replace(/highlightPlaceholder/g, 'className="text-primary"')
    const displayAuthorName = (data.authorName || '').replace(/highlightPlaceholder/g, 'className="text-primary"')
    const displayChannelName = (data.channelName || '').replace(/highlightPlaceholder/g, 'className="text-primary"')
    const displayDescription = parseHtmlStrinText(data.description || '').replace(/\s+/g, ' ').trim()

    const artist = !data.authorName || data.authorName === 'null' ? displayChannelName : displayAuthorName

    const audioPlayerParams: AudioPlayerParams = {
        id: data.itemId || data.audioSrc,
        itemId: data.itemId,
        channelId: data.channelId,
        title: displayTitle,
        artist: artist,
        channelTitle: displayChannelName,
        cover: data.image,
        src: data.audioSrc,
        duration: data.audioLength,
    }

    const thumbCandidates = useMemo(() => {
        const list = [data.image, ...(data.fallbackImages || [])].map(normalizeUrl).filter(Boolean)
        return Array.from(new Set(list))
    }, [data.image, data.fallbackImages])

    const avatarCandidates = useMemo(() => {
        const list = [data.fallbackImages?.[0], data.fallbackImages?.[1], data.image].map(normalizeUrl).filter(Boolean)
        return Array.from(new Set(list))
    }, [data.image, data.fallbackImages])

    const [thumbIndex, setThumbIndex] = useState(0)
    const [avatarIndex, setAvatarIndex] = useState(0)
    const thumbKey = thumbCandidates.join('|')
    const avatarKey = avatarCandidates.join('|')

    useEffect(() => {
        setThumbIndex(0)
    }, [thumbKey])
    useEffect(() => {
        setAvatarIndex(0)
    }, [avatarKey])

    const thumbUrl = thumbCandidates[thumbIndex]
    const avatarUrl = avatarCandidates[avatarIndex]
    const dateTag = shortDateLabel(data.pubDate)
    const channelInitial = (data.channelName || 'P').replace(/<[^>]+>/g, '').trim().charAt(0).toUpperCase() || 'P'

    const onExcludeModalBtnClick = () => {
        if (props.onExcludeModalBtnClick) {
            props.onExcludeModalBtnClick(displayChannelName, data.channelId)
        }
    }

    return (
        <article className="pk-row">
            <Link
                to={podcastEpisodeLink}
                className="pk-thumb"
                aria-label={data.title || 'Episode'}
                title="Open episode"
            >
                {thumbUrl ? (
                    <img
                        key={thumbUrl}
                        src={thumbUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={() => setThumbIndex((index) => index + 1)}
                    />
                ) : null}
                {data.audioLength ? <span className="pk-dur">{data.audioLength}</span> : null}
            </Link>

            <div className="pk-row-body">
                <div className="pk-row-title">
                    <Link to={podcastEpisodeLink} className="pk-row-name">
                        {parse(displayTitle)}
                    </Link>
                    {dateTag ? <span className="pk-tag">{dateTag}</span> : null}
                </div>

                <div className="pk-row-author">
                    <span className="pk-av" aria-hidden="true">
                        {avatarUrl ? (
                            <img
                                key={avatarUrl}
                                src={avatarUrl}
                                alt=""
                                referrerPolicy="no-referrer"
                                onError={() => setAvatarIndex((index) => index + 1)}
                            />
                        ) : (
                            channelInitial
                        )}
                    </span>
                    <Link to={podcastChannelLink} className="pk-author-name">
                        {parse(displayChannelName)}
                    </Link>
                    {displayAuthorName && displayAuthorName !== 'null' && displayAuthorName.trim().length > 0 &&
                        displayAuthorName !== displayChannelName ? (
                        <>
                            <span className="pk-dot" aria-hidden="true">·</span>
                            <span className="pk-author-name">{parse(displayAuthorName)}</span>
                        </>
                    ) : null}
                </div>

                {displayDescription ? (
                    <Link to={podcastEpisodeLink} className="pk-row-desc" title="Open episode details">
                        {displayDescription}
                    </Link>
                ) : null}
            </div>

            <div className="pk-row-actions">
                <AudioPlayButton data={audioPlayerParams} onPlay={onPlay} />

                <div className="pk-row-icons">
                    {data.hideListenLaterBtn ? null : (
                        <AddListenLaterButton itemId={data.itemId} channelId={data.channelId} />
                    )}
                    {data.hideAddToPlaylistBtn ? null : (
                        <AddToPlaylistButton
                            itemId={data.itemId}
                            itemTitle={displayTitle}
                            channelId={data.channelId}
                        />
                    )}
                    {data.showExcludeBtn ? (
                        <button
                            type="button"
                            className="pk-icon-btn"
                            aria-label="Exclude this source"
                            title="Exclude this source from results"
                            onClick={onExcludeModalBtnClick}
                        >
                            <ExcludeIcon />
                        </button>
                    ) : null}
                    {data.rssLink ? (
                        <a
                            className="pk-icon-btn"
                            href={data.rssLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="RSS feed"
                            title="RSS feed"
                        >
                            <RssIcon />
                        </a>
                    ) : null}
                    {data.link ? (
                        <a
                            className="pk-icon-btn"
                            href={data.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Source link"
                            title="Source link"
                        >
                            <ExternalLinkIcon />
                        </a>
                    ) : null}
                    <Link
                        to={podcastEpisodeLink}
                        className="pk-icon-btn"
                        aria-label="Episode details"
                        title="Episode details"
                    >
                        <ChevronRightIcon />
                    </Link>
                </div>
            </div>
        </article>
    )
}
