import { API_URL } from "./Constants";
import type { UserInfo } from "../types/user_info";

export type ServerUserInfo = {
    id: string;
    username?: string;
    nickname?: string;
    token?: string;
    password?: string;
    email: string;
    phone?: string;
    regDate?: Date;
    updateDate?: Date;
    avatar?: string;
}

export const getTempNickname = (serverUserInfo: ServerUserInfo): string => {
    let nickname: string = ""
    if (!serverUserInfo.nickname) {
        if (serverUserInfo.email) {
            nickname = serverUserInfo.email.split('@')[0]
        } else if (serverUserInfo.phone) {
            nickname = serverUserInfo.phone
        }
    } else {
        nickname = serverUserInfo.nickname
    }
    return nickname
}

export const getNickname = (email: string, nickname: string): string => {
    if (!nickname) {
        nickname = email.split('@')[0]
    }
    return nickname
}

export const syncToServer = async (userInfo: ServerUserInfo) => {
    const resp = await fetch(`${API_URL}/user/sync`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': userInfo.token || ''
        },
        body: JSON.stringify({
            userId: userInfo.id,
            email: userInfo.email,
            phone: userInfo.phone,
            nickname: userInfo.nickname,
            password: userInfo.password,
            avatar: userInfo.avatar
        })
    }).then(resp => resp.json()).catch(err => {
        console.log(err);
    });
    return resp
}

export const getUserInfoFromServer = async (userRef: string): Promise<{ code: number, message: string, data: ServerUserInfo }> => {
    try {
        const resp = await fetch(`${API_URL}/user/info/${encodeURIComponent(userRef)}`)
        const respJson = await resp.json()
        return {
            code: respJson.code ?? 1,
            message: respJson.message ?? '',
            data: respJson.data
        }
    } catch (err) {
        console.log(err)
        return {
            code: 1,
            message: 'Network error',
            data: undefined as any
        }
    }
}

export const updateAvatarToServer = async (avatar: string): Promise<{ code: number, message: string, data?: { avatar: string } }> => {
    try {
        const session = await getUserSessionInfo()
        const userId = session.userId
        if (!userId) {
            return { code: 1, message: 'Unauthorized' }
        }
        const trimmed = avatar.trim()

        if (session.token) {
            const resp = await fetch(`${API_URL}/user/me/avatar`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.token}`
                },
                body: JSON.stringify({ avatar: trimmed })
            })
            if (resp.ok) {
                const respJson = await resp.json()
                if (respJson && typeof respJson.code === 'number') {
                    return {
                        code: respJson.code,
                        message: respJson.msg ?? respJson.message ?? '',
                        data: respJson.data
                    }
                }
            } else if (resp.status !== 404) {
                return { code: 1, message: `Failed to update avatar (${resp.status})` }
            }
        }

        // Fallback for service deployments that only support /user/sync
        if (!trimmed) {
            return { code: 1, message: 'Clearing avatar is not supported by this server' }
        }
        const syncResp = await syncToServer({
            id: userId,
            email: session.email,
            nickname: session.username,
            avatar: trimmed,
            token: session.token
        })
        if (syncResp && syncResp.code === 0) {
            return { code: 0, message: 'Success', data: { avatar: trimmed } }
        }
        return { code: 1, message: syncResp?.msg || 'Failed to update avatar' }
    } catch (err) {
        console.log(err)
        return { code: 1, message: 'Network error' }
    }
}

/**
 * Refresh the cached session (nickname/avatar) from `/auth/session` so avatar
 * changes made elsewhere (iOS app, Telegram bot, another browser) show up here.
 */
export const refreshSessionUserFromServer = async (): Promise<UserInfo | null> => {
    try {
        const session = await getUserSessionInfo()
        if (!session.userId || !session.token) return session.userId ? session : null
        const resp = await fetch(`${API_URL}/auth/session`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${session.token}`
            }
        })
        if (!resp.ok) return session
        const respJson = await resp.json()
        const serverUser = respJson?.data?.user
        if (respJson?.code !== 0 || !serverUser) return session
        const merged: UserInfo = {
            ...session,
            userId: serverUser.userId || session.userId,
            email: serverUser.email || session.email,
            username: serverUser.nickname || session.username,
            avatar: serverUser.avatar || ''
        }
        setUserSessionInfo(merged)
        return merged
    } catch (err) {
        console.log(err)
        return getUserSessionInfo()
    }
}

export const updateNicknameToServer = async (nickname: string): Promise<{ code: number, message: string, data?: { nickname: string | null } }> => {
    try {
        const session = await getUserSessionInfo()
        if (!session.token) {
            return { code: 1, message: 'Unauthorized' }
        }
        const resp = await fetch(`${API_URL}/user/me/nickname`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.token}`
            },
            body: JSON.stringify({ nickname })
        })
        const respJson = await resp.json()
        return {
            code: respJson.code ?? 1,
            message: respJson.msg ?? respJson.message ?? '',
            data: respJson.data
        }
    } catch (err) {
        console.log(err)
        return { code: 1, message: 'Network error' }
    }
}

// ─── Session management (localStorage) ───

export const isUserLoggedIn = async (): Promise<boolean> => {
    if (typeof window === 'undefined') return false;
    const cacheUserData = localStorage.getItem('user_session')
    if (cacheUserData) {
        const userInfo = JSON.parse(cacheUserData) as UserInfo
        return !!userInfo.userId
    }
    return false
}

export const userSignout = async (): Promise<void> => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('user_session')
        window.location.href = '/signin'
    }
}

export const getUserSessionInfo = async (): Promise<UserInfo> => {
    if (typeof window !== 'undefined') {
        const cacheUserData = localStorage.getItem('user_session')
        if (cacheUserData) {
            return JSON.parse(cacheUserData) as UserInfo
        }
    }
    return { userId: '', email: '', token: '' }
}

export const USER_SESSION_EVENT = 'porkast:session-updated';

export const setUserSessionInfo = (userInfo: UserInfo): void => {
    if (typeof window === 'undefined') return
    localStorage.setItem('user_session', JSON.stringify(userInfo))
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event(USER_SESSION_EVENT))
    }
}
