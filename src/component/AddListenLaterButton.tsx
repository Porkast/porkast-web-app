import { addToListenLater } from "../libs/ListenLater";
import { useAppContext } from "./AppContext";
import { MsgAlertType } from "./MsgAlert";
import { useEffect, useState } from "react";
import { getUserSessionInfo } from "../libs/User";

type AddListenLaterButtonProps = {
    userId?: string;
    itemId: string;
    channelId: string;
}

const ClockPlusIcon = () => (
    <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="8" cy="9.2" r="5.6" />
        <path d="M8 6.2v3l2 1.3" />
        <path d="M14.4 4.4v3.4M12.7 6.1h3.4" />
    </svg>
)

export default function AddListenLaterButton(props: AddListenLaterButtonProps) {
    const { userId, itemId, channelId } = props
    const [currentUserId, setCurrentUserId] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const appContext = useAppContext()

    useEffect(() => {
        const getUserInfo = async () => {
            const userInfo = await getUserSessionInfo()
            if (userId) {
                setCurrentUserId(userId)
            } else {
                setCurrentUserId(userInfo.userId)
            }
        }
        getUserInfo()
    }, [userId, itemId, channelId])

    const onAddListenLaterBtnClick = async () => {
        if (isLoading) {
            return
        }
        setIsLoading(true)
        if (currentUserId == '') {
            appContext.showMsgAlert('Please login first', MsgAlertType.FAILED)
            setIsLoading(false)
            return
        }

        const resp = await addToListenLater(channelId, itemId, currentUserId, "itunes").finally(() => {
            setIsLoading(false)
        })
        if (resp && resp.code === 0) {
            appContext.showMsgAlert('Done', MsgAlertType.SUCCESS)
        } else {
            appContext.showMsgAlert(resp?.message || 'Failed', MsgAlertType.FAILED)
        }
        setIsLoading(false)
    }

    return (
        <button
            type="button"
            className="pk-icon-btn"
            aria-label="Add to Listen Later"
            title="Listen Later"
            onClick={onAddListenLaterBtnClick}
        >
            {
                isLoading ? (
                    <span className="loading loading-spinner loading-xs"></span>
                ) : (
                    <ClockPlusIcon />
                )
            }
        </button>
    )
}
