import { useEffect, useState } from "react";
import { getUserSessionInfo } from "../libs/User";
import { useAppContext } from "./AppContext";

type AddToPlaylistButtonProps = {
    itemTitle: string;
    itemId: string;
    channelId: string;
}

const ListPlusIcon = () => (
    <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 5.4h8.4M3 9h6M3 12.6h4.4" />
        <path d="M13.4 8.2v5.2M10.8 10.8h5.2" />
    </svg>
)

export default function AddToPlaylistButton(props: AddToPlaylistButtonProps) {
    const { itemTitle: feedTitle, itemId, channelId } = props
    const [currentUserId, setCurrentUserId] = useState('')
    const appContext = useAppContext()

    const onAddToPlaylistBtnClick = async () => {
        appContext.addToPlayListFunction(currentUserId, feedTitle, channelId, itemId, "itunes")
    }

    useEffect(() => {
        const getUserInfo = async () => {
            const userInfo = await getUserSessionInfo()
            if (userInfo && userInfo.userId) {
                setCurrentUserId(userInfo.userId)
            }
        }
        getUserInfo()
    }, [itemId, channelId])

    return (
        <button
            type="button"
            className="pk-icon-btn"
            aria-label="Add to playlist"
            title="Add to playlist"
            onClick={onAddToPlaylistBtnClick}
        >
            <ListPlusIcon />
        </button>
    )
}
