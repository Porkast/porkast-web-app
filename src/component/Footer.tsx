import { Link } from 'react-router-dom'

export default function Footer() {
    return (
        <footer className="pk-footer">
            <div className="pk-footer-inner">
                <p style={{ margin: 0 }}>© 2023 - 2026 Porkast. All rights reserved.</p>
                <nav className="pk-footer-links" aria-label="Footer">
                    <Link to="/guide/apple-podcast">Apple Podcasts Guide</Link>
                    <Link to="/content-policy">Content Policy</Link>
                    <Link to="/privacy">Privacy</Link>
                    <Link to="/terms">Terms</Link>
                </nav>
            </div>
        </footer>
    )
}
