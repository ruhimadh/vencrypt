"use client";

import { useSecureStorageContext } from "../lib/SecureStorageContext";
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
