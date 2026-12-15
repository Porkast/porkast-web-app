import { Link } from 'react-router-dom'
import { smoothScrollToTop } from '../libs/Common'

type PaginationProps = {
    page: number
    totalPage: number
    buildUrl: (page: number) => string
}

const ArrowLeft = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 3.5L5.5 8 10 12.5" />
    </svg>
)

const ArrowRight = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3.5L10.5 8 6 12.5" />
    </svg>
)

export default function Pagination({ page, totalPage, buildUrl }: PaginationProps) {
    const safeTotal = Math.max(1, totalPage)
    if (safeTotal <= 1 && page <= 1) return null

    const hasPrev = page > 1
    const hasNext = page < safeTotal

    return (
        <nav className="pk-pagination" aria-label="Pagination">
            {hasPrev ? (
                <Link
                    to={buildUrl(page - 1)}
                    className="pk-icon-btn"
                    aria-label="Previous page"
                    title="Previous page"
                    onClick={() => smoothScrollToTop()}
                >
                    <ArrowLeft />
                </Link>
            ) : (
                <button type="button" className="pk-icon-btn" aria-label="Previous page" disabled>
                    <ArrowLeft />
                </button>
            )}

            <span className="pk-pagination-info">Page {page} / {safeTotal}</span>

            {hasNext ? (
                <Link
                    to={buildUrl(page + 1)}
                    className="pk-icon-btn"
                    aria-label="Next page"
                    title="Next page"
                    onClick={() => smoothScrollToTop()}
                >
                    <ArrowRight />
                </Link>
            ) : (
                <button type="button" className="pk-icon-btn" aria-label="Next page" disabled>
                    <ArrowRight />
                </button>
            )}
        </nav>
    )
}
