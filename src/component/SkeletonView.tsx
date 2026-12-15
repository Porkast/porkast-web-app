const SkeletonRow = () => (
    <div className="pk-row">
        <div className="skeleton pk-thumb" style={{ borderRadius: 4 }}></div>
        <div className="pk-row-body">
            <div className="skeleton h-4 w-2/5 rounded-md"></div>
            <div className="skeleton h-3 w-1/4 rounded-md mt-2"></div>
            <div className="skeleton h-3 w-3/4 rounded-md mt-2"></div>
        </div>
        <div className="pk-row-actions">
            <div className="skeleton h-[34px] w-[74px] rounded-full"></div>
            <div className="skeleton h-5 w-5 rounded-md"></div>
            <div className="skeleton h-5 w-5 rounded-md"></div>
        </div>
    </div>
)

export const SkeletonListenLaterEpisodeView = () => <SkeletonRow />

export const SkeletonListenPlaylistView = () => <SkeletonRow />

export const SkeletonSearchEpisodeView = () => <SkeletonRow />
