import { Link, useLocation, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Header from '../component/Header'
import PageHero from '../component/Hero'
import AudioPlayButton from '../component/AudioPlayButton'
import { useAppContext } from '../component/AppContext'
import AddListenLaterButton from '../component/AddListenLaterButton'
import AddToPlaylistButton from '../component/AddToPlaylistButton'
import ShowNotesViewer from '../component/ShowNotesViewer'
import { getPodcastEpisodeInfo } from '../libs/Itunes'
import { removeTextColorStyles } from '../libs/Common'
import type { FeedItem } from '../types/feed_item'
import type { FeedChannel } from '../types/feed_channel'
import Loading from '../component/Loading'
import ContentUnavailable from '../component/ContentUnavailable'
import NotFound from './NotFound'
import { CONTENT_REPORT_EMAIL } from '../libs/contentFilter'
import { feedItemToQueueItem } from '../types/audio_player'

const RssIcon = () => (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <path d="M3 12.4a2.6 2.6 0 0 1 2.6 2.6" />
        <path d="M3 8.2a6.8 6.8 0 0 1 6.8 6.8" />
        <path d="M3 4a11 11 0 0 1 11 11" />
    </svg>
)

const LinkIcon = () => (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7.4 10.6a3.4 3.4 0 0 0 5.1 0l2-2a3.4 3.4 0 0 0-4.8-4.8L8.6 4.9" />
        <path d="M10.6 7.4a3.4 3.4 0 0 0-5.1 0l-2 2a3.4 3.4 0 0 0 4.8 4.8l1.1-1.1" />
    </svg>
)

export default function PodcastEpisodePage() {
    const { channelId, '*': rawItemId } = useParams()
    const { search } = useLocation()
    const { playEpisode } = useAppContext()
    const [episode, setEpisode] = useState<FeedItem | null>(null)
    const [podcastInfo, setPodcastInfo] = useState<FeedChannel | null>(null)
    const [loadFailed, setLoadFailed] = useState(false)

    useEffect(() => {
        if (!channelId || !rawItemId) return
        let cancelled = false
        setLoadFailed(false)
        getPodcastEpisodeInfo(channelId, rawItemId, search).then(data => {
            if (cancelled) return
            setEpisode(data.episode as any)
            setPodcastInfo(data.podcast as any)
        }).catch(() => {
            if (cancelled) return
            setLoadFailed(true)
        })
        return () => {
            cancelled = true
        }
    }, [channelId, rawItemId, search])

    useEffect(() => {
        if (episode?.Title) {
            document.title = podcastInfo?.Title ? `${episode.Title} – ${podcastInfo.Title}` : `${episode.Title} – Porkast`
        }
    }, [episode, podcastInfo])

    if (!channelId || !rawItemId) {
        return <NotFound />
    }

    if (loadFailed) {
        return (
            <Header>
                <ContentUnavailable />
            </Header>
        )
    }

    if (!episode || !podcastInfo) return <Loading />

    const podcastChannelLink = "/podcast/" + episode.ChannelId
    const formatDescription = removeTextColorStyles(episode.Description)

    const playerParams: AudioPlayerParams = {
        id: episode.GUID || episode.EnclosureUrl,
        itemId: episode.GUID,
        channelId: episode.ChannelId,
        title: episode.Title,
        artist: episode.Author || podcastInfo.Title,
        channelTitle: podcastInfo.Title || episode.ChannelTitle,
        cover: episode.ImageUrl || podcastInfo.ImageUrl,
        src: episode.EnclosureUrl,
        duration: episode.Duration,
    }

    const queueItem = feedItemToQueueItem(episode, podcastInfo.ImageUrl)
    if (!queueItem.channelTitle && podcastInfo.Title) {
        queueItem.channelTitle = podcastInfo.Title
    }

    const subtitleParts = [podcastInfo.Author ? `By ${podcastInfo.Author}` : '', episode.PubDate || ''].filter(Boolean)

    return (
        <Header>
            <PageHero
                coverImage={episode.ImageUrl || podcastInfo.ImageUrl}
                coverFallbacks={[episode.ChannelImageUrl, podcastInfo.ImageUrl, ...(podcastInfo.FallbackImageUrls || [])]}
                coverTag="Episode"
                coverMono={(episode.Title || 'E').trim().charAt(0).toUpperCase()}
                title={episode.Title}
                subtitle={subtitleParts.join(' · ') || undefined}
                bylineAvatar={{ imageUrl: podcastInfo.ImageUrl, name: podcastInfo.Title || episode.ChannelTitle }}
                bylineName={<Link to={podcastChannelLink}>{podcastInfo.Title || episode.ChannelTitle}</Link>}
                meta={episode.Duration || undefined}
                actions={
                    <>
                        <AudioPlayButton
                            data={playerParams}
                            onPlay={() => {
                                playEpisode(queueItem, {
                                    items: [queueItem],
                                    sourceTitle: podcastInfo.Title || episode.ChannelTitle || '',
                                    sourceKey: `episode:${episode.ChannelId}:${episode.GUID}`,
                                    hasMore: false,
                                })
                            }}
                        />
                        <AddListenLaterButton userId={''} itemId={episode.GUID} channelId={podcastInfo.Id} />
                        <AddToPlaylistButton itemTitle={podcastInfo.Title} itemId={episode.GUID} channelId={podcastInfo.Id} />
                        {episode.FeedLink ? (
                            <a
                                className="pk-sq-btn"
                                href={episode.FeedLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="RSS feed"
                                title="RSS feed"
                            >
                                <RssIcon />
                            </a>
                        ) : null}
                        {episode.Link ? (
                            <a
                                className="pk-sq-btn"
                                href={episode.Link}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Episode link"
                                title="Episode link"
                            >
                                <LinkIcon />
                            </a>
                        ) : null}
                    </>
                }
            />

            <div className="pk-panel mt-8">
                <h2 className="pk-panel-title">Show Notes</h2>
                <div className="text-[14.5px] leading-relaxed text-[var(--pk-ink-2)] break-words [&_a]:text-[var(--pk-accent-ink)] [&_a]:underline">
                    <ShowNotesViewer data={{ description: formatDescription }} />
                </div>
            </div>

            {podcastInfo.Copyright ? (
                <p className="mt-4 text-xs text-[var(--pk-ink-3)] break-words">{podcastInfo.Copyright}</p>
            ) : null}

            <div className="w-full flex justify-center pb-4 pt-2">
                <a
                    className="text-xs text-[var(--pk-ink-3)] hover:text-[var(--pk-ink-1)] transition-colors"
                    href={`mailto:${CONTENT_REPORT_EMAIL}?subject=${encodeURIComponent('Content report')}`}
                >
                    Report content
                </a>
            </div>
        </Header>
    )
}
