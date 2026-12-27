import { Link, useLocation, useNavigate } from 'react-router-dom'
import { USER_SESSION_UPDATED_EVENT, getUserSessionInfo, isUserLoggedIn, refreshSessionUserFromServer, userSignout } from '../libs/User'
import { syncToServer } from '../libs/User'
import type { ServerUserInfo } from '../libs/User'
import { useEffect, useRef, useState } from 'react'
import { getUserMembershipStatus } from '../libs/Membership'
import Footer from './Footer'
import { UserAvatar } from './AvatarArtwork'

type HeaderProps = {
    title?: string
    keyword?: string
    hideSearchBtn?: boolean
    children?: React.ReactNode
}

type UserInfo = {
    userId: string
    email: string
    token: string
    username?: string
    avatar?: string
}

const HomeIcon = () => (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
        <path d="M2.8 8.6L10 3l7.2 5.6V16a1.3 1.3 0 0 1-1.3 1.3H4.1A1.3 1.3 0 0 1 2.8 16z" />
    </svg>
)

const SearchIcon = () => (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <circle cx="8.9" cy="8.9" r="5.4" />
        <path d="M12.9 12.9L17 17" />
    </svg>
)

const SubscriptionIcon = () => (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2.5 7.8V6.1a1.6 1.6 0 0 1 1.6-1.6h11.8a1.6 1.6 0 0 1 1.6 1.6v7.8a1.6 1.6 0 0 1-1.6 1.6H12" />
        <path d="M2.5 11.2a6.6 6.6 0 0 1 5.9 5.9" />
        <path d="M2.5 14.4a3.4 3.4 0 0 1 2.7 2.7" />
        <path d="M2.6 17.4h.01" />
    </svg>
)

const ListenLaterIcon = () => (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
        <rect x="2.6" y="4.2" width="14.8" height="11.6" rx="2.2" />
        <circle cx="7.4" cy="9.2" r="1.7" />
        <path d="M7.4 10.9h5.4" />
        <circle cx="12.8" cy="9.2" r="1.7" />
        <path d="M5.2 15.8l.6-2.2a1.2 1.2 0 0 1 1.2-.9h6a1.2 1.2 0 0 1 1.2.9l.6 2.2" />
    </svg>
)

const PlaylistIcon = () => (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17.2 12.4V4.9" />
        <path d="M15.2 14.8a2.1 2.1 0 1 0 0-4.2 2.1 2.1 0 0 0 0 4.2Z" />
        <path d="M10 9.7H2.6M13.4 4.9H2.6M10 14.5H2.6" />
    </svg>
)

const GuideIcon = () => (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
        <rect x="2.9" y="4.4" width="14.2" height="11.2" rx="2.4" />
        <path d="M8.6 8.2l4 1.8-4 1.8z" />
    </svg>
)

const PricingIcon = () => (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 2.8l2.1 4.3 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7L3.2 7.8l4.7-.7z" />
    </svg>
)

const ProfileIcon = () => (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="10" cy="6.7" r="3.3" />
        <path d="M3.9 16.6a6.3 6.3 0 0 1 12.2 0" />
    </svg>
)

const LogOutIcon = () => (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7.6 17.3H4.7A1.7 1.7 0 0 1 3 15.6V4.4a1.7 1.7 0 0 1 1.7-1.7h2.9" />
        <path d="M11.5 5.9L15.6 10l-4.1 4.1" />
        <path d="M15.6 10H6.2" />
    </svg>
)

const MenuIcon = () => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
        <path d="M3 5.5h14M3 10h14M3 14.5h14" />
    </svg>
)

const CloseIcon = () => (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
        <path d="M5 5l10 10M15 5L5 15" />
    </svg>
)

const ChevronRightIcon = () => (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3.5L10.5 8 6 12.5" />
    </svg>
)

export default function Header(props: HeaderProps) {
    const navigate = useNavigate()
    const location = useLocation()
    const [searchInputVal, setSearchInputVal] = useState('')
    const [inputPlaceholderVal, setSearchPlaceholderVal] = useState('Search')
    const [headerTitle, setHeaderTitle] = useState('')
    const [isLogin, setIsLogin] = useState(false)
    const [userInfo, setUserInfo] = useState<UserInfo>()
    const [drawerOpen, setDrawerOpen] = useState(false)
    // Keep the promo hidden by default so paid users never see it flash while
    // the async auth / membership checks are still in flight.
    const [showUpgradePromo, setShowUpgradePromo] = useState(false)
    const [authChecked, setAuthChecked] = useState(false)

    useEffect(() => {
        const checkUserLogin = async () => {
            try {
                const isUserLogin = await isUserLoggedIn()
                setIsLogin(isUserLogin)
                if (isUserLogin) {
                    const info = await refreshSessionUserFromServer()
                    const session = info || await getUserSessionInfo()
                    setUserInfo(session)
                    const serverUserInfo: ServerUserInfo = {
                        id: session?.userId,
                        email: session?.email,
                        nickname: session?.username,
                        avatar: session?.avatar,
                        token: session?.token,
                    }
                    syncToServer(serverUserInfo)
                }
            } finally {
                setAuthChecked(true)
            }
        }
        checkUserLogin()
    }, [])

    const showSearchModal = () => {
        setDrawerOpen(false)
        const dialog = document.getElementById('search_modal') as HTMLDialogElement | null
        if (dialog) {
            dialog.open = true
        }
        requestAnimationFrame(() => {
            const searchInput = document.getElementById('search_input') as HTMLInputElement | null
            searchInput?.focus()
        })
    }

    const onSearchInputChanged = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchInputVal(e.target.value)
    }

    const onSearchButtonClicked = () => {
        const dialog = document.getElementById('search_modal') as HTMLDialogElement | null
        if (dialog) {
            dialog.open = false
        }
        const typed = searchInputVal.trim()
        // Fall back to the keyword the header was opened with when nothing is typed
        const query = typed.length > 0
            ? typed
            : (inputPlaceholderVal !== 'Search' ? inputPlaceholderVal.trim() : '')
        if (query.length === 0) {
            return
        }
        navigate('/search?q=' + encodeURIComponent(query))
    }

    // Keep the latest handler in a ref so the global listener is registered once
    const keyHandlerRef = useRef<(e: KeyboardEvent) => void>(() => { })
    keyHandlerRef.current = (e: KeyboardEvent) => {
        if (e.key !== 'Enter') return
        const dialog = document.getElementById('search_modal') as HTMLDialogElement | null
        // Only react while the search dialog is open, so Enter elsewhere is left alone
        if (!dialog || !dialog.open) return
        onSearchButtonClicked()
    }

    const handleLogout = async () => {
        await userSignout()
        setIsLogin(false)
        setUserInfo(undefined)
        setDrawerOpen(false)
        navigate('/')
    }

    useEffect(() => {
        if (props.keyword && props.keyword.length > 0) {
            setSearchInputVal(props.keyword)
        } else {
            setSearchPlaceholderVal('Search')
        }
        if (props.title && props.title.length > 0) {
            setHeaderTitle(props.title)
        }
    }, [])

    useEffect(() => {
        const getUserInfo = async () => {
            const info = await getUserSessionInfo()
            setUserInfo(info)
        }
        getUserInfo()
        const onSessionUpdated = (event: Event) => {
            const detail = (event as CustomEvent<UserInfo>).detail
            if (detail) {
                setUserInfo(detail)
                setIsLogin(Boolean(detail.userId))
            } else {
                getUserInfo()
            }
        }
        window.addEventListener(USER_SESSION_UPDATED_EVENT, onSessionUpdated)
        return () => window.removeEventListener(USER_SESSION_UPDATED_EVENT, onSessionUpdated)
    }, [])

    useEffect(() => {
        const listener = (e: KeyboardEvent) => keyHandlerRef.current(e)
        window.addEventListener('keydown', listener)
        return () => window.removeEventListener('keydown', listener)
    }, [])

    useEffect(() => {
        setDrawerOpen(false)
    }, [location.pathname])

    const userId = userInfo?.userId || ''

    useEffect(() => {
        // Wait until the auth check has resolved, otherwise signed-in paid users
        // briefly render the promo before we know who they are.
        if (!authChecked) return
        if (!isLogin || !userId) {
            setShowUpgradePromo(true)
            return
        }
        let cancelled = false
        const checkMembership = async () => {
            const status = await getUserMembershipStatus(userId)
            if (cancelled) return
            // Hide the upgrade promo once the user is on any active paid plan
            setShowUpgradePromo(!(status.isActive && status.tier !== 'free'))
        }
        checkMembership()
        return () => {
            cancelled = true
        }
    }, [authChecked, isLogin, userId])

    const displayName = isLogin
        ? (userInfo?.username || userInfo?.email?.split('@')[0] || 'Listener')
        : 'Guest'
    const displaySub = isLogin ? (userInfo?.email || 'Signed in') : 'Sign in to sync'
    const allowGeneratedAvatar = !location.pathname.startsWith('/share')
    const personal = (path: string) => (isLogin && userId ? `${path}/${userId}` : '/signin')

    const isActive = (prefix: string, exact = false) => {
        if (exact) return location.pathname === prefix
        return location.pathname === prefix || location.pathname.startsWith(prefix + '/')
    }

    const navItems: Array<{
        key: string
        label: string
        icon: React.ReactNode
        to?: string
        onClick?: () => void
        active?: boolean
        badge?: string
    }> = [
        { key: 'home', label: 'Home', icon: <HomeIcon />, to: '/', active: isActive('/', true) },
        { key: 'search', label: 'Search', icon: <SearchIcon />, onClick: showSearchModal, active: isActive('/search') },
        { key: 'subscription', label: 'Subscription', icon: <SubscriptionIcon />, to: personal('/subscription'), active: isActive('/subscription') },
        { key: 'listenlater', label: 'Listen Later', icon: <ListenLaterIcon />, to: personal('/listenlater'), active: isActive('/listenlater') },
        { key: 'playlist', label: 'Playlist', icon: <PlaylistIcon />, to: personal('/playlist'), active: isActive('/playlist') },
        { key: 'pricing', label: 'Pricing', icon: <PricingIcon />, to: '/pricing', active: isActive('/pricing') },
        { key: 'guide', label: 'Guide', icon: <GuideIcon />, to: '/guide/apple-podcast', active: isActive('/guide') },
    ]

    const renderNav = (mobile = false) => (
        <ul className="pk-rail-nav">
            {navItems.map((item) => {
                const className = `pk-rail-item ${item.active ? 'is-active' : ''}`
                if (item.to) {
                    return (
                        <li key={item.key}>
                            <Link to={item.to} className={className} onClick={() => mobile && setDrawerOpen(false)}>
                                {item.icon}
                                <span className="pk-lbl">{item.label}</span>
                            </Link>
                        </li>
                    )
                }
                return (
                    <li key={item.key}>
                        <button type="button" className={className} onClick={item.onClick}>
                            {item.icon}
                            <span className="pk-lbl">{item.label}</span>
                        </button>
                    </li>
                )
            })}
        </ul>
    )

    const renderAccount = () => (
        <Link to={isLogin ? '/profile' : '/signin'} className="pk-acct" onClick={() => setDrawerOpen(false)}>
            <span className="pk-acct-av">
                <UserAvatar
                    imageUrl={userInfo?.avatar}
                    name={displayName}
                    seedKey={userInfo?.userId || displayName}
                    allowGenerated={allowGeneratedAvatar}
                    alt=""
                />
            </span>
            <span className="pk-acct-txt">
                <span className="pk-acct-name">{displayName}</span>
                <span className="pk-acct-sub">{displaySub}</span>
            </span>
            <ChevronRightIcon />
        </Link>
    )

    return (
        <>
            <div className="pk-shell">
                {/* ================= LEFT RAIL (desktop) ================= */}
                <aside className="pk-rail">
                    <div className="pk-brand">
                        <Link to="/" className="pk-wordmark" aria-label="Porkast home">
                            Porkast<span className="pk-wordmark-dot" aria-hidden="true" />
                        </Link>
                        <Link to="/pricing" className="pk-rail-collapse" aria-label="Porkast Plus" title="Porkast Plus">
                            <PricingIcon />
                        </Link>
                    </div>

                    {renderAccount()}
                    {renderNav(false)}

                    <div className="pk-rail-foot">
                        {showUpgradePromo ? (
                            <div className="pk-promo">
                                <h3>Porkast Plus</h3>
                                <p>More keyword subscriptions, real-time updates and priority crawling.</p>
                                <Link to="/pricing" className="pk-promo-btn">Upgrade</Link>
                            </div>
                        ) : null}

                        <ul className="pk-rail-nav" style={{ marginTop: 0 }}>
                            <li>
                                <Link to={isLogin ? '/profile' : '/signin'} className={`pk-rail-item ${isActive('/profile') ? 'is-active' : ''}`}>
                                    <ProfileIcon />
                                    <span className="pk-lbl">{isLogin ? 'Profile' : 'Sign In'}</span>
                                </Link>
                            </li>
                            {isLogin ? (
                                <li>
                                    <button type="button" className="pk-rail-item" onClick={handleLogout}>
                                        <LogOutIcon />
                                        <span className="pk-lbl">Sign Out</span>
                                    </button>
                                </li>
                            ) : null}
                        </ul>
                    </div>
                </aside>

                {/* ================= MAIN COLUMN ================= */}
                <div className="pk-main-col">
                    <header className="pk-mobilebar">
                        <button
                            type="button"
                            className="pk-mobile-iconbtn"
                            aria-label="Open navigation"
                            onClick={() => setDrawerOpen(true)}
                        >
                            <MenuIcon />
                        </button>
                        <Link to="/" className="pk-wordmark" aria-label="Porkast home">
                            Porkast<span className="pk-wordmark-dot" aria-hidden="true" />
                        </Link>
                        <span className="pk-mobilebar-title">{headerTitle}</span>
                        <button type="button" className="pk-mobile-iconbtn" aria-label="Search" onClick={showSearchModal}>
                            <SearchIcon />
                        </button>
                    </header>

                    <main className="pk-content">{props.children}</main>
                    <Footer />
                </div>
            </div>

            {/* ================= MOBILE DRAWER ================= */}
            {drawerOpen ? (
                <>
                    <div className="pk-drawer-overlay" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
                    <aside className="pk-drawer" aria-label="Navigation">
                        <div className="pk-brand" style={{ justifyContent: 'space-between' }}>
                            <Link to="/" className="pk-wordmark" onClick={() => setDrawerOpen(false)}>
                                Porkast<span className="pk-wordmark-dot" aria-hidden="true" />
                            </Link>
                            <button
                                type="button"
                                className="pk-rail-collapse"
                                aria-label="Close navigation"
                                onClick={() => setDrawerOpen(false)}
                            >
                                <CloseIcon />
                            </button>
                        </div>
                        {renderAccount()}
                        {renderNav(true)}
                        <div className="pk-rail-foot">
                            {showUpgradePromo ? (
                                <div className="pk-promo">
                                    <h3>Porkast Plus</h3>
                                    <p>More keyword subscriptions, real-time updates and priority crawling.</p>
                                    <Link to="/pricing" className="pk-promo-btn" onClick={() => setDrawerOpen(false)}>Upgrade</Link>
                                </div>
                            ) : null}
                            <ul className="pk-rail-nav" style={{ marginTop: 0 }}>
                                <li>
                                    <Link to={isLogin ? '/profile' : '/signin'} className="pk-rail-item" onClick={() => setDrawerOpen(false)}>
                                        <ProfileIcon />
                                        <span className="pk-lbl">{isLogin ? 'Profile' : 'Sign In'}</span>
                                    </Link>
                                </li>
                                {isLogin ? (
                                    <li>
                                        <button type="button" className="pk-rail-item" onClick={handleLogout}>
                                            <LogOutIcon />
                                            <span className="pk-lbl">Sign Out</span>
                                        </button>
                                    </li>
                                ) : null}
                            </ul>
                        </div>
                    </aside>
                </>
            ) : null}

            {/* ================= SEARCH MODAL ================= */}
            <dialog id="search_modal" className="modal">
                <div className="modal-box border border-[var(--pk-hairline-2)] bg-[#17120f]">
                    <div className="pk-eyebrow mb-4">
                        <span className="pk-eyebrow-dot" aria-hidden="true" />
                        Explore Podcast
                    </div>
                    <div className="pk-searchbar">
                        <input
                            id="search_input"
                            type="text"
                            placeholder={inputPlaceholderVal}
                            value={searchInputVal}
                            onChange={onSearchInputChanged}
                        />
                        <form id="search_form" method="dialog" onSubmit={(e) => { e.preventDefault(); onSearchButtonClicked() }}>
                            <button id="search_button" type="submit" className="pk-pill">
                                <SearchIcon />
                                Search
                            </button>
                        </form>
                    </div>
                </div>
                <form method="dialog" className="modal-backdrop">
                    <button>close</button>
                </form>
            </dialog>
        </>
    )
}
