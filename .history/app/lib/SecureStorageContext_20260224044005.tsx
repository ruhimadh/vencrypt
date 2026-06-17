"use client";

import React, { createContext, useContext } from "react";
import { useSecureStorage } from "./useSecureStorage";

const SecureStorageContext = createContext<ReturnType<typeof useSecureStorage> | null>(null);

export function SecureStorageProvider({ children }: { children: React.ReactNode }) {
    const storage = useSecureStorage();
    return (
        <SecureStorageContext.Provider value={storage}>
            {children}
        </SecureStorageContext.Provider>
    );
}

export function useSecureStorageContext() {
    const context = useContext(SecureStorageContext);
    if (!context) {
        throw new Error("useSecureStorageContext must be used within a SecureStorageProvider");
    }
    return context;
}
