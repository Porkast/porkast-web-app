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
    const [nickname, setNickname] = useState('')
    const [xml, setXml] = useState('<hello>World</hello>')
    const [shareLink, setShareLink] = useState<string | null>(null)
    const rssLink = `${API_URL}/rss/listenlater/${userRef}`

    useEffect(() => {
        if (!userRef) return
        const fetchShareCode = async () => {
            const code = await createRSSShareCode(userRef, 'listenlater', '')
            if (code) setShareLink(shareCodeURL(code))
        }
        fetchShareCode()
    }, [userRef])

    useEffect(() => {
        if (!userRef) return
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
    }, [userRef])

    if (loading) return <Loading />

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
            />
        </Header>
    )
}
