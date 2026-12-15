import { useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Header from '../component/Header'
import RssSourceView from '../component/RssSourceView'
import { API_URL } from '../libs/Constants'
import { createRSSShareCode, shareCodeURL } from '../libs/ShareCode'
import { getUserInfoFromServer } from '../libs/User'
import Loading from '../component/Loading'

export default function ShareListenLaterPage() {
    const { userName } = useParams()
    const userRef = userName || ''
    const [loading, setLoading] = useState(true)
    const [resolvedRef, setResolvedRef] = useState(userRef)
    const [nickname, setNickname] = useState('')
    const [avatar, setAvatar] = useState('')
    const [xml, setXml] = useState('<hello>World</hello>')
    const [shareLink, setShareLink] = useState<string | null>(null)

    useEffect(() => {
        if (!userRef) return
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
                createRSSShareCode(owner?.id || userRef, 'listenlater', ''),
                fetch(`${API_URL}/rss/listenlater/${canonicalRef}`)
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
    }, [userRef])

    if (loading) return <Loading />

    const rssLink = `${API_URL}/rss/listenlater/${resolvedRef || userRef}`
    const finalLink = shareLink ?? rssLink

    return (
        <Header title="Share Listen Later">
            <RssSourceView
                tag="Listen Later RSS"
                title="Listen Later"
                byline={nickname ? `${nickname}'s Porkast Listen Later` : 'Listen Later'}
                rssLink={rssLink}
                copyLink={finalLink}
                tutorialTo={`/guide/apple-podcast?url=${encodeURIComponent(finalLink)}&type=listenlater&title=${encodeURIComponent(nickname ? `${nickname}'s Listen Later` : 'Listen Later')}`}
                xml={xml}
                coverMono={(nickname || 'L').trim().charAt(0).toUpperCase()}
                avatarUrl={avatar}
            />
        </Header>
    )
}
