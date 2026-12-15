import { useAppContext } from "./AppContext";
import { MsgAlertType } from "./MsgAlert";
import { useEffect, useState } from "react";
import { getUserSessionInfo } from "../libs/User";
import { subscribeUserListenLater } from "../libs/Subscription";

type SubscribeListenLaterBtnProps = {
    creatorId: string;
}

const PlusIcon = () => (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
        <path d="M8 3v10M3 8h10" />
    </svg>
)

export default function SubscribeListenLaterBtn(props: SubscribeListenLaterBtnProps) {
    const { creatorId } = props
    const [currentUserId, setCurrentUserId] = useState('')
    const appContext = useAppContext()

    const onSubscribeListenlaterBtnClick = async () => {
        if (creatorId == currentUserId) {
            appContext.showMsgAlert('This is your Listen Later', MsgAlertType.WARN)
            return
        }
        const userInfo = await getUserSessionInfo()
        const resp = await subscribeUserListenLater(currentUserId, creatorId, userInfo?.token)
        if (resp.code === 0) {
            appContext.showMsgAlert('Subscribed Success', MsgAlertType.SUCCESS)
        } else {
            appContext.showMsgAlert('Subscribed Failed : ' + resp.message, MsgAlertType.FAILED)
        }
    }

    useEffect(() => {
        const getUserInfo = async () => {
            const userInfo = await getUserSessionInfo()
            setCurrentUserId(userInfo.userId)
        }
        getUserInfo()
    }, [creatorId])

    return (
        <button type="button" className="pk-pill pk-pill--sm" onClick={onSubscribeListenlaterBtnClick}>
            <PlusIcon />
            Subscribe
        </button>
    )
}
