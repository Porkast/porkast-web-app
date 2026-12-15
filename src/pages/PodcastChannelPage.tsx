import { useParams, useSearchParams } from 'react-router-dom'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Header from '../component/Header'
import EpisodeCard from '../component/EpisodeCard'
import PageHero from '../component/Hero'
import Pagination from '../component/Pagination'
import CollectionPlayButton from '../component/CollectionPlayButton'
import { useAppContext } from '../component/AppContext'
import parse from 'html-react-parser'
import { addLinkTagToUrl, removeTextColorStyles, replaceWithBr } from '../libs/Common'
import { getPodcastAllInfo } from '../libs/Itunes'
import Loading from '../component/Loading'
import ContentUnavailable from '../component/ContentUnavailable'
import { CONTENT_REPORT_EMAIL } from '../libs/contentFilter'
import { feedItemToQueueItem } from '../types/audio_player'
import type { FeedItem } from '../types/feed_item'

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

export default function PodcastChannelPage() {
    const { channelId } = useParams()
    const [searchParams] = useSearchParams()
    const { playEpisode, syncSourceQueue } = useAppContext()
    const page = searchParams.get('page') || '1'
    const currentPageNum = Math.max(1, parseInt(page) || 1)
    const [podcastData, setPodcastData] = useState<{ podcast: any; episodes: any[] } | null>(null)
    const [loadFailed, setLoadFailed] = useState(false)

    const allChannelItemsRef = useRef<FeedItem[]>([])
    const nextQueuePageRef = useRef(currentPageNum + 1)

    useEffect(() => {
        nextQueuePageRef.current = currentPageNum + 1
    }, [channelId, currentPageNum])

    useEffect(() => {
        if (!channelId) return
        getPodcastAllInfo(channelId).then(data => {
            const limit = 10
            const offset = (currentPageNum - 1) * limit
            allChannelItemsRef.current = Array.isArray(data.podcast?.Items) ? [...data.podcast.Items] : []
            data.episodes = data.episodes.slice(offset, offset + limit)
            data.podcast.Items = data.podcast.Items.slice(offset, offset + limit)
            setPodcastData(data)
        }).catch(() => {
            setLoadFailed(true)
        })
    }, [channelId, page, currentPageNum])

    const fallbackCover = podcastData?.podcast?.ImageUrl || ''
    const episodeTotalCount = podcastData?.podcast?.Count || 0
    const limit = 10
    const totalPage = Math.ceil(episodeTotalCount / limit)

    const queueItems = useMemo(() => {
        const items: FeedItem[] = podcastData?.podcast?.Items || []
        return items.map((item) => feedItemToQueueItem(item, fallbackCover))
    }, [podcastData, fallbackCover])

    const loadMoreForQueue = useCallback(async () => {
        const targetPage = nextQueuePageRef.current
        if (targetPage > totalPage) return []
        nextQueuePageRef.current = targetPage + 1
        const offset = (targetPage - 1) * limit
        const slice = allChannelItemsRef.current.slice(offset, offset + limit)
        return slice.map((item) => feedItemToQueueItem(item, fallbackCover))
    }, [totalPage, fallbackCover])

    const sourceKey = `channel:${channelId}:${currentPageNum}`

    useEffect(() => {
        if (queueItems.length > 0) {
            syncSourceQueue(sourceKey, queueItems, nextQueuePageRef.current <= totalPage, loadMoreForQueue)
        }
    }, [sourceKey, queueItems, totalPage, loadMoreForQueue, syncSourceQueue])

    useEffect(() => {
        const channelTitle = podcastData?.podcast?.Title
        if (channelTitle) {
            document.title = `${channelTitle} – Porkast`
        }
    }, [podcastData])

    if (loadFailed) {
        return (
            <Header keyword={""}>
                <ContentUnavailable />
            </Header>
        )
    }

    if (!podcastData) return <Loading />

    const channelInfoData = podcastData.podcast
    let channelDescription = channelInfoData.TextChannelDesc
    channelDescription = addLinkTagToUrl(channelDescription)
    channelDescription = replaceWithBr(channelDescription)
    channelDescription = removeTextColorStyles(channelDescription)

    const sourceTitle = channelInfoData.Title || 'Podcast'

    return (
        <Header keyword={""}>
            <PageHero
                coverImage={channelInfoData.ImageUrl}
                coverFallbacks={channelInfoData.FallbackImageUrls}
                coverTag="Podcast"
                coverMono={(channelInfoData.Title || 'P').trim().charAt(0).toUpperCase()}
                title={channelInfoData.Title}
                bylineAvatar={{ imageUrl: channelInfoData.ImageUrl, name: channelInfoData.Author || channelInfoData.Title }}
                bylineName={channelInfoData.Author ? <span>By {channelInfoData.Author}</span> : channelInfoData.Title}
                meta={`${episodeTotalCount} episode${episodeTotalCount === 1 ? '' : 's'}`}
                actions={
                    <>
                        <CollectionPlayButton
                            items={queueItems}
                            sourceTitle={sourceTitle}
                            sourceKey={sourceKey}
                            hasMore={currentPageNum < totalPage}
                            loadMore={loadMoreForQueue}
                        />
                        {channelInfoData.FeedLink ? (
                            <a
                                className="pk-sq-btn"
                                href={channelInfoData.FeedLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="RSS feed"
                                title="RSS feed"
                            >
                                <RssIcon />
                            </a>
                        ) : null}
                        {channelInfoData.Link ? (
                            <a
                                className="pk-sq-btn"
                                href={channelInfoData.Link}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Podcast website"
                                title="Podcast website"
                            >
                                <LinkIcon />
                            </a>
                        ) : null}
                    </>
                }
            />

            {page == "1" && (channelDescription || channelInfoData.Copyright) ? (
                <div className="pk-panel mt-7">
                    {channelInfoData.Categories && channelInfoData.Categories.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                            {channelInfoData.Categories.map((item: any) => (
                                <span key={item} className="pk-chip">{item}</span>
                            ))}
                        </div>
                    ) : null}
                    {channelDescription ? (
                        <div className="text-sm leading-relaxed text-[var(--pk-ink-2)] break-words [&_a]:text-[var(--pk-accent-ink)] [&_a]:underline [&_br]:mb-1">
                            {parse(channelDescription)}
                        </div>
                    ) : null}
                    {channelInfoData.Copyright ? (
                        <p className="mt-4 text-xs text-[var(--pk-ink-3)] break-words">{channelInfoData.Copyright}</p>
                    ) : null}
                </div>
            ) : null}

            <section className="pk-tracks">
                <div className="pk-track-head">
                    <h2>Episodes</h2>
                    <span>Total {episodeTotalCount}</span>
                </div>
                {
                    channelInfoData.Items.map((item: any) => {
                        return (
                            <EpisodeCard key={item.Id} data={{
                                itemId: item.GUID,
                                channelId: item.ChannelId,
                                title: item.HighlightTitle,
                                description: item.TextDescription,
                                image: item.ImageUrl == "" ? podcastData.podcast.ImageUrl : item.ImageUrl,
                                fallbackImages: [
                                    item.ChannelImageUrl,
                                    channelInfoData.ImageUrl,
                                    ...(channelInfoData.FallbackImageUrls || []),
                                ],
                                link: item.Link,
                                rssLink: item.FeedLink,
                                channelName: item.ChannelTitle,
                                authorName: item.Author,
                                pubDate: item.PubDate,
                                audioLength: item.Duration,
                                audioSrc: item.EnclosureUrl
                            }}
                                onPlay={() => {
                                    nextQueuePageRef.current = currentPageNum + 1
                                    playEpisode(feedItemToQueueItem(item, fallbackCover), {
                                        items: queueItems,
                                        sourceTitle,
                                        sourceKey,
                                        hasMore: currentPageNum < totalPage,
                                        loadMore: loadMoreForQueue,
                                    })
                                }}
                            />
                        )
                    })
                }
            </section>

            <Pagination
                page={currentPageNum}
                totalPage={totalPage}
                buildUrl={(p) => `/podcast/${channelId}?page=${p}`}
            />

            <div className="w-full flex justify-center pb-4">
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
