import { useParams, useSearchParams } from 'react-router-dom'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAppContext } from '../component/AppContext'
import EpisodeCard from '../component/EpisodeCard'
import Header from '../component/Header'
import PageHero from '../component/Hero'
import Pagination from '../component/Pagination'
import CollectionPlayButton from '../component/CollectionPlayButton'
import { SharedListenLaterBtn } from '../component/Share'
import { convertMillsTimeToDuration } from '../libs/Common'
import { getTempNickname, getUserInfoFromServer, getUserSessionInfo } from '../libs/User'
import { getListenLaterListByUserId } from '../libs/ListenLater'
import type { UserListenLaterDto } from '../types/listen_later'
import Loading from '../component/Loading'
import { listenLaterItemToQueueItem } from '../types/audio_player'

export default function ListenLaterPage() {
    const { userId } = useParams()
    const [searchParams] = useSearchParams()
    const { playEpisode, syncSourceQueue } = useAppContext()
    const page = parseInt(searchParams.get('page') || '1')

    const [loading, setLoading] = useState(true)
    const [isMyPage, setIsMyPage] = useState(false)
    const [resolvedOwnerId, setResolvedOwnerId] = useState(userId || '')
    const [nickname, setNickname] = useState('')
    const [ownerAvatar, setOwnerAvatar] = useState('')
    const [itemList, setItemList] = useState<UserListenLaterDto[]>([])
    const [totalCount, setTotalCount] = useState(0)

    const nextQueuePageRef = useRef(page + 1)

    useEffect(() => {
        nextQueuePageRef.current = page + 1
    }, [userId, page])

    useEffect(() => {
        if (!userId) return
        const fetchData = async () => {
            const [llResp, sessionUser, userResp] = await Promise.all([
                getListenLaterListByUserId(userId, page),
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
            if (llResp.code === 0) {
                setItemList(llResp.data)
                if (llResp.data.length > 0) {
                    setTotalCount(llResp.data[0].count)
                }
            }
            setLoading(false)
        }
        fetchData()
    }, [userId, page])

    const totalPageCalc = Math.max(1, Math.ceil(totalCount / 10))

    const sourceTitle = 'Listen Later'
    const sourceKey = `listen-later:${userId}:${page}`
    const queueItems = useMemo(
        () => (itemList || []).map((item) => listenLaterItemToQueueItem(item)),
        [itemList]
    )

    const loadMoreForQueue = useCallback(async () => {
        const targetPage = nextQueuePageRef.current
        if (!userId || targetPage > totalPageCalc) return []
        nextQueuePageRef.current = targetPage + 1
        const resp = await getListenLaterListByUserId(userId, targetPage)
        if (resp.code === 0 && resp.data) {
            return resp.data.map((item) => listenLaterItemToQueueItem(item))
        }
        return []
    }, [userId, totalPageCalc])

    useEffect(() => {
        if (queueItems.length > 0) {
            syncSourceQueue(sourceKey, queueItems, nextQueuePageRef.current <= totalPageCalc, loadMoreForQueue)
        }
    }, [sourceKey, queueItems, totalPageCalc, loadMoreForQueue, syncSourceQueue])

    useEffect(() => {
        if (!loading) {
            document.title = nickname ? `${nickname}'s Listen Later – Porkast` : 'Listen Later – Porkast'
        }
    }, [loading, nickname])

    if (loading) return <Loading />

    const title = `${nickname}'s Listen Later`

    return (
        <Header title="Listen Later">
            <PageHero
                coverImage={ownerAvatar || undefined}
                coverTag="Listen Later"
                coverMono={nickname.trim().charAt(0).toUpperCase() || 'L'}
                coverGeneratedSeed={userId || nickname}
                title={title}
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
                        <SharedListenLaterBtn creatorId={resolvedOwnerId} />
                    </>
                }
            />

            <section className="pk-tracks">
                {itemList && itemList.length > 0 ? (
                    itemList.map((item, index) => {
                        let duration: string
                        if (!isNaN(Number(item.duration))) {
                            duration = convertMillsTimeToDuration(parseInt(item.duration))
                        } else {
                            duration = item.duration
                        }
                        return (
                            <EpisodeCard key={index} data={{
                                itemId: item.guid,
                                channelId: item.feed_id,
                                title: item.title,
                                description: item.description,
                                image: item.image_url,
                                link: item.link,
                                rssLink: item.feed_link,
                                channelName: item.channel_title,
                                authorName: item.author,
                                pubDate: item.pub_date,
                                audioLength: duration,
                                audioSrc: item.enclosure_url,
                                hideListenLaterBtn: isMyPage,
                                hideAddToPlaylistBtn: false
                            }}
                                onPlay={() => {
                                    nextQueuePageRef.current = page + 1
                                    playEpisode(listenLaterItemToQueueItem(item), {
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
                    <div className="pk-empty">Nothing saved for later yet.</div>
                )}
            </section>

            <Pagination
                page={page}
                totalPage={totalPageCalc}
                buildUrl={(p) => `/listenlater/${encodeURIComponent(userId || '')}?page=${p}`}
            />
        </Header>
    )
}
