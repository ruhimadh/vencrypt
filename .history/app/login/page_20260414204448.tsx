"use client";

import type { Metadata } from "next";
import { useSecureStorageContext } from "../lib/SecureStorageContext";

export const metadata: Metadata = {
    title: "Login or Sign Up - Vencrypt Secure Vault",
    description: "Secure login to your encrypted vault. Create a new account or access your existing vault with end-to-end encryption.",
    keywords: "secure login, encrypted login, account login, encrypted vault access, secure signup, zero-knowledge storage",
    openGraph: {
        title: "Vencrypt - Secure Login",
        description: "Access your encrypted vault securely",
    },
};
import { LoginView } from "../components/LoginView";

export default function LoginPage() {
    const {
        isSignUp,
        setIsSignUp,
        email,
        setEmail,
        password,
        setPassword,
        handleAuth,
        status,
        setStatus
    } = useSecureStorageContext();

    return (
        <LoginView
            isSignUp={isSignUp}
            setIsSignUp={setIsSignUp}
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            handleAuth={handleAuth}
            status={status}
            setStatus={setStatus}
        />
    );
}
