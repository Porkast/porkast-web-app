import { useParams, useSearchParams } from 'react-router-dom'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAppContext } from '../../component/AppContext'
import EpisodeCard from '../../component/EpisodeCard'
import Header from '../../component/Header'
import PageHero from '../../component/Hero'
import Pagination from '../../component/Pagination'
import CollectionPlayButton from '../../component/CollectionPlayButton'
import { SharePlaylistBtn } from '../../component/Share'
import { getTempNickname, getUserInfoFromServer, getUserSessionInfo } from '../../libs/User'
import { getPlaylistInfoById, getPlaylistItemListByUserId } from '../../libs/Playlist'
import { parseHtmlStrinText } from '../../libs/Common'
import type { FeedItem } from '../../types/feed_item'
import type { UserPlaylistDto } from '../../types/playlist'
import Loading from '../../component/Loading'
import { feedItemToQueueItem } from '../../types/audio_player'

export default function PlaylistDetailPage() {
    const { userId, playlistId } = useParams()
    const [searchParams] = useSearchParams()
    const { playEpisode, syncSourceQueue } = useAppContext()
    const page = parseInt(searchParams.get('page') || '1')

    const [loading, setLoading] = useState(true)
    const [isMyPage, setIsMyPage] = useState(false)
    const [resolvedOwnerId, setResolvedOwnerId] = useState(userId || '')
    const [nickname, setNickname] = useState('')
    const [ownerAvatar, setOwnerAvatar] = useState('')
    const [playlistInfo, setPlaylistInfo] = useState<UserPlaylistDto | null>(null)
    const [itemList, setItemList] = useState<FeedItem[]>([])
    const [totalCount, setTotalCount] = useState(0)

    const nextQueuePageRef = useRef(page + 1)

    useEffect(() => {
        nextQueuePageRef.current = page + 1
    }, [userId, playlistId, page])

    useEffect(() => {
        if (!userId || !playlistId) return
        const fetchData = async () => {
            const [plResp, itemResp, sessionUser, userResp] = await Promise.all([
                getPlaylistInfoById(playlistId),
                getPlaylistItemListByUserId(userId, playlistId, page),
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
            if (plResp.code === 0 && plResp.data) {
                setPlaylistInfo(plResp.data)
            }
            if (itemResp.code === 0) {
                setItemList(itemResp.data)
                if (itemResp.data.length > 0) {
                    setTotalCount(itemResp.data[0].Count)
                }
            }
            setLoading(false)
        }
        fetchData()
    }, [userId, playlistId, page])

    const totalPageCalc = Math.max(1, Math.ceil(totalCount / 10))

    const sourceTitle = playlistInfo?.PlaylistName || 'Playlist'
    const sourceKey = `playlist:${userId}:${playlistId}:${page}`
    const queueItems = useMemo(
        () => (itemList || []).map((item) => feedItemToQueueItem(item)),
        [itemList]
    )

    const loadMoreForQueue = useCallback(async () => {
        const targetPage = nextQueuePageRef.current
        if (!userId || !playlistId || targetPage > totalPageCalc) return []
        nextQueuePageRef.current = targetPage + 1
        const resp = await getPlaylistItemListByUserId(userId, playlistId, targetPage)
        if (resp.code === 0 && resp.data) {
            return resp.data.map((item) => feedItemToQueueItem(item))
        }
        return []
    }, [userId, playlistId, totalPageCalc])

    useEffect(() => {
        if (queueItems.length > 0) {
            syncSourceQueue(sourceKey, queueItems, nextQueuePageRef.current <= totalPageCalc, loadMoreForQueue)
        }
    }, [sourceKey, queueItems, totalPageCalc, loadMoreForQueue, syncSourceQueue])

    useEffect(() => {
        if (playlistInfo?.PlaylistName) {
            document.title = `${playlistInfo.PlaylistName} – Porkast`
        }
    }, [playlistInfo])

    if (loading) return <Loading />

    const descriptionText = parseHtmlStrinText(playlistInfo?.Description || '').trim()
    const firstItem = itemList[0]
    const playlistTitle = playlistInfo?.PlaylistName || 'Playlist'

    return (
        <Header title="Playlist">
            <PageHero
                coverImage={firstItem?.ImageUrl}
                coverFallbacks={[firstItem?.ChannelImageUrl]}
                coverTag="Playlist"
                coverMono={playlistTitle.trim().charAt(0).toUpperCase() || 'P'}
                title={playlistTitle}
                subtitle={descriptionText || undefined}
                bylineAvatar={{ name: nickname, imageUrl: ownerAvatar, allowGenerated: true, seedKey: resolvedOwnerId || userId || nickname }}
                bylineName={<span>By {nickname}</span>}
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
                        <SharePlaylistBtn userId={resolvedOwnerId} playlistId={playlistId!} />
                    </>
                }
            />

            <section className="pk-tracks">
                {itemList && itemList.length > 0 ? (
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
                                authorName: "",
                                pubDate: item.PubDate,
                                audioLength: item.Duration,
                                audioSrc: item.EnclosureUrl,
                                hideAddToPlaylistBtn: isMyPage,
                                hideListenLaterBtn: isMyPage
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
                    <div className="pk-empty">This playlist is empty.</div>
                )}
            </section>

            <Pagination
                page={page}
                totalPage={totalPageCalc}
                buildUrl={(p) => `/playlist/${encodeURIComponent(userId || '')}/${encodeURIComponent(playlistId || '')}?page=${p}`}
            />
        </Header>
    )
}
