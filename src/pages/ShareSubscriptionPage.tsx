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
    const [resolvedRef, setResolvedRef] = useState(userRef)
    const [nickname, setNickname] = useState('')
    const [avatar, setAvatar] = useState('')
    const [xml, setXml] = useState('<hello>World</hello>')
    const [shareLink, setShareLink] = useState<string | null>(null)

    useEffect(() => {
        if (!userRef || !keyword) return
        let cancelled = false
        const run = async () => {
            const userResp = await getUserInfoFromServer(userRef)
            const owner = userResp.code === 0 ? userResp.data : undefined
            const canonicalRef = owner?.nickname || userRef
            if (owner) {
                setNickname(owner.nickname || owner.email?.split('@')[0] || '')
                setAvatar(owner.avatar || '')
            }
            if (cancelled) return
            setResolvedRef(canonicalRef)

            const [code, xmlText] = await Promise.all([
                createRSSShareCode(owner?.id || userRef, 'subscription', decodedKeyword),
                fetch(`${API_URL}/rss/subscription/${canonicalRef}/${keyword}`)
                    .then((resp) => resp.text())
                    .catch(() => '<hello>World</hello>'),
            ])
            if (cancelled) return
            if (code) setShareLink(shareCodeURL(code))
            setXml(xmlText)
            setLoading(false)
        }
        run()
        return () => { cancelled = true }
    }, [userRef, keyword, decodedKeyword])

    if (loading) return <Loading />

    const rssLink = `${API_URL}/rss/subscription/${resolvedRef || userRef}/${keyword}`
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
                avatarUrl={avatar}
            />
        </Header>
    )
}
