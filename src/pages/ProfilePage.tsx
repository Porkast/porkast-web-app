import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../component/Header'
import { UserAvatar } from '../component/AvatarArtwork'
import { getUserSessionInfo, getUserInfoFromServer, updateAvatarToServer, updateNicknameToServer, setUserSessionInfo } from '../libs/User'
import { APPLE_SUBSCRIPTIONS_URL, formatKeywordUsage, formatTier, getUserMembershipStatus } from '../libs/Membership'
import type { MembershipStatusResult } from '../types/membership'
import Loading from '../component/Loading'

const NICKNAME_PATTERN = /^[^\s%/?#&=+]{1,32}$/u

export default function ProfilePage() {
    const [loading, setLoading] = useState(true)
    const [email, setEmail] = useState('')
    const [userId, setUserId] = useState('')
    const [nicknameInput, setNicknameInput] = useState('')
    const [savedNickname, setSavedNickname] = useState('')
    const [avatarInput, setAvatarInput] = useState('')
    const [savedAvatar, setSavedAvatar] = useState('')
    const [savingAvatar, setSavingAvatar] = useState(false)
    const [avatarMessage, setAvatarMessage] = useState({ text: '', type: '' })
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState({ text: '', type: '' })
    const [membership, setMembership] = useState<MembershipStatusResult | null>(null)

    useEffect(() => {
        const load = async () => {
            const session = await getUserSessionInfo()
            setEmail(session.email)
            setUserId(session.userId)
            if (session.userId) {
                const resp = await getUserInfoFromServer(session.userId)
                if (resp.code === 0 && resp.data) {
                    const nick = resp.data.nickname || ''
                    setSavedNickname(nick)
                    setNicknameInput(nick)
                    const avatar = resp.data.avatar || ''
                    setSavedAvatar(avatar)
                    setAvatarInput(avatar)
                }
                const membershipStatus = await getUserMembershipStatus(session.userId)
                setMembership(membershipStatus)
            }
            setLoading(false)
        }
        load()
    }, [])

    const onSaveAvatar = async (clear: boolean = false) => {
        const trimmed = clear ? '' : avatarInput.trim()
        setAvatarMessage({ text: '', type: '' })
        if (trimmed !== '' && !/^(https?:\/\/|\/)/i.test(trimmed)) {
            setAvatarMessage({ text: 'Avatar URL must start with http://, https:// or /', type: 'error' })
            return
        }
        setSavingAvatar(true)
        const resp = await updateAvatarToServer(trimmed)
        if (resp.code === 0) {
            const nextAvatar = resp.data?.avatar ?? trimmed
            setSavedAvatar(nextAvatar)
            setAvatarInput(nextAvatar)
            const session = await getUserSessionInfo()
            setUserSessionInfo({ ...session, avatar: nextAvatar })
            setAvatarMessage({ text: nextAvatar ? 'Avatar updated!' : 'Avatar removed. Using generated avatar.', type: 'success' })
        } else {
            setAvatarMessage({ text: resp.message || 'Failed to update avatar', type: 'error' })
        }
        setSavingAvatar(false)
    }

    const onSave = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setMessage({ text: '', type: '' })

        const trimmed = nicknameInput.trim().toLowerCase()
        if (trimmed !== '' && !NICKNAME_PATTERN.test(trimmed)) {
            setMessage({ text: 'Nickname may not contain spaces or URL-reserved characters, and is limited to 32 characters', type: 'error' })
            setSaving(false)
            return
        }

        const resp = await updateNicknameToServer(trimmed)
        if (resp.code === 0) {
            const session = await getUserSessionInfo()
            setUserSessionInfo({ ...session, username: trimmed })
            setSavedNickname(trimmed)
            setNicknameInput(trimmed)
            setMessage({ text: 'Nickname updated!', type: 'success' })
        } else {
            setMessage({ text: resp.message || 'Failed to update nickname', type: 'error' })
        }
        setSaving(false)
    }

    if (loading) return <Loading />

    const shareRef = savedNickname || '[your userId]'

    return (
        <Header title="Profile">
            <div className="pk-page-narrow">
                <div className="pk-panel pk-form-panel">
                    <div className="pk-eyebrow mb-3">
                        <span className="pk-eyebrow-dot" aria-hidden="true" />
                        Account
                    </div>
                    <h1 className="text-[30px] leading-tight mb-2">Profile</h1>

                    <div className="mb-6 text-sm text-[var(--pk-ink-2)] space-y-1.5">
                        <div>Email: <span className="font-medium text-[var(--pk-ink-1)]">{email}</span></div>
                        <div>Share RSS: <span className="font-medium text-[var(--pk-ink-1)] break-all">porkast.com/share/listenlater/{shareRef}</span></div>
                        <div className="pt-1">
                            Your nickname is the public identifier used in your share links, e.g. <span className="font-medium text-[var(--pk-ink-1)]">porkast.com/share/listenlater/{savedNickname || '...'}</span>. Chinese/unicode letters are allowed; spaces and URL-reserved characters are not. It must be unique.
                        </div>
                    </div>

                    {message.text && (
                        <div className={`mb-5 p-3 rounded-lg text-sm ${message.type === 'error' ? 'bg-[#cf7a6a]/10 text-[#e4a294]' : 'bg-[#93b07e]/10 text-[#b8d1a5]'}`}>
                            {message.text}
                        </div>
                    )}

                    <div className="pk-profile-avatar-block">
                        <div className="pk-profile-avatar">
                            <UserAvatar
                                imageUrl={savedAvatar}
                                name={savedNickname || nicknameInput || email.split('@')[0] || 'P'}
                                seedKey={userId || savedNickname || email}
                                allowGenerated
                                alt="Profile avatar"
                            />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="pk-eyebrow mb-2">
                                <span className="pk-eyebrow-dot" aria-hidden="true" />
                                Avatar
                            </div>
                            <p className="text-xs text-[var(--pk-ink-3)] mb-3">
                                {savedAvatar
                                    ? 'Shown across your Porkast pages. Leave empty to use your generated avatar background.'
                                    : 'No avatar set — showing your personal generated avatar background.'}
                            </p>
                            {avatarMessage.text && (
                                <div className={`mb-3 p-2.5 rounded-lg text-xs ${avatarMessage.type === 'error' ? 'bg-[#cf7a6a]/10 text-[#e4a294]' : 'bg-[#93b07e]/10 text-[#b8d1a5]'}`}>
                                    {avatarMessage.text}
                                </div>
                            )}
                            <div className="space-y-3">
                                <div>
                                    <label className="label">
                                        <span className="label-text">Avatar image URL</span>
                                    </label>
                                    <input
                                        type="url"
                                        value={avatarInput}
                                        onChange={(e) => setAvatarInput(e.target.value)}
                                        placeholder="https://example.com/avatar.png"
                                        className="input input-bordered w-full"
                                        maxLength={2048}
                                    />
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        className="pk-pill pk-pill--sm"
                                        onClick={() => onSaveAvatar(false)}
                                        disabled={savingAvatar}
                                    >
                                        {savingAvatar ? <span className="loading loading-spinner loading-xs"></span> : 'Save avatar'}
                                    </button>
                                    <button
                                        type="button"
                                        className="pk-pill pk-pill--ghost pk-pill--sm"
                                        onClick={() => onSaveAvatar(true)}
                                        disabled={savingAvatar || savedAvatar === ''}
                                    >
                                        Use generated
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={onSave} className="space-y-4">
                        <div>
                            <label className="label">
                                <span className="label-text">Nickname</span>
                            </label>
                            <input
                                type="text"
                                value={nicknameInput}
                                onChange={(e) => setNicknameInput(e.target.value)}
                                placeholder="e.g. john_tan"
                                className="input input-bordered w-full"
                                maxLength={32}
                            />
                        </div>
                        <button
                            type="submit"
                            className="pk-pill w-full"
                            style={{ height: 44 }}
                            disabled={saving}
                        >
                            {saving ? <span className="loading loading-spinner loading-xs"></span> : 'Save'}
                        </button>
                    </form>

                    <div className="text-xs text-[var(--pk-ink-3)] text-center mt-4">
                        Leave empty and save to clear your nickname (share links fall back to a long user ID)
                    </div>
                </div>

                {membership && (
                    <div className="pk-panel pk-form-panel mt-5">
                        <div className="pk-eyebrow mb-3">
                            <span className="pk-eyebrow-dot" aria-hidden="true" />
                            Membership
                        </div>
                        <div className="flex items-center justify-between gap-4 flex-wrap">
                            <div>
                                <div className="pk-tag" style={{ display: 'inline-block', fontSize: 12, padding: '6px 10px' }}>{formatTier(membership.tier)}</div>
                                <div className="text-sm text-[var(--pk-ink-2)] mt-3">{formatKeywordUsage(membership)}</div>
                                {membership.isActive && membership.expiresDate && (
                                    <div className="text-xs text-[var(--pk-ink-3)] mt-1">
                                        {membership.willRenew ? 'Renews' : 'Expires'}: {new Date(membership.expiresDate).toLocaleDateString()}
                                    </div>
                                )}
                                {membership.provider === 'appstore' && (
                                    <div className="text-xs text-[var(--pk-ink-3)] mt-1">Subscribed via the App Store</div>
                                )}
                            </div>
                            {membership.isActive && membership.tier !== 'free' && membership.provider === 'appstore' ? (
                                <a
                                    href={APPLE_SUBSCRIPTIONS_URL}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="pk-pill pk-pill--sm"
                                >
                                    Manage in App Store
                                </a>
                            ) : (
                                <Link to="/pricing" className="pk-pill pk-pill--sm">
                                    {membership.isActive && membership.tier !== 'free' ? 'Manage' : 'Upgrade'}
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </Header>
    )
}
