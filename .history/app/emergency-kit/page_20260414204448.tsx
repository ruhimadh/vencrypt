"use client";

import type { Metadata } from "next";
import { useSecureStorageContext } from "../lib/SecureStorageContext";

export const metadata: Metadata = {
    title: "Emergency Password Recovery Kit | Vencrypt",
    description: "Backup your master password securely. Create an emergency recovery kit to regain access to your encrypted vault.",
    keywords: "password backup, disaster recovery, password recovery, emergency access, account recovery, secure backup",
    openGraph: {
        title: "Emergency Password Recovery",
        description: "Secure backup and recovery for your master password",
    },
};
import { EmergencyKitView } from "../components/EmergencyKitView";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function EmergencyKitPage() {
    const {
        password,
        setPassword,
        savedKit,
        setSavedKit,
        masterKey
    } = useSecureStorageContext();
    const router = useRouter();

    useEffect(() => {
        if (!masterKey) {
            router.push("/login");
        }
    }, [masterKey, router]);

    if (!masterKey) {
        return null;
    }

    return (
        <EmergencyKitView
            password={password}
            setPassword={setPassword}
            savedKit={savedKit}
            setSavedKit={setSavedKit}
        />
    );
}
