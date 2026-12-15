import { useNavigate } from "react-router-dom"
import { useAppContext } from "./AppContext"
import { MsgAlertType } from "./MsgAlert"
import { getUserInfoFromServer } from "../libs/User"

const NICKNAME_PATTERN = /^[^\s%/?#&=+]{1,32}$/u

const resolveUserRef = async (userId: string): Promise<string> => {
    if (!userId) return ''
    try {
        const resp = await getUserInfoFromServer(userId)
        const nickname = resp?.data?.nickname
        if (nickname && NICKNAME_PATTERN.test(nickname)) {
            return nickname
        }
    } catch { /* ignore, fall back to userId */ }
    return userId
}

const ShareIcon = () => (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2.6 13.8c1.3-4.4 4.2-6.1 8-6.1V4.4L16 8.7l-5.4 4.3v-3.3c-3 0-5.8.9-8 4.1z" />
    </svg>
)

const ShareButton = ({ label, onClick }: { label: string; onClick: () => void }) => (
    <button
        type="button"
        className="pk-sq-btn"
        aria-label={label}
        title={label}
        onClick={onClick}
    >
        <ShareIcon />
    </button>
)

export type SharePlaylistBtnProps = {
    userId: string
    playlistId: string
}

export const SharePlaylistBtn = (props: SharePlaylistBtnProps) => {
    const navigate = useNavigate()

    const onShareBtnClick = async () => {
        const userRef = await resolveUserRef(props.userId)
        navigate('/share/playlist/' + props.playlistId + '/' + userRef)
    }

    return <ShareButton label="Share playlist" onClick={onShareBtnClick} />
}

export type SharedListenLaterBtnProps = {
    creatorId: string
}

export const SharedListenLaterBtn = (props: SharedListenLaterBtnProps) => {
    const navigate = useNavigate()

    const onShareBtnClick = async () => {
        const userRef = await resolveUserRef(props.creatorId)
        navigate('/share/listenlater/' + userRef)
    }

    return <ShareButton label="Share Listen Later" onClick={onShareBtnClick} />
}

export type ShareSearchSubscriptionBtnProps = {
    userId: string
    keyword: string
}

export const ShareSearchSubscriptionBtn = (props: ShareSearchSubscriptionBtnProps) => {
    const navigate = useNavigate()

    const onShareBtnClick = async () => {
        const userRef = await resolveUserRef(props.userId)
        navigate('/share/subscription/' + userRef + '/' + props.keyword)
    }

    return <ShareButton label="Share keyword subscription" onClick={onShareBtnClick} />
}

export const CopyRSSLinkBtn = (props: { rssLink: string }) => {
    const appContext = useAppContext()
    const rssLink = props.rssLink

    const onCopyBtnClick = () => {
        navigator.clipboard.writeText(rssLink)
        if (!appContext) {
            return
        }
        appContext.showMsgAlert('Copied to clipboard!', MsgAlertType.INFO)
    }

    return (
        <div className="pk-searchbar" style={{ paddingLeft: 16 }}>
            <input type="text" value={rssLink} readOnly aria-label="RSS link" />
            <button type="button" className="pk-pill" onClick={onCopyBtnClick}>Copy</button>
        </div>
    )
}
