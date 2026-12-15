import { useAppContext } from './AppContext';
import { audioParamsToQueueItem } from '../types/audio_player';

type AudioPlayButtonProps = {
    data: AudioPlayerParams;
    onPlay?: () => void;
};

const PlayIcon = () => (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
        <path d="M4 2.4l8 4.6-8 4.6z" />
    </svg>
);

const PauseIcon = () => (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
        <rect x="3" y="2.4" width="2.8" height="9.2" rx="0.9" />
        <rect x="8.2" y="2.4" width="2.8" height="9.2" rx="0.9" />
    </svg>
);

export default function AudioPlayButton({ data, onPlay }: AudioPlayButtonProps) {
    const { nowPlaying, isPlaying, playEpisode, togglePlayback } = useAppContext();

    const targetId = data.id || data.itemId || data.src;
    const isCurrentEpisode = Boolean(
        nowPlaying &&
            ((targetId && nowPlaying.id === targetId) ||
                (data.src && nowPlaying.src === data.src))
    );
    const isPlayingThisEpisode = isCurrentEpisode && isPlaying;

    const onPlayBtnClick = () => {
        if (isCurrentEpisode) {
            togglePlayback();
            return;
        }
        if (onPlay) {
            onPlay();
            return;
        }
        playEpisode(audioParamsToQueueItem(data));
    };

    return (
        <button
            type="button"
            aria-label={isPlayingThisEpisode ? 'Pause episode' : 'Play episode'}
            title={isPlayingThisEpisode ? 'Pause episode' : 'Play episode'}
            className={`pk-pill ${isCurrentEpisode && !isPlayingThisEpisode ? 'pk-pill--muted' : ''}`}
            onClick={onPlayBtnClick}
        >
            {isPlayingThisEpisode ? <PauseIcon /> : <PlayIcon />}
            <span>{isPlayingThisEpisode ? 'Pause' : 'Play'}</span>
        </button>
    );
}
