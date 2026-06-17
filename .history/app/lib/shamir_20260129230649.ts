// lib/file-shamir.ts
import { split, combine } from 'shamir-secret-sharing';

export const fileToBuffer = async (file: File): Promise<Uint8Array> => {
    return new Uint8Array(await file.arrayBuffer());
};

export const downloadShare = (data: Uint8Array, filename: string) => {
    // FIX 2: TypeScript Strictness Hack
    // We cast 'data' to 'any' or 'BlobPart' to bypass the "SharedArrayBuffer" mismatch error.
    const blob = new Blob([data as unknown as BlobPart], { type: 'application/octet-stream' });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

export const splitBinaryFile = async (
    fileData: Uint8Array,
    shares: number,
    threshold: number
): Promise<Uint8Array[]> => {
    // FIX 1: Corrected API Syntax
    // pass 'shares' and 'threshold' as separate arguments, not an object.
    return await split(fileData, shares, threshold);
};

export const recoverBinaryFile = async (shares: Uint8Array[]): Promise<Uint8Array> => {
    return await combine(shares);
};