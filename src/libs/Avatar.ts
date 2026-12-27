import { API_URL } from "./Constants";
import { getUserSessionInfo } from "./User";

const AVATAR_SIZE = 512;
const AVATAR_QUALITY = 0.85;

export type AvatarUploadResponse = {
    code: number;
    msg?: string;
    data?: { avatar: string };
};

// Center-crop to a square and re-encode as JPEG for a small upload size.
export async function compressAvatar(file: File): Promise<Blob> {
    if (!file.type.startsWith('image/')) {
        throw new Error('Please choose an image file');
    }

    let bitmap: ImageBitmap;
    try {
        bitmap = await createImageBitmap(file);
    } catch {
        throw new Error('Could not read this image');
    }

    try {
        const side = Math.min(bitmap.width, bitmap.height);
        if (!side) {
            throw new Error('Could not read this image');
        }
        const sx = Math.floor((bitmap.width - side) / 2);
        const sy = Math.floor((bitmap.height - side) / 2);
        const outSize = Math.min(AVATAR_SIZE, side);

        const canvas = document.createElement('canvas');
        canvas.width = outSize;
        canvas.height = outSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            throw new Error('Image compression is not supported in this browser');
        }
        ctx.imageSmoothingQuality = 'high';
        // Fill white so transparent PNGs don't turn black in JPEG output.
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, outSize, outSize);
        ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, outSize, outSize);

        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, 'image/jpeg', AVATAR_QUALITY)
        );
        if (!blob) {
            throw new Error('Failed to compress image');
        }
        return blob;
    } finally {
        bitmap.close?.();
    }
}

export async function uploadAvatarBlob(blob: Blob): Promise<AvatarUploadResponse> {
    const session = await getUserSessionInfo();
    if (!session.token) {
        return { code: 1, msg: 'Please sign in first' };
    }

    try {
        const resp = await fetch(`${API_URL}/avatar/me`, {
            method: 'POST',
            headers: {
                'Content-Type': blob.type || 'image/jpeg',
                'Authorization': `Bearer ${session.token}`,
            },
            body: blob,
        });
        const json = await resp.json();
        return {
            code: json.code ?? 1,
            msg: json.msg || json.message,
            data: json.data,
        };
    } catch {
        return { code: 1, msg: 'Network error' };
    }
}

export async function uploadAvatar(file: File): Promise<AvatarUploadResponse> {
    try {
        const blob = await compressAvatar(file);
        return await uploadAvatarBlob(blob);
    } catch (err) {
        return { code: 1, msg: err instanceof Error ? err.message : 'Failed to compress image' };
    }
}
