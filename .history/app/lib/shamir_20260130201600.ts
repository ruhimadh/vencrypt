// lib/shamir.ts
import { split, combine } from 'shamir-secret-sharing';

// --- 1. PACKAGING HELPERS (The "Sandwich" Logic) ---

/**
 * Combines the filename/type metadata with the raw file data.
 */
// lib/utils.ts

/**
 * 1. PACK: Combines filename + mimeType + raw data into one buffer.
 * Structure: [Length (4 bytes)] [Metadata JSON] [File Data]
 */
export const packFile = async (file: File): Promise<Uint8Array> => {
    const fileBuffer = new Uint8Array(await file.arrayBuffer());

    // Create metadata
    const metadata = JSON.stringify({
        name: file.name, // e.g., "invoice.pdf"
        type: file.type  // e.g., "application/pdf"
    });

    const encoder = new TextEncoder();
    const metaBuffer = encoder.encode(metadata);

    // Header: 4 bytes to store the length of the metadata
    const lengthBuffer = new Uint8Array(4);
    new DataView(lengthBuffer.buffer).setUint32(0, metaBuffer.length); // Big Endian

    // Combine them all
    const combined = new Uint8Array(lengthBuffer.length + metaBuffer.length + fileBuffer.length);
    combined.set(lengthBuffer, 0);
    combined.set(metaBuffer, lengthBuffer.length);
    combined.set(fileBuffer, lengthBuffer.length + metaBuffer.length);

    return combined;
};

/**
 * 2. UNPACK: Extracts the filename and data from the buffer.
 */
export const unpackFile = (combined: Uint8Array): { name: string, type: string, data: Uint8Array } => {
    const view = new DataView(combined.buffer, combined.byteOffset, combined.byteLength);
    const metaLength = view.getUint32(0); // Read header length

    const metaStart = 4;
    const metaEnd = 4 + metaLength;

    // Extract Metadata
    const metaBuffer = combined.slice(metaStart, metaEnd);
    const decoder = new TextDecoder();
    const metadata = JSON.parse(decoder.decode(metaBuffer));

    // Extract File Data (Deep copy to avoid View issues)
    const rawSlice = combined.slice(metaEnd);
    const fileData = new Uint8Array(rawSlice);

    return {
        name: metadata.name,
        type: metadata.type,
        data: fileData
    };
};

// --- 2. EXPORTED FUNCTIONS ---

export const splitBinaryFile = async (
    file: File,
    shares: number,
    threshold: number
): Promise<Uint8Array[]> => {
    // Pack the file first!
    const packedData = await packFile(file);

    // Split the PACKED data
    return await split(packedData, shares, threshold);
};

export const recoverAndDownloadFile = async (shares: Uint8Array[]) => {
    // 1. Recover the "Packed" data
    const recoveredPacked = await combine(shares);

    // 2. Unpack it (separate name from data)
    const { name, type, data } = unpackFile(recoveredPacked);

    // 3. Download with correct name and type
    // Cast to 'any' to bypass TypeScript 'SharedArrayBuffer' strictness
    const blob = new Blob([data as any], { type: type });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name; // Uses the original filename!
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return name;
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