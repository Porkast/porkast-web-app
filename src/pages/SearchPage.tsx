import { useSearchParams, Link } from 'react-router-dom'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import EpisodeCard from '../component/EpisodeCard'
import Header from '../component/Header'
import PageHero from '../component/Hero'
import Pagination from '../component/Pagination'
import { useAppContext } from '../component/AppContext'
import type { FeedItem } from '../types/feed_item'
import AddExcludeFeedIdDialog, { AddExcludeFeedIdDialogRef } from '../component/AddExcludeFeedIdDialog'
import SubscribeKeywrodDialog, { SubscribeKeywrodDialogRef } from '../component/SubscribeKeywrodDialog'
import { searchPodcastEpisodeFromItunes } from '../libs/Itunes'
import { SkeletonSearchEpisodeView } from '../component/SkeletonView'
import { isBlockedSearchQuery } from '../libs/contentFilter'
import { feedItemToQueueItem } from '../types/audio_player'

export default function SearchPage() {
    const [searchParams] = useSearchParams()
    const { playEpisode, syncSourceQueue } = useAppContext()
    const addExcludeFeedIdDialogRef = useRef<AddExcludeFeedIdDialogRef>(null)
    const subscribeSearchKeywordDialogRef = useRef<SubscribeKeywrodDialogRef>(null)

    const q = searchParams.get('q') || ''
    const pageStr = searchParams.get('page') || '1'
    const country = searchParams.get('country') || 'US'
    const source = searchParams.get('source') || 'itunes'
    const excludeFeedId = searchParams.get('excludeFeedId') || ''
    const entity = searchParams.get('entity') || 'item'
    const page = parseInt(pageStr)

    const [searchResults, setSearchResults] = useState<FeedItem[]>([])
    const [totalCount, setTotalCount] = useState(0)
    const [totalPage, setTotalPage] = useState(1)
    const [loading, setLoading] = useState(false)

    const blockedQuery = isBlockedSearchQuery(q)
    const nextQueuePageRef = useRef(page + 1)

    useEffect(() => {
        nextQueuePageRef.current = page + 1
    }, [q, page, country, excludeFeedId])

    useEffect(() => {
        if (!q) return
        if (blockedQuery) {
            setSearchResults([])
            setTotalCount(0)
            setTotalPage(1)
            return
        }
        setLoading(true)
        const limit = 10
        const offset = (page - 1) * limit
        searchPodcastEpisodeFromItunes(q, 'podcastEpisode', country, excludeFeedId, offset, limit, 200).then(data => {
            setSearchResults(data)
            if (data.length > 0) {
                setTotalCount(data[0].Count)
                setTotalPage(Math.ceil(data[0].Count / limit))
            } else {
                setTotalCount(0)
                setTotalPage(1)
            }
        }).finally(() => setLoading(false))
    }, [q, page, country, excludeFeedId, blockedQuery])

    const sourceKey = `search:${q}:${country}:${excludeFeedId}:${page}`
    const sourceTitle = q ? q : 'Search'
    const queueItems = useMemo(
        () => (searchResults || []).map((item) => feedItemToQueueItem(item)),
        [searchResults]
    )

    const loadMoreForQueue = useCallback(async () => {
        const targetPage = nextQueuePageRef.current
        if (!q || targetPage > totalPage) return []
        nextQueuePageRef.current = targetPage + 1
        const limit = 10
        const offset = (targetPage - 1) * limit
        const data = await searchPodcastEpisodeFromItunes(
            q,
            'podcastEpisode',
            country,
            excludeFeedId,
            offset,
            limit,
            200
        )
        return (data || []).map((item) => feedItemToQueueItem(item))
    }, [q, totalPage, country, excludeFeedId])

    useEffect(() => {
        if (queueItems.length > 0) {
            syncSourceQueue(sourceKey, queueItems, nextQueuePageRef.current <= totalPage, loadMoreForQueue)
        }
    }, [sourceKey, queueItems, totalPage, loadMoreForQueue, syncSourceQueue])

    const showExcludeDialog = (channelTitle: string, feedId: string) => {
        addExcludeFeedIdDialogRef.current?.showModal(channelTitle, feedId)
    }

    const showSubscribeSearchKeywordDialog = () => {
        subscribeSearchKeywordDialogRef.current?.showDialog(q || '', excludeFeedId || '', country, source)
    }

    const buildPageUrl = (targetPage: number) =>
        `/search?q=${encodeURIComponent(q)}&page=${targetPage}&entity=${entity}&country=${country}&excludeFeedId=${encodeURIComponent(excludeFeedId)}`

    return (
        <Header keyword={q || ""} title='Search'>
            <PageHero
                coverTag="Search"
                coverMono={(q || 'S').trim().charAt(0).toUpperCase()}
                title={q ? `“${q}”` : 'Search'}
                subtitle={q ? `Episodes matching “${q}” across podcast sources.` : 'Find episodes by keyword.'}
                bylineAvatar={{ name: 'Porkast' }}
                bylineName="Porkast Search"
                meta={blockedQuery ? 'Filtered' : `${totalCount} result${totalCount === 1 ? '' : 's'}`}
                actions={
                    blockedQuery ? undefined : (
                        <button type="button" className="pk-pill pk-pill--sm" onClick={showSubscribeSearchKeywordDialog}>
                            Subscribe “{q}”
                        </button>
                    )
                }
            />

            {blockedQuery ? (
                <div className="pk-panel mt-8 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-sm text-[var(--pk-ink-2)]">
                        This search term is not allowed by our Content Policy. Adult and prohibited content is filtered from Porkast.
                    </span>
                    <Link to="/content-policy" className="pk-pill pk-pill--sm">Content Policy</Link>
                </div>
            ) : (
                <section className="pk-tracks">
                    {loading ? (
                        <>
                            <SkeletonSearchEpisodeView />
                            <SkeletonSearchEpisodeView />
                            <SkeletonSearchEpisodeView />
                        </>
                    ) : searchResults.length > 0 ? (
                        searchResults.map((item: FeedItem) => {
                            return (
                                <EpisodeCard key={item.Id} data={{
                                    itemId: item.GUID,
                                    channelId: item.ChannelId,
                                    title: item.HighlightTitle,
                                    description: item.TextDescription,
                                    image: item.ImageUrl,
                                    fallbackImages: [item.ChannelImageUrl],
                                    link: item.Link,
                                    rssLink: item.FeedLink,
                                    channelName: item.HighlightChannelTitle,
                                    authorName: item.Author,
                                    pubDate: item.PubDate,
                                    audioLength: item.Duration,
                                    audioSrc: item.EnclosureUrl,
                                    showExcludeBtn: true
                                }}
                                    onExcludeModalBtnClick={showExcludeDialog}
                                    onPlay={() => {
                                        nextQueuePageRef.current = page + 1
                                        playEpisode(feedItemToQueueItem(item), {
                                            items: queueItems,
                                            sourceTitle,
                                            sourceKey,
                                            hasMore: page < totalPage,
                                            loadMore: loadMoreForQueue,
                                        })
                                    }}
                                />
                            )
                        })
                    ) : (
                        <div className="pk-empty">No episodes found for this keyword.</div>
                    )}
                </section>
            )}

            {!blockedQuery && (
                <Pagination page={page} totalPage={totalPage} buildUrl={buildPageUrl} />
            )}

            <AddExcludeFeedIdDialog ref={addExcludeFeedIdDialogRef} />
            <SubscribeKeywrodDialog ref={subscribeSearchKeywordDialogRef} />
        </Header>
    )
}
