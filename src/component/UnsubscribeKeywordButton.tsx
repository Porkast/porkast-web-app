import { useUnsubscribeKeyword } from "../hooks/useUnsubscribeKeyword";

type UnsubscribeKeywordButtonProps = {
    userId: string;
    keyword: string;
}

const TrashIcon = () => (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3.4 5.2h11.2M7 5.2V3.9a.9.9 0 0 1 .9-.9h2.2a.9.9 0 0 1 .9.9v1.3" />
        <path d="M4.9 5.2l.7 8.6a1.4 1.4 0 0 0 1.4 1.3h4a1.4 1.4 0 0 0 1.4-1.3l.7-8.6" />
    </svg>
)

export default function UnsubscribeKeywordButton(props: UnsubscribeKeywordButtonProps) {
    const { userId, keyword } = props
    const { isUnsubscribing, unsubscribe } = useUnsubscribeKeyword(userId, keyword)

    return (
        <button
            type="button"
            className="pk-sq-btn"
            aria-label="Unsubscribe keyword"
            title="Unsubscribe"
            onClick={unsubscribe}
            disabled={isUnsubscribing}
        >
            {isUnsubscribing ? (
                <span className="loading loading-spinner loading-xs"></span>
            ) : (
                <TrashIcon />
            )}
        </button>
    )
}
