import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../component/Header'
import { UserAvatar } from '../component/AvatarArtwork'
import { getUserSessionInfo, getUserInfoFromServer, updateAvatarToServer, updateNicknameToServer, setUserSessionInfo } from '../libs/User'
import { compressAvatar, uploadAvatarBlob } from '../libs/Avatar'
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
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState({ text: '', type: '' })
    const [membership, setMembership] = useState<MembershipStatusResult | null>(null)
    const [avatar, setAvatar] = useState('')
    const [avatarPreview, setAvatarPreview] = useState('')
    const [pendingAvatarBlob, setPendingAvatarBlob] = useState<Blob | null>(null)
    const [avatarBusy, setAvatarBusy] = useState(false)
    const [avatarMessage, setAvatarMessage] = useState({ text: '', type: '' })
    const avatarInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        const load = async () => {
            const session = await getUserSessionInfo()
            setEmail(session.email)
            setUserId(session.userId)
            setAvatar(session.avatar || '')
            if (session.userId) {
                const resp = await getUserInfoFromServer(session.userId)
                if (resp.code === 0 && resp.data) {
                    const nick = resp.data.nickname || ''
                    setSavedNickname(nick)
                    setNicknameInput(nick)
                    const serverAvatar = resp.data.avatar || ''
                    setAvatar(serverAvatar)
                    if (serverAvatar !== (session.avatar || '')) {
                        setUserSessionInfo({ ...session, avatar: serverAvatar })
                    }
                }
                const membershipStatus = await getUserMembershipStatus(session.userId)
                setMembership(membershipStatus)
            }
            setLoading(false)
        }
        load()
    }, [])

    const onPickAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        e.target.value = ''
        if (!file) return
        setAvatarMessage({ text: '', type: '' })
        if (!file.type.startsWith('image/')) {
            setAvatarMessage({ text: 'Please choose an image file', type: 'error' })
            return
        }
        if (file.size > 10 * 1024 * 1024) {
            setAvatarMessage({ text: 'Image is too large (max 10MB)', type: 'error' })
            return
        }
        setAvatarBusy(true)
        try {
            const blob = await compressAvatar(file)
            if (avatarPreview) URL.revokeObjectURL(avatarPreview)
            setPendingAvatarBlob(blob)
            setAvatarPreview(URL.createObjectURL(blob))
        } catch (err) {
            setAvatarMessage({ text: err instanceof Error ? err.message : 'Failed to read image', type: 'error' })
        }
        setAvatarBusy(false)
    }

    const onUploadAvatar = async () => {
        if (!pendingAvatarBlob) return
        setAvatarBusy(true)
        setAvatarMessage({ text: '', type: '' })
        const resp = await uploadAvatarBlob(pendingAvatarBlob)
        if (resp.code === 0 && resp.data?.avatar) {
            const url = resp.data.avatar
            setAvatar(url)
            if (avatarPreview) URL.revokeObjectURL(avatarPreview)
            setAvatarPreview('')
            setPendingAvatarBlob(null)
            const session = await getUserSessionInfo()
            setUserSessionInfo({ ...session, avatar: url })
            setAvatarMessage({ text: 'Avatar updated!', type: 'success' })
        } else {
            setAvatarMessage({ text: resp.msg || 'Failed to update avatar', type: 'error' })
        }
        setAvatarBusy(false)
    }

    const onClearAvatar = async () => {
        setAvatarBusy(true)
        setAvatarMessage({ text: '', type: '' })
        const resp = await updateAvatarToServer('')
        if (resp.code === 0) {
            if (avatarPreview) URL.revokeObjectURL(avatarPreview)
            setAvatarPreview('')
            setPendingAvatarBlob(null)
            setAvatar('')
            const session = await getUserSessionInfo()
            setUserSessionInfo({ ...session, avatar: '' })
            setAvatarMessage({ text: 'Avatar removed. Using generated avatar.', type: 'success' })
        } else {
            setAvatarMessage({ text: resp.message || 'Failed to remove avatar', type: 'error' })
        }
        setAvatarBusy(false)
    }

    const onSave = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setMessage({ text: '', type: '' })

        const trimmed = nicknameInput.trim()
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

                <div className="pk-panel pk-form-panel mt-5">
                    <div className="pk-eyebrow mb-3">
                        <span className="pk-eyebrow-dot" aria-hidden="true" />
                        Avatar
                    </div>
                    <div className="flex items-center gap-4 flex-wrap">
                        <div className="pk-acct-av" style={{ width: 72, height: 72, flex: '0 0 72px', fontSize: 26 }}>
                            <UserAvatar
                                imageUrl={avatarPreview || avatar}
                                name={savedNickname || nicknameInput || email.split('@')[0] || 'P'}
                                seedKey={userId || savedNickname || email}
                                allowGenerated
                                alt="Profile avatar"
                            />
                        </div>
                        <div className="flex-1 min-w-[220px]">
                            <div className="text-sm text-[var(--pk-ink-2)]">
                                JPG / PNG / WebP. The image is center-cropped to a square and compressed before uploading.
                                {!avatar && !avatarPreview ? ' No avatar set — showing your generated avatar background.' : ''}
                            </div>
                            {avatarMessage.text && (
                                <div className={`mt-3 p-2.5 rounded-lg text-sm ${avatarMessage.type === 'error' ? 'bg-[#cf7a6a]/10 text-[#e4a294]' : 'bg-[#93b07e]/10 text-[#b8d1a5]'}`}>
                                    {avatarMessage.text}
                                </div>
                            )}
                            <div className="flex flex-wrap gap-3 mt-3">
                                <input
                                    ref={avatarInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="hidden"
                                    onChange={onPickAvatarFile}
                                />
                                <button
                                    type="button"
                                    className="pk-pill pk-pill--ghost pk-pill--sm"
                                    onClick={() => avatarInputRef.current?.click()}
                                    disabled={avatarBusy}
                                >
                                    Choose image
                                </button>
                                {pendingAvatarBlob && (
                                    <button
                                        type="button"
                                        className="pk-pill pk-pill--sm"
                                        onClick={onUploadAvatar}
                                        disabled={avatarBusy}
                                    >
                                        {avatarBusy ? <span className="loading loading-spinner loading-xs"></span> : 'Save avatar'}
                                    </button>
                                )}
                                {avatar && !pendingAvatarBlob && (
                                    <button
                                        type="button"
                                        className="pk-pill pk-pill--ghost pk-pill--sm"
                                        onClick={onClearAvatar}
                                        disabled={avatarBusy}
                                    >
                                        Use generated
                                    </button>
                                )}
                            </div>
                        </div>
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
