"use client";

import { useSecureStorageContext } from "../lib/SecureStorageContext";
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
