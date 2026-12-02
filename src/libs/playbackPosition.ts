/**
 * Per-episode playback position memory.
 *
 * Stores the last few seconds played for recently listened episodes so the
 * listener can continue where they stopped after a reload, a full page
 * navigation, or after coming back to the episode later.
 *
 * Entries are keyed by the episode audio URL (stable across routes) and are
 * pruned both by age and by total count, so localStorage cannot grow forever.
 */

const STORAGE_KEY = 'porkast:playback-positions';

/** Maximum number of episodes kept in storage. */
const MAX_ENTRIES = 30;

/** Entries older than this are dropped on read. */
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

/** Ignore positions that are too close to the start to be worth resuming. */
export const MIN_RESUME_SECONDS = 5;

/** Do not resume if the episode is basically finished. */
export const END_EPSILON_SECONDS = 10;

type PositionEntry = {
    /** Playback position in seconds. */
    t: number;
    /** Last update timestamp (ms since epoch). */
    at: number;
};

type PositionMap = Record<string, PositionEntry>;

const hasWindow = typeof window !== 'undefined';

function readMap(): PositionMap {
    if (!hasWindow) return {};
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return {};
        return parsed as PositionMap;
    } catch {
        return {};
    }
}

function writeMap(map: PositionMap) {
    if (!hasWindow) return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch {
        // Storage can be unavailable (private mode / quota); playback still works.
    }
}

function isFresh(entry: PositionEntry): boolean {
    return Date.now() - (entry.at ?? 0) < MAX_AGE_MS;
}

/**
 * Returns the position to resume from, or 0 when the episode should start from
 * the beginning (never played, too early, too close to the end, or expired).
 */
export function getResumeTime(src: string, duration = 0): number {
    if (!src) return 0;
    const entry = readMap()[src];
    if (!entry || !isFresh(entry)) return 0;
    if (!Number.isFinite(entry.t) || entry.t < MIN_RESUME_SECONDS) return 0;
    if (duration > 0 && entry.t > duration - END_EPSILON_SECONDS) return 0;
    return Math.floor(entry.t);
}

function store(src: string, seconds: number) {
    if (!src || !Number.isFinite(seconds) || seconds < 0) return;

    const now = Date.now();
    const map = readMap();

    // Drop expired entries first.
    for (const key of Object.keys(map)) {
        if (!isFresh(map[key])) delete map[key];
    }

    if (seconds < MIN_RESUME_SECONDS) {
        delete map[src];
    } else {
        map[src] = { t: seconds, at: now };
    }

    // Keep only the most recent entries.
    const keys = Object.keys(map);
    if (keys.length > MAX_ENTRIES) {
        keys
            .sort((a, b) => (map[a].at ?? 0) - (map[b].at ?? 0))
            .slice(0, keys.length - MAX_ENTRIES)
            .forEach((key) => delete map[key]);
    }

    writeMap(map);
}

/** Remembers the current position of an episode. */
export function savePlaybackPosition(src: string, seconds: number) {
    store(src, seconds);
}

/** Forgets the saved position (used when an episode finished playing). */
export function clearPlaybackPosition(src: string) {
    if (!src) return;
    const map = readMap();
    if (!(src in map)) return;
    delete map[src];
    writeMap(map);
}
