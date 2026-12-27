import { useParams, useSearchParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Header from '../../component/Header'
import PageHero from '../../component/Hero'
import Pagination from '../../component/Pagination'
import { getUserPlaylistByUserId } from '../../libs/Playlist'
import { getTempNickname, getUserInfoFromServer, getUserSessionInfo } from '../../libs/User'
import type { UserPlaylistDto } from '../../types/playlist'
import PlaylistPosterCard from '../../component/PlaylistPosterCard'
import Loading from '../../component/Loading'
import { useAppContext } from '../../component/AppContext'

const PlusIcon = () => (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
        <path d="M8 3v10M3 8h10" />
    </svg>
)

export default function PlaylistPage() {
    const { userId } = useParams()
    const [searchParams] = useSearchParams()
    const page = parseInt(searchParams.get('page') || '1')
    const { createPlaylistFunction } = useAppContext()

    const [loading, setLoading] = useState(true)
    const [isMyPage, setIsMyPage] = useState(false)
    const [nickname, setNickname] = useState('')
    const [ownerAvatar, setOwnerAvatar] = useState('')
    const [playlists, setPlaylists] = useState<UserPlaylistDto[]>([])
    const [totalCount, setTotalCount] = useState(0)

    useEffect(() => {
        if (!userId) return
        const fetchData = async () => {
            const [plResp, userResp, sessionUser] = await Promise.all([
                getUserPlaylistByUserId(userId, page),
                getUserInfoFromServer(userId),
                getUserSessionInfo(),
            ])
            if (userResp.code === 0 && userResp.data) {
                setNickname(getTempNickname(userResp.data) || userId || 'Listener')
                setOwnerAvatar(userResp.data.avatar || '')
                if (userResp.data.id && userResp.data.id === sessionUser.userId) {
                    setIsMyPage(true)
                }
            } else {
                setNickname(userId || 'Listener')
                setOwnerAvatar('')
            }
            if (plResp.code === 0) {
                setPlaylists(plResp.data || [])
                if (plResp.data && plResp.data.length > 0) {
                    setTotalCount(plResp.data[0].Count)
                }
            }
            setLoading(false)
        }
        fetchData()
    }, [userId, page])

    if (loading) return <Loading />

    const totalPage = Math.max(1, Math.ceil(totalCount / 10))

    return (
        <Header title="Playlist">
            <PageHero
                coverImage={ownerAvatar || undefined}
                coverTag="Playlist"
                coverMono={nickname.trim().charAt(0).toUpperCase() || 'P'}
                coverGeneratedSeed={userId || nickname}
                title={`${nickname}'s Porkast Playlist`}
                subtitle={`${nickname}@Porkast`}
                bylineAvatar={{ name: nickname, imageUrl: ownerAvatar, allowGenerated: true, seedKey: userId || nickname }}
                bylineName={nickname}
                meta={`${totalCount} playlist${totalCount === 1 ? '' : 's'}`}
                actions={
                    isMyPage ? (
                        <button
                            type="button"
                            className="pk-pill pk-pill--sm"
                            onClick={() => createPlaylistFunction(false)}
                        >
                            <PlusIcon />
                            New playlist
                        </button>
                    ) : undefined
                }
            />

            <section className="pk-tracks">
                {playlists && playlists.length > 0 ? (
                    <div className="pk-poster-row" role="list" aria-label="Playlists">
                        {playlists.map((item, index) => (
                            <div role="listitem" key={item.Id || index} className="pk-poster-row-item">
                                <PlaylistPosterCard
                                    item={item}
                                    userId={userId!}
                                    index={(page - 1) * 10 + index + 1}
                                />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="pk-empty">No playlists yet.</div>
                )}
            </section>

            <Pagination
                page={page}
                totalPage={totalPage}
                buildUrl={(p) => `/playlist/${userId}/?page=${p}`}
            />
        </Header>
    )
}
