import { useParams, useSearchParams, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Header from '../../component/Header'
import PageHero from '../../component/Hero'
import Pagination from '../../component/Pagination'
import { formatDateTime, parseHtmlStrinText } from '../../libs/Common'
import { getUserPlaylistByUserId } from '../../libs/Playlist'
import { getTempNickname, getUserInfoFromServer, getUserSessionInfo } from '../../libs/User'
import type { UserPlaylistDto } from '../../types/playlist'
import { EditPlaylistInfoBtn } from '../../component/EditPlaylistInfo'
import Loading from '../../component/Loading'
import { useAppContext } from '../../component/AppContext'

const PlusIcon = () => (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
        <path d="M8 3v10M3 8h10" />
    </svg>
)

const ChevronRightIcon = () => (
    <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 4l5 5-5 5" />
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
    const [avatar, setAvatar] = useState('')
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
                setAvatar(userResp.data.avatar || '')
                if (userResp.data.id && userResp.data.id === sessionUser.userId) {
                    setIsMyPage(true)
                }
            } else {
                setNickname(userId || 'Listener')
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
                coverTag="Playlist"
                coverMono={nickname.trim().charAt(0).toUpperCase() || 'P'}
                title={`${nickname}'s Porkast Playlist`}
                subtitle={`${nickname}@Porkast`}
                bylineAvatar={{ name: nickname, imageUrl: avatar }}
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
                    playlists.map((item, index) => {
                        const descriptionText = parseHtmlStrinText(item.Description || '').replace(/\s+/g, ' ').trim()
                        const initial = (item.PlaylistName || 'P').trim().charAt(0).toUpperCase()
                        return (
                            <article key={index} className="pk-row">
                                <Link
                                    to={`/playlist/${userId}/${item.Id}`}
                                    className="pk-thumb pk-thumb--gradient"
                                    aria-label={item.PlaylistName}
                                    title="Open playlist"
                                >
                                    {initial}
                                </Link>
                                <div className="pk-row-body">
                                    <div className="pk-row-title">
                                        <Link to={`/playlist/${userId}/${item.Id}`} className="pk-row-name">
                                            {item.PlaylistName}
                                        </Link>
                                        <span className="pk-tag">Playlist</span>
                                    </div>
                                    {descriptionText ? <p className="pk-row-desc">{descriptionText}</p> : null}
                                    <div className="pk-row-author">
                                        <span>Created {formatDateTime(item.RegDate?.toLocaleString())}</span>
                                    </div>
                                </div>
                                <div className="pk-row-actions">
                                    <EditPlaylistInfoBtn CreatorId={userId!} PlaylistId={item.Id} />
                                    <Link
                                        to={`/playlist/${userId}/${item.Id}`}
                                        className="pk-icon-btn"
                                        aria-label="Open playlist"
                                        title="Open playlist"
                                    >
                                        <ChevronRightIcon />
                                    </Link>
                                </div>
                            </article>
                        )
                    })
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
