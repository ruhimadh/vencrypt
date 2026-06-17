// lib/shamir.ts
import { split, combine } from 'shamir-secret-sharing';


/**
 * 2. UNPACK: Extracts the filename and data from the buffer.
 */


// --- 2. EXPORTED FUNCTIONS ---

export const splitBinaryFile = async (
    file: File,
    shares: number,
    threshold: number
): Promise<Uint8Array[]> => {
    // Pack the file first!
    // const packedData = await packFile(file);
    // BUG FIX 1: Convert file to Uint8Array first
    const fileBuffer = new Uint8Array(await file.arrayBuffer());
    // Split the PACKED data
    return await split(fileBuffer, shares, threshold); //add here this "packed data" in the brackets
};

export const recoverAndDownloadFile = async (shares: Uint8Array[]) => {
    // 1. Recover the RAW data (No metadata anymore)
    const recoveredData = await combine(shares);

    // BUG FIX 3: Removed "unpackFile". We use raw data directly.
    // Since we don't know the type, we use generic 'octet-stream'
    const blob = new Blob([recoveredData as BlobPart], { type: 'application/octet-stream' });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;

    // BUG FIX 4: We don't know the original name, so we must make one up.
    // The user will have to rename this file manually (e.g., to .pdf)
    a.download = "recovered_secret_file.bin";

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return "recovered_secret_file.bin";
};

// Helper for download shares
export const downloadShare = (data: Uint8Array, filename: string) => {
    const blob = new Blob([data as any], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

// Helper for reading files
export const fileToBuffer = async (file: File): Promise<Uint8Array> => {
    return new Uint8Array(await file.arrayBuffer());
};