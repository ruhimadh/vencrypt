"use client";

import { useSecureStorageContext } from "../lib/SecureStorageContext";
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
