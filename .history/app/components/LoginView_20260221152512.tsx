import React from "react";

type LoginViewProps = {
    isSignUp: boolean;
    setIsSignUp: (val: boolean) => void;
    email: string;
    setEmail: (val: string) => void;
    password: string;
    setPassword: (val: string) => void;
    handleAuth: () => void;
    status: string;
    setStatus: (val: string) => void;
};

export function LoginView({
    isSignUp,
    setIsSignUp,
    email,
    setEmail,
    password,
    setPassword,
    handleAuth,
    status,
    setStatus
}: LoginViewProps) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-white p-4">
            <div className="bg-white p-8 rounded shadow-md w-full max-w-sm space-y-4 border border-black">
                <h1 className="text-2xl font-bold mb-4 text-center text-black">
                    {isSignUp ? "Create Account" : "SecureBox Login"}
                </h1>

                <input
                    className="w-full border p-2 rounded text-black"
                    placeholder="Email"
                    value={email} onChange={e => setEmail(e.target.value)}
                />
                <input
                    className="w-full border p-2 rounded text-black"
                    type="password" placeholder="Password"
                    value={password} onChange={e => setPassword(e.target.value)}
                />

                <button
                    onClick={handleAuth}
                    className="w-full bg-black text-white py-2 rounded hover:bg-black font-bold"
                >
                    {isSignUp ? "Sign Up" : "Login"}
                </button>

                <p className="text-sm text-center text-gray-600 mt-4">
                    {isSignUp ? "Already have an account? " : "New to SecureBox? "}
                    <button
                        onClick={() => { setIsSignUp(!isSignUp); setStatus(""); }}
                        className="text-black underline font-semibold"
                    >
                        {isSignUp ? "Login here" : "Create account"}
                    </button>
                </p>

                <p className="text-sm text-center text-red-500 min-h-5">{status}</p>
            </div>
        </div>
    );
}
