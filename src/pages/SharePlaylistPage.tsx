import { useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Header from '../component/Header'
import RssSourceView from '../component/RssSourceView'
import { API_URL } from '../libs/Constants'
import { getPlaylistInfoById } from '../libs/Playlist'
import { createRSSShareCode, shareCodeURL } from '../libs/ShareCode'
import { getUserInfoFromServer } from '../libs/User'
import Loading from '../component/Loading'

export default function SharePlaylistPage() {
    const { playlistId, userName } = useParams()
    const userRef = userName || ''
    const [loading, setLoading] = useState(true)
    const [playlistName, setPlaylistName] = useState('')
    const [nickname, setNickname] = useState('')
    const [xml, setXml] = useState('<hello>World</hello>')
    const [shareLink, setShareLink] = useState<string | null>(null)
    const rssLink = `${API_URL}/rss/playlist/${playlistId}/${userRef}`

    useEffect(() => {
        if (!playlistId || !userRef) return
        const fetchShareCode = async () => {
            const code = await createRSSShareCode(userRef, 'playlist', playlistId)
            if (code) setShareLink(shareCodeURL(code))
        }
        fetchShareCode()
    }, [playlistId, userRef])

    useEffect(() => {
        if (!playlistId || !userRef) return
        const fetchData = async () => {
            const plResp = await getPlaylistInfoById(playlistId)
            if (plResp.code === 0 && plResp.data) {
                setPlaylistName(plResp.data.PlaylistName)
            }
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
    }, [playlistId, userRef])

    if (loading) return <Loading />

    const finalLink = shareLink ?? rssLink

    return (
        <Header title="Share Playlist">
            <RssSourceView
                tag="Playlist RSS"
                title={playlistName || 'Playlist'}
                byline={nickname ? `${nickname}'s Porkast Playlist` : 'Playlist'}
                rssLink={rssLink}
                copyLink={finalLink}
                tutorialTo={`/guide/apple-podcast?url=${encodeURIComponent(finalLink)}&type=playlist&title=${encodeURIComponent(playlistName || `${nickname}'s Playlist`)}`}
                xml={xml}
                coverMono={(playlistName || 'P').trim().charAt(0).toUpperCase()}
            />
        </Header>
    )
}
