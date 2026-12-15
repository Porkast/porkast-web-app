import { useState } from 'react'
import { syncToServer } from '../libs/User'
import type { ServerUserInfo } from '../libs/User'
import Header from '../component/Header'
import { setUserSessionInfo } from '../libs/User'
import { API_URL } from '../libs/Constants'

export default function SignInPage() {
    const [email, setEmail] = useState('')
    const [code, setCode] = useState('')
    const [step, setStep] = useState<'email' | 'code'>('email')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState({ text: '', type: '' })

    const handleSendCode = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setMessage({ text: '', type: '' })

        try {
            const res = await fetch(`${API_URL}/auth/email-otp/request`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            })
            const data = await res.json()

            if (data.code === 0) {
                setStep('code')
                setMessage({ text: 'Verification code sent to your email', type: 'success' })
            } else {
                setMessage({ text: data.message || 'Failed to send code', type: 'error' })
            }
        } catch {
            setMessage({ text: 'An error occurred. Please try again.', type: 'error' })
        } finally {
            setLoading(false)
        }
    }

    const handleVerifyCode = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setMessage({ text: '', type: '' })

        try {
            const res = await fetch(`${API_URL}/auth/email-otp/verify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code })
            })
            const data = await res.json()

            if (data.code === 0) {
                const userData = data.data
                const sessionInfo = {
                    userId: userData.user.userId,
                    email: userData.user.email,
                    token: userData.session.token,
                    username: userData.user.nickname || userData.user.nickname,
                    avatar: userData.user.avatar,
                }
                setUserSessionInfo(sessionInfo)

                const serverUserInfo: ServerUserInfo = {
                    id: userData.user.userId,
                    email: userData.user.email,
                    nickname: userData.user.nickname,
                    avatar: userData.user.avatar,
                    token: userData.session.token
                }
                syncToServer(serverUserInfo)
                window.location.href = '/'
            } else {
                setMessage({ text: data.message || 'Invalid code', type: 'error' })
            }
        } catch {
            setMessage({ text: 'An error occurred. Please try again.', type: 'error' })
        } finally {
            setLoading(false)
        }
    }

    return (
        <Header hideSearchBtn={true}>
            <div className="pk-page-narrow">
                <div className="pk-panel pk-form-panel">
                    <div className="pk-eyebrow mb-3">
                        <span className="pk-eyebrow-dot" aria-hidden="true" />
                        Porkast account
                    </div>
                    <h2 className="text-[30px] leading-tight mb-2">
                        {step === 'email' ? 'Sign in or register' : 'Check your inbox'}
                    </h2>
                    <p className="text-sm text-[var(--pk-ink-2)] mb-7">
                        {step === 'email'
                            ? 'Use your email to receive a one-time verification code.'
                            : `We sent a 6-digit code to ${email}.`}
                    </p>

                    {message.text && (
                        <div className={`mb-5 p-3 rounded-lg text-sm ${message.type === 'error' ? 'bg-[#cf7a6a]/10 text-[#e4a294]' : 'bg-[#93b07e]/10 text-[#b8d1a5]'}`}>
                            {message.text}
                        </div>
                    )}

                    {step === 'email' ? (
                        <form onSubmit={handleSendCode} className="space-y-4">
                            <div>
                                <label className="label">
                                    <span className="label-text">Email</span>
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="your@email.com"
                                    className="input input-bordered w-full"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                className="pk-pill w-full"
                                style={{ height: 44 }}
                                disabled={loading || !email}
                            >
                                {loading ? <span className="loading loading-spinner loading-xs"></span> : 'Send Code'}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleVerifyCode} className="space-y-4">
                            <div>
                                <label className="label">
                                    <span className="label-text">6-digit Code</span>
                                </label>
                                <input
                                    type="text"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                    placeholder="000000"
                                    className="input input-bordered w-full"
                                    maxLength={6}
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                className="pk-pill w-full"
                                style={{ height: 44 }}
                                disabled={loading || code.length !== 6}
                            >
                                {loading ? <span className="loading loading-spinner loading-xs"></span> : 'Verify Code'}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setStep('email')
                                    setCode('')
                                    setMessage({ text: '', type: '' })
                                }}
                                className="pk-pill pk-pill--ghost w-full"
                                style={{ height: 44 }}
                                disabled={loading}
                            >
                                Back to Email
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </Header>
    )
}
