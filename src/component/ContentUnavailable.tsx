import { Link } from 'react-router-dom'
import { CONTENT_REPORT_EMAIL } from '../libs/contentFilter'

export default function ContentUnavailable() {
    return (
        <div className="w-full flex justify-center">
            <div className="w-full max-w-xl py-16 text-center">
                <div className="pk-eyebrow mb-4 justify-center">
                    <span className="pk-eyebrow-dot" aria-hidden="true" />
                    Not available
                </div>
                <h1 className="pk-hero-title" style={{ fontSize: 38 }}>Content unavailable</h1>
                <p className="mt-4 text-[var(--pk-ink-2)] leading-relaxed">
                    This podcast or episode is not available because it may contain adult or prohibited content that violates our Content Policy.
                </p>
                <div className="flex justify-center gap-3 mt-7 flex-wrap">
                    <Link to="/content-policy" className="pk-pill">Content Policy</Link>
                    <a
                        href={`mailto:${CONTENT_REPORT_EMAIL}?subject=${encodeURIComponent('Content report')}`}
                        className="pk-pill pk-pill--ghost"
                    >
                        Report content
                    </a>
                </div>
            </div>
        </div>
    )
}
