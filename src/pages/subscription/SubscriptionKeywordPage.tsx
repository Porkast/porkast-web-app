import { useParams, useSearchParams } from 'react-router-dom'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAppContext } from '../../component/AppContext'
import EpisodeCard from '../../component/EpisodeCard'
import Header from '../../component/Header'
import PageHero from '../../component/Hero'
import Pagination from '../../component/Pagination'
import CollectionPlayButton from '../../component/CollectionPlayButton'
import { ShareSearchSubscriptionBtn } from '../../component/Share'
import SubscribeListenLaterBtn from '../../component/SubscribeListenLaterButton'
import UnsubscribeKeywordButton from '../../component/UnsubscribeKeywordButton'
import { getTempNickname, getUserInfoFromServer, getUserSessionInfo } from '../../libs/User'
import { getUserKeywordSubscriptionItemList } from '../../libs/Subscription'
import type { FeedItem } from '../../types/feed_item'
import Loading from '../../component/Loading'
import { feedItemToQueueItem } from '../../types/audio_player'

export default function SubscriptionKeywordPage() {
    const { userId, keyword } = useParams()
    const [searchParams] = useSearchParams()
    const { playEpisode, syncSourceQueue } = useAppContext()
    const page = parseInt(searchParams.get('page') || '1')

    const [loading, setLoading] = useState(true)
    const [isMyPage, setIsMyPage] = useState(false)
    const [resolvedOwnerId, setResolvedOwnerId] = useState(userId || '')
    const [nickname, setNickname] = useState('')
    const [ownerAvatar, setOwnerAvatar] = useState('')
    const [itemList, setItemList] = useState<FeedItem[]>([])
    const [totalCount, setTotalCount] = useState(0)

    const decodedKeyword = decodeURIComponent(keyword || '')
    const nextQueuePageRef = useRef(page + 1)

    useEffect(() => {
        nextQueuePageRef.current = page + 1
    }, [userId, keyword, page])

    useEffect(() => {
        if (!userId || !keyword) return
        const fetchData = async () => {
            const [subResp, sessionUser, userResp] = await Promise.all([
                getUserKeywordSubscriptionItemList(userId, decodedKeyword, String(page)),
                getUserSessionInfo(),
                getUserInfoFromServer(userId),
            ])
            const ownerId = (userResp.code === 0 && userResp.data?.id) ? userResp.data.id : userId
            setResolvedOwnerId(ownerId)
            if (ownerId && ownerId === sessionUser.userId) {
                setIsMyPage(true)
            }
            if (userResp.code === 0 && userResp.data) {
                setNickname(getTempNickname(userResp.data) || userId || 'Listener')
                setOwnerAvatar(userResp.data.avatar || '')
            } else {
                setNickname(userId || 'Listener')
                setOwnerAvatar('')
            }
            if (subResp.code === 0) {
                setItemList(subResp.data)
                if (subResp.data.length > 0) {
                    setTotalCount(subResp.data[0].Count)
                }
            }
            setLoading(false)
        }
        fetchData()
    }, [userId, keyword, decodedKeyword, page])

    const totalPageCalc = Math.max(1, Math.ceil(totalCount / 10))

    const sourceTitle = `#${decodedKeyword}`
    const sourceKey = `subscription-keyword:${userId}:${decodedKeyword}:${page}`
    const queueItems = useMemo(
        () => (itemList || []).map((item) => feedItemToQueueItem(item)),
        [itemList]
    )

    const loadMoreForQueue = useCallback(async () => {
        const targetPage = nextQueuePageRef.current
        if (!userId || !decodedKeyword || targetPage > totalPageCalc) return []
        nextQueuePageRef.current = targetPage + 1
        const resp = await getUserKeywordSubscriptionItemList(userId, decodedKeyword, String(targetPage))
        if (resp.code === 0 && resp.data) {
            return resp.data.map((item) => feedItemToQueueItem(item))
        }
        return []
    }, [userId, decodedKeyword, totalPageCalc])

    useEffect(() => {
        if (queueItems.length > 0) {
            syncSourceQueue(sourceKey, queueItems, nextQueuePageRef.current <= totalPageCalc, loadMoreForQueue)
        }
    }, [sourceKey, queueItems, totalPageCalc, loadMoreForQueue, syncSourceQueue])

    useEffect(() => {
        if (decodedKeyword) {
            document.title = `#${decodedKeyword} – Porkast`
        }
    }, [decodedKeyword])

    if (loading) return <Loading />

    const firstItem = itemList[0]

    return (
        <Header title="Subscription">
            <PageHero
                coverImage={firstItem?.ImageUrl}
                coverFallbacks={[firstItem?.ChannelImageUrl]}
                coverTag="Keyword"
                coverMono="#"
                title={`#${decodedKeyword}`}
                subtitle={`Search keyword subscription · ${nickname}@Porkast`}
                bylineAvatar={{ name: nickname, imageUrl: ownerAvatar, allowGenerated: true, seedKey: resolvedOwnerId || userId || nickname }}
                bylineName={nickname}
                meta={`${totalCount} episode${totalCount === 1 ? '' : 's'}`}
                actions={
                    <>
                        <CollectionPlayButton
                            items={queueItems}
                            sourceTitle={sourceTitle}
                            sourceKey={sourceKey}
                            hasMore={page < totalPageCalc}
                            loadMore={loadMoreForQueue}
                        />
                        {isMyPage ? (
                            <>
                                <ShareSearchSubscriptionBtn userId={resolvedOwnerId} keyword={keyword!} />
                                <UnsubscribeKeywordButton userId={resolvedOwnerId} keyword={keyword!} />
                            </>
                        ) : (
                            <SubscribeListenLaterBtn creatorId={resolvedOwnerId} />
                        )}
                    </>
                }
            />

            <section className="pk-tracks">
                {itemList.length > 0 ? (
                    itemList.map((item, index) => {
                        return (
                            <EpisodeCard key={index} data={{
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
                                    nextQueuePageRef.current = page + 1
                                    playEpisode(feedItemToQueueItem(item), {
                                        items: queueItems,
                                        sourceTitle,
                                        sourceKey,
                                        hasMore: page < totalPageCalc,
                                        loadMore: loadMoreForQueue,
                                    })
                                }}
                            />
                        )
                    })
                ) : (
                    <div className="pk-empty">No episodes for this keyword yet.</div>
                )}
            </section>

            <Pagination
                page={page}
                totalPage={totalPageCalc}
                buildUrl={(p) => `/subscription/${encodeURIComponent(userId || '')}/${encodeURIComponent(decodedKeyword)}?page=${p}`}
            />
        </Header>
    )
}
