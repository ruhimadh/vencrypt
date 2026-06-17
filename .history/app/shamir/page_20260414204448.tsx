'use client';

import type { Metadata } from 'next';
import { useState } from 'react';

export const metadata: Metadata = {
    title: "Shamir Secret Sharing - Split & Recover Keys | Vencrypt",
    description: "Secure key recovery with Shamir secret sharing. Split your encryption keys into shares and recover them safely.",
    keywords: "Shamir secret sharing, secret sharing scheme, key recovery, cryptographic key sharing, key split, secure key management",
    openGraph: {
        title: "Shamir Secret Sharing Tool",
        description: "Secure cryptographic key sharing and recovery",
    },
};
import { fileToBuffer, splitBinaryFile, recoverAndDownloadFile, downloadShare } from './shamir';

export default function FileSplitter() {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    // --- SPLIT FUNCTION ---
    const handleSplit = async () => {
        if (!selectedFile) return;

        // Safety check for Client-side SSS (Browser will freeze on large files)
        if (selectedFile.size > 50 * 1024 * 1024) {
            if (!confirm("File is > 5MB. Browser may freeze temporarily. Continue?")) return;
        }

        setIsProcessing(true);
        try {
            // Split into 3 shares, threshold 2
            const shares = await splitBinaryFile(selectedFile, 3, 2);

            shares.forEach((share, index) => {
                downloadShare(share, `share_${index + 1}_of_3.bin`);
            });
            alert("✅ Downloaded 3 shares.");
        } catch (err) {
            console.error("Split failed:", err);
            alert("Error during split.");
        }
        setIsProcessing(false);
    };

    // --- RECOVER FUNCTION ---
    const handleRecover = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;
        const files = Array.from(e.target.files);

        if (files.length < 2) {
            alert("You need at least 2 shares to recover.");
            return;
        }

        setIsProcessing(true);
        try {
            const shareBuffers = await Promise.all(files.map(f => fileToBuffer(f)));

            // This function auto-downloads with the correct name/type
            const fileName = await recoverAndDownloadFile(shareBuffers);

            alert(`✅ Success! Recovered: ${fileName}`);
        } catch (err) {
            console.error("Recovery failed:", err);
            alert("Recovery Failed. Are these the correct shares?");
        }
        setIsProcessing(false);
    };

    return (
        <div className="p-8 max-w-2xl mx-auto space-y-8 font-sans">
            <h1 className="text-3xl font-bold text-gray-800">2. Shamir Splitting</h1>

            {/* SPLIT SECTION */}
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                <h2 className="text-xl font-semibold mb-4 text-purple-600">Split File</h2>
                <p className="text-sm text-gray-500 mb-4">Upload your .enc file here.</p>
                <input
                    type="file"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:bg-purple-50 file:text-purple-700"
                />
                <button
                    onClick={handleSplit}
                    disabled={!selectedFile || isProcessing}
                    className="mt-4 w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
                >
                    {isProcessing ? 'Processing...' : 'Download 3 Shares'}
                </button>
            </div>

            {/* RECOVER SECTION */}
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                <h2 className="text-xl font-semibold mb-4 text-green-600">Recover File</h2>
                <p className="text-sm text-gray-500 mb-4">Select any 2 .bin share files.</p>
                <input
                    type="file"
                    multiple
                    onChange={handleRecover}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:bg-green-50 file:text-green-700"
                />
                {isProcessing && <p className="text-sm text-green-600 mt-2">Reconstructing...</p>}
            </div>
        </div>
    );
}