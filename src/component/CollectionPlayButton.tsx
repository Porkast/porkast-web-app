import { useAppContext } from './AppContext'
import type { PlaybackQueueItem } from '../types/audio_player'

type CollectionPlayButtonProps = {
    items: PlaybackQueueItem[]
    sourceTitle: string
    sourceKey: string
    hasMore?: boolean
    loadMore?: () => Promise<PlaybackQueueItem[]>
}

const PlayIcon = () => (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M4.6 2.9l8.4 5.1-8.4 5.1z" />
    </svg>
)

const PauseIcon = () => (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <rect x="3.6" y="2.6" width="3.2" height="10.8" rx="1" />
        <rect x="9.2" y="2.6" width="3.2" height="10.8" rx="1" />
    </svg>
)

export default function CollectionPlayButton({
    items,
    sourceTitle,
    sourceKey,
    hasMore = false,
    loadMore,
}: CollectionPlayButtonProps) {
    const { nowPlaying, isPlaying, playEpisode, togglePlayback } = useAppContext()

    if (!items.length) return null

    const first = items[0]
    const isCurrentFirst = Boolean(
        nowPlaying && (nowPlaying.id === first.id || (first.src && nowPlaying.src === first.src))
    )
    const showPause = isCurrentFirst && isPlaying

    const onClick = () => {
        if (isCurrentFirst) {
            togglePlayback()
            return
        }
        playEpisode(first, {
            items,
            sourceTitle,
            sourceKey,
            hasMore,
            loadMore,
        })
    }

    return (
        <button
            type="button"
            className="pk-sq-btn"
            aria-label={showPause ? 'Pause' : 'Play all'}
            title={showPause ? 'Pause' : 'Play all'}
            onClick={onClick}
        >
            {showPause ? <PauseIcon /> : <PlayIcon />}
        </button>
    )
}
