import { useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Header from '../component/Header'
import RssSourceView from '../component/RssSourceView'
import { API_URL } from '../libs/Constants'
import { getUserInfoFromServer } from '../libs/User'
import { createRSSShareCode, shareCodeURL } from '../libs/ShareCode'
import Loading from '../component/Loading'

export default function ShareSubscriptionPage() {
    const { userName, keyword } = useParams()
    const userRef = userName || ''
    const decodedKeyword = decodeURIComponent(keyword || '')
    const [loading, setLoading] = useState(true)
    const [nickname, setNickname] = useState('')
    const [xml, setXml] = useState('<hello>World</hello>')
    const [shareLink, setShareLink] = useState<string | null>(null)
    const rssLink = `${API_URL}/rss/subscription/${userRef}/${keyword}`

    useEffect(() => {
        if (!userRef || !keyword) return
        const fetchShareCode = async () => {
            const code = await createRSSShareCode(userRef, 'subscription', decodedKeyword)
            if (code) setShareLink(shareCodeURL(code))
        }
        fetchShareCode()
    }, [userRef, keyword])

    useEffect(() => {
        if (!userRef || !keyword) return
        const fetchData = async () => {
            const userResp = await getUserInfoFromServer(userRef)
            if (userResp.code === 0 && userResp.data) {
                setNickname(userResp.data.nickname || userResp.data.email?.split('@')[0] || '')
            }
            try {
                const xmlResp = await fetch(rssLink)
                setXml(await xmlResp.text())
            } catch { /* keep default xml */ }
            setLoading(false)
        }
        fetchData()
    }, [userRef, keyword])

    if (loading) return <Loading />

    const finalLink = shareLink ?? rssLink

    return (
        <Header title="Share Subscription">
            <RssSourceView
                tag="Keyword RSS"
                title={`#${decodedKeyword}`}
                byline={nickname ? `${nickname}'s Porkast Search List` : 'Keyword subscription'}
                rssLink={rssLink}
                copyLink={finalLink}
                tutorialTo={`/guide/apple-podcast?url=${encodeURIComponent(finalLink)}&type=subscription&title=${encodeURIComponent(`#${decodedKeyword}`)}`}
                xml={xml}
                coverMono="#"
            />
        </Header>
    )
}
