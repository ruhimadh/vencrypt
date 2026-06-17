"use client";

import type { Metadata } from "next";
import { useSecureStorageContext } from "../lib/SecureStorageContext";

export const metadata: Metadata = {
    title: "Secure File Management Dashboard | Vencrypt",
    description: "Manage your encrypted files in one secure vault. Upload, organize, preview, and delete encrypted data safely.",
    keywords: "file management, encrypted file vault, secure storage management, file vault, data management, secure dashboard",
    openGraph: {
        title: "Your Encrypted File Vault",
        description: "Secure file management and organization",
    },
};
import { DashboardView } from "../components/DashboardView";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
    const {
        email,
        files,
        status,
        handleUpload,
        handlePreview,
        handleDelete,
        previewUrl,
        previewFile,
        closePreview,
        masterKey,
        isRestoring,
        handleLogout,
        storageUsed
    } = useSecureStorageContext();
    const router = useRouter();
    const [isCollapsed, setIsCollapsed] = useState(false)

    useEffect(() => {
        // Only redirect if we've finished checking sessionStorage and still have no key
        if (!isRestoring && !masterKey) {
            router.push("/login");
        }
    }, [masterKey, isRestoring, router]);

    // Show nothing while session is being restored (avoids login flash)
    if (isRestoring || !masterKey) {
        return null;
    }

    return (
        <DashboardView
            email={email}
            status={status}
            files={files}
            handleUpload={handleUpload}
            handlePreview={handlePreview}
            handleDelete={handleDelete}
            previewUrl={previewUrl}
            previewFile={previewFile}
            closePreview={closePreview}
            handleLogout={handleLogout}
            storageUsed={storageUsed}
        />
    );
}
