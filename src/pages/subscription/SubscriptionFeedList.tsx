import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import EpisodeCard from "../../component/EpisodeCard"
import { useAppContext } from "../../component/AppContext"
import type { FeedItem } from "../../types/feed_item"
import { getUserAllSubscriptionItems, SUBSCRIPTION_FEED_PAGE_SIZE } from "../../libs/Subscription"
import { feedItemToQueueItem, type PlaybackQueueItem } from "../../types/audio_player"

type Props = {
    userId: string
    initialItems: FeedItem[]
    initialTotalCount: number
}

export default function SubscriptionFeedList({ userId, initialItems, initialTotalCount }: Props) {
    const { playEpisode, syncSourceQueue } = useAppContext()

    const [items, setItems] = useState<FeedItem[]>(initialItems)
    const [loading, setLoading] = useState(false)
    const [hasMore, setHasMore] = useState(initialTotalCount > SUBSCRIPTION_FEED_PAGE_SIZE)

    const offsetRef = useRef(SUBSCRIPTION_FEED_PAGE_SIZE)
    const loadingRef = useRef(false)

    const sourceKey = `subscription-feed:${userId}`
    const sourceTitle = "Subscription Feed"

    const queueItems = useMemo(
        () => items.map((item) => feedItemToQueueItem(item)),
        [items]
    )

    const fetchMoreItems = useCallback(async (): Promise<PlaybackQueueItem[]> => {
        if (loadingRef.current || offsetRef.current >= initialTotalCount) {
            return []
        }
        loadingRef.current = true
        setLoading(true)
        try {
            const resp = await getUserAllSubscriptionItems(userId, offsetRef.current, SUBSCRIPTION_FEED_PAGE_SIZE)
            if (resp.code === 0) {
                const newFeedItems = resp.data || []
                if (newFeedItems.length > 0) {
                    setItems((prev) => [...prev, ...newFeedItems])
                }
                offsetRef.current += SUBSCRIPTION_FEED_PAGE_SIZE
                setHasMore(offsetRef.current < initialTotalCount && newFeedItems.length > 0)
                return newFeedItems.map((item) => feedItemToQueueItem(item))
            }
            return []
        } finally {
            loadingRef.current = false
            setLoading(false)
        }
    }, [userId, initialTotalCount])

    useEffect(() => {
        if (queueItems.length > 0) {
            syncSourceQueue(sourceKey, queueItems, hasMore, fetchMoreItems)
        }
    }, [sourceKey, queueItems, hasMore, fetchMoreItems, syncSourceQueue])

    const loadMore = async () => {
        await fetchMoreItems()
    }

    if (initialTotalCount === 0) {
        return null
    }

    return (
        <section className="pk-tracks">
            <div className="pk-track-head">
                <h2>Latest episodes</h2>
                <span>{initialTotalCount} episodes</span>
            </div>
            {
                items.map((item, index) => {
                    return (
                        <EpisodeCard key={item.GUID + '-' + index} data={{
                            itemId: item.GUID,
                            channelId: item.FeedId,
                            title: item.Title,
                            description: item.Description,
                            image: item.ImageUrl,
                            fallbackImages: [item.ChannelImageUrl],
                            link: item.Link,
                            rssLink: item.FeedLink,
                            channelName: item.ChannelTitle,
                            authorName: item.Author,
                            pubDate: item.PubDate,
                            audioLength: item.Duration,
                            audioSrc: item.EnclosureUrl
                        }}
                            onPlay={() => {
                                playEpisode(feedItemToQueueItem(item), {
                                    items: queueItems,
                                    sourceTitle,
                                    sourceKey,
                                    hasMore,
                                    loadMore: fetchMoreItems,
                                })
                            }}
                        />
                    )
                })
            }
            {
                hasMore && (
                    <div className="flex justify-center pt-6">
                        <button className="pk-pill pk-pill--muted" onClick={loadMore} disabled={loading}>
                            {loading ? <span className="loading loading-spinner loading-xs"></span> : 'Load more'}
                        </button>
                    </div>
                )
            }
            {
                !hasMore && items.length > 0 && (
                    <div className="text-center text-[12.5px] text-[var(--pk-ink-3)] py-6">No more episodes</div>
                )
            }
        </section>
    )
}
