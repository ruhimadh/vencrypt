// lib/file-shamir.ts
import { split, combine } from 'shamir-secret-sharing';

// Helper: Convert Browser "File" object to Uint8Array (Binary Buffer)
export const fileToBuffer = async (file: File): Promise<Uint8Array> => {
  return new Uint8Array(await file.arrayBuffer());
};

// Helper: Trigger a download in the browser
export const downloadShare = (data: Uint8Array, filename: string) => {
  const blob = new Blob([data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a); // Required for Firefox
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/**
 * Split a binary file into SSS shares.
 * @param fileData - The raw binary data of the file
 * @param shares - Total shares to create (n)
 * @param threshold - Minimum shares needed to recover (t)
 */
export const splitBinaryFile = async (
  fileData: Uint8Array, 
  shares: number, 
  threshold: number
): Promise<Uint8Array[]> => {
  // Returns an array of Uint8Arrays (each is a share)
  return await split(fileData, { shares, threshold });
};

/**
 * Recover the original binary file from shares.
 */
export const recoverBinaryFile = async (shares: Uint8Array[]): Promise<Uint8Array> => {
  return await combine(shares);
};