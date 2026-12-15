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
    const [resolvedRef, setResolvedRef] = useState(userRef)
    const [playlistName, setPlaylistName] = useState('')
    const [nickname, setNickname] = useState('')
    const [avatar, setAvatar] = useState('')
    const [xml, setXml] = useState('<hello>World</hello>')
    const [shareLink, setShareLink] = useState<string | null>(null)

    useEffect(() => {
        if (!playlistId || !userRef) return
        let cancelled = false
        const run = async () => {
            const [plResp, userResp] = await Promise.all([
                getPlaylistInfoById(playlistId),
                getUserInfoFromServer(userRef),
            ])
            if (cancelled) return
            if (plResp.code === 0 && plResp.data) {
                setPlaylistName(plResp.data.PlaylistName)
            }
            const owner = userResp.code === 0 ? userResp.data : undefined
            const canonicalRef = owner?.nickname || userRef
            if (owner) {
                setNickname(owner.nickname || owner.email?.split('@')[0] || '')
                setAvatar(owner.avatar || '')
            }
            setResolvedRef(canonicalRef)

            const [code, xmlText] = await Promise.all([
                createRSSShareCode(owner?.id || userRef, 'playlist', playlistId),
                fetch(`${API_URL}/rss/playlist/${playlistId}/${canonicalRef}`)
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
    }, [playlistId, userRef])

    if (loading) return <Loading />

    const rssLink = `${API_URL}/rss/playlist/${playlistId}/${resolvedRef || userRef}`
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
                avatarUrl={avatar}
            />
        </Header>
    )
}
