import { Link } from 'react-router-dom'
import Header from '../component/Header'

export default function NotFound() {
    return (
        <Header hideSearchBtn={true}>
            <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="pk-eyebrow mb-4">
                    <span className="pk-eyebrow-dot" aria-hidden="true" />
                    Not found
                </div>
                <h1 className="pk-hero-title" style={{ fontSize: 64 }}>404</h1>
                <p className="text-[var(--pk-ink-2)] mt-4 mb-8">This page is off the air.</p>
                <Link to="/" className="pk-pill">Go Home</Link>
            </div>
        </Header>
    )
}
