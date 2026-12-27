import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Header from '../../component/Header'
import PageHero from '../../component/Hero'
import Pagination from '../../component/Pagination'
import { getUserSubscriptionList, getUserAllSubscriptionItems, SUBSCRIPTION_FEED_PAGE_SIZE, SUBSCRIPTION_LIST_PAGE_SIZE } from '../../libs/Subscription'
import { getTempNickname, getUserInfoFromServer } from '../../libs/User'
import type { SubscriptionDataDto } from '../../types/subscription'
import type { FeedItem } from '../../types/feed_item'
import SubscriptionFeedList from './SubscriptionFeedList'
import SubscriptionKeywordCard from '../../component/SubscriptionKeywordCard'
import Loading from '../../component/Loading'

export default function SubscriptionPage() {
    const { userId } = useParams()
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const page = Math.max(1, parseInt(searchParams.get('page') || '1') || 1)

    const [loading, setLoading] = useState(true)
    const [nickname, setNickname] = useState('')
    const [ownerAvatar, setOwnerAvatar] = useState('')
    const [subscriptionList, setSubscriptionList] = useState<SubscriptionDataDto[]>([])
    const [totalCount, setTotalCount] = useState(0)
    const [initialFeedItems, setInitialFeedItems] = useState<FeedItem[]>([])
    const [feedTotalCount, setFeedTotalCount] = useState(0)

    useEffect(() => {
        if (!userId) return
        const fetchData = async () => {
            const [userResp, subResp, feedResp] = await Promise.all([
                getUserInfoFromServer(userId),
                getUserSubscriptionList(userId, SUBSCRIPTION_LIST_PAGE_SIZE, (page - 1) * SUBSCRIPTION_LIST_PAGE_SIZE),
                getUserAllSubscriptionItems(userId, 0, SUBSCRIPTION_FEED_PAGE_SIZE),
            ])
            if (userResp.code === 0 && userResp.data) {
                setNickname(getTempNickname(userResp.data) || userId || 'Listener')
                setOwnerAvatar(userResp.data.avatar || '')
            } else {
                setNickname(userId || 'Listener')
                setOwnerAvatar('')
            }
            if (subResp.code === 0) {
                setSubscriptionList(subResp.data)
                if (subResp.data.length > 0) {
                    setTotalCount(subResp.data[0].Count)
                } else if (page > 1) {
                    // Requested page is past the end (e.g. after unsubscribing) -> go back to page 1
                    navigate(`/subscription/${userId}/?page=1`, { replace: true })
                } else {
                    setTotalCount(0)
                }
            }
            if (feedResp.code === 0) {
                setInitialFeedItems(feedResp.data)
                setFeedTotalCount(feedResp.data[0]?.Count ?? feedResp.data.length)
            }
            setLoading(false)
        }
        fetchData()
    }, [userId, page, navigate])

    if (loading) return <Loading />

    const totalPageCalc = Math.max(1, Math.ceil(totalCount / SUBSCRIPTION_LIST_PAGE_SIZE))

    return (
        <Header title="Subscription">
            <PageHero
                coverImage={ownerAvatar || undefined}
                coverTag="Subscription"
                coverMono={nickname.trim().charAt(0).toUpperCase() || 'S'}
                coverGeneratedSeed={userId || nickname}
                title={`${nickname}'s Subscription`}
                bylineAvatar={{ name: nickname, imageUrl: ownerAvatar, allowGenerated: true, seedKey: userId || nickname }}
                bylineName={nickname}
                meta={`${totalCount} keyword${totalCount === 1 ? '' : 's'}`}
            />

            <section className="pk-tracks">
                {subscriptionList.length > 0 ? (
                    <div className="pk-poster-row" role="list" aria-label="Keyword subscriptions">
                        {subscriptionList.map((item, index) => (
                            <div role="listitem" key={item.Id || item.Keyword || index} className="pk-poster-row-item">
                                <SubscriptionKeywordCard
                                    item={item}
                                    userId={userId!}
                                    index={(page - 1) * SUBSCRIPTION_LIST_PAGE_SIZE + index + 1}
                                />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="pk-empty">No keyword subscriptions yet.</div>
                )}
            </section>

            <Pagination
                page={page}
                totalPage={totalPageCalc}
                buildUrl={(p) => `/subscription/${userId}/?page=${p}`}
            />

            <SubscriptionFeedList
                userId={userId!}
                initialItems={initialFeedItems}
                initialTotalCount={feedTotalCount}
            />
        </Header>
    )
}
