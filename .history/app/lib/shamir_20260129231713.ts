import { split, combine } from 'shamir-secret-sharing';

// --- 1. PACKAGING HELPERS (The "Sandwich" Logic) ---

/**
 * Combines the filename/type metadata with the raw file data.
 */
const packFile = async (file: File): Promise<Uint8Array> => {
    const fileBuffer = new Uint8Array(await file.arrayBuffer());

    // Create metadata
    const metadata = JSON.stringify({
        name: file.name,
        type: file.type
    });

    // Convert metadata string to bytes
    const encoder = new TextEncoder();
    const metaBuffer = encoder.encode(metadata);

    // We need a header to tell us how long the metadata is.
    // We'll use a 4-byte header (32-bit integer) to store the length.
    const lengthBuffer = new Uint8Array(4);
    new DataView(lengthBuffer.buffer).setUint32(0, metaBuffer.length); // Big Endian

    // COMBINE: [Length (4)] + [Metadata] + [File Data]
    const combined = new Uint8Array(lengthBuffer.length + metaBuffer.length + fileBuffer.length);
    combined.set(lengthBuffer, 0);
    combined.set(metaBuffer, lengthBuffer.length);
    combined.set(fileBuffer, lengthBuffer.length + metaBuffer.length);

    return combined;
};

/**
 * Extracts metadata and raw data from the combined buffer.
 */
const unpackFile = (combined: Uint8Array): { name: string, type: string, data: Uint8Array } => {
    // 1. Read the length of the metadata (First 4 bytes)
    const view = new DataView(combined.buffer, combined.byteOffset, combined.byteLength);
    const metaLength = view.getUint32(0); // Read 32-bit int

    // 2. Extract Metadata
    const metaStart = 4;
    const metaEnd = 4 + metaLength;
    const metaBuffer = combined.slice(metaStart, metaEnd);

    const decoder = new TextDecoder();
    const metaString = decoder.decode(metaBuffer);
    const metadata = JSON.parse(metaString);

    // 3. Extract File Data
    const fileData = combined.slice(metaEnd);

    return {
        name: metadata.name,
        type: metadata.type,
        data: fileData
    };
};

// --- 2. EXPORTED FUNCTIONS (Updated) ---

export const splitBinaryFile = async (
    file: File, // Changed from Uint8Array to File to capture name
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
    // FIX: Cast to 'any' to avoid the TypeScript 'SharedArrayBuffer' error
    const blob = new Blob([data as any], { type: type });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name; // Auto-detected name!
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return name; // Return name so UI can show it
};

// Helper for download shares (unchanged)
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

// Helper for reading files (unchanged)
export const fileToBuffer = async (file: File): Promise<Uint8Array> => {
    return new Uint8Array(await file.arrayBuffer());
};