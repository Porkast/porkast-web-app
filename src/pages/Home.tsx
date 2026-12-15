import { Link } from 'react-router-dom'
import Header from '../component/Header'
import SearchInput from '../component/SearchInput'

const RssIcon = () => (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <path d="M3.4 13.6a3 3 0 0 1 3 3" />
        <path d="M3.4 9.2a7.4 7.4 0 0 1 7.4 7.4" />
        <path d="M3.4 4.6a12 12 0 0 1 12 12" />
    </svg>
)

export default function Home() {
    return (
        <Header hideSearchBtn={true}>
            <section className="pk-home-hero">
                <div>
                    <div className="pk-eyebrow">
                        <span className="pk-eyebrow-dot" aria-hidden="true" />
                        Personalized podcast discovery
                    </div>
                    <h1 className="pk-home-title">
                        Discover. Subscribe. Share.
                        <em>Your Personalized Podcast.</em>
                    </h1>
                    <p className="pk-home-sub">
                        Start from a keyword. Porkast watches podcast sources for you, collects matching episodes,
                        and turns your Listen Later and playlists into shareable RSS feeds.
                    </p>
                    <div className="pk-home-search">
                        <SearchInput placeholder="Start from search" />
                    </div>
                    <div className="pk-home-actions">
                        <Link to="/pricing" className="pk-pill">Explore plans</Link>
                        <Link to="/guide/apple-podcast" className="pk-pill pk-pill--ghost">Apple Podcasts guide</Link>
                    </div>
                </div>

                <div className="pk-home-art" aria-hidden="true">
                    <div className="pk-art-tile pk-art-tile--1">
                        <span>Listen Later</span>
                        <RssIcon />
                    </div>
                    <div className="pk-art-tile pk-art-tile--2">
                        <span>Playlists</span>
                        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 5.4h12M3 11h9M3 16.6h7" />
                            <circle cx="16" cy="14" r="2.6" />
                            <path d="M18.6 14V6.6" />
                        </svg>
                    </div>
                    <div className="pk-art-tile pk-art-tile--3">
                        <span>Keyword subscriptions</span>
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                            <path d="M10 3v14M3 10h14" />
                        </svg>
                    </div>
                </div>
            </section>

            <section className="pk-home-grid">
                <div className="pk-feature-card">
                    <span className="pk-feature-icon" aria-hidden="true">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 0.92-2.85-.9.04-1.99.6-2.64 1.35-.58.67-1.09 1.74-.95 2.77 1 .08 2.05-.52 2.67-1.27z" />
                        </svg>
                    </span>
                    <h3>Porkast for iOS</h3>
                    <p>Discover podcasts, manage subscriptions, and listen on the go with our native iOS app.</p>
                    <a
                        href="https://apps.apple.com/us/app/porkast/id6768356920"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pk-pill"
                    >
                        Download on App Store
                    </a>
                </div>

                <div className="pk-feature-card">
                    <span className="pk-feature-icon" aria-hidden="true">
                        <svg width="22" height="22" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                        </svg>
                    </span>
                    <h3>Also on Telegram</h3>
                    <p>Discover podcasts, manage subscriptions, and share episodes — all from Telegram.</p>
                    <a
                        href="https://t.me/PorkcastBot"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pk-pill"
                    >
                        Try Telegram Bot
                    </a>
                </div>
            </section>
        </Header>
    )
}
