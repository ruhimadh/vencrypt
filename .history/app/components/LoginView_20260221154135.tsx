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
        <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
            <div className="w-full max-w-sm md:max-w-3xl">
                <div className="flex flex-col gap-6">
                    <div className="rounded-xl border bg-card text-card-foreground shadow overflow-hidden">
                        <div className="grid p-0 md:grid-cols-2">
                            <div className="p-6 md:p-8">
                                <div className="flex flex-col gap-6">
                                    <div className="flex flex-col items-center text-center">
                                        <h1 className="text-2xl font-bold">
                                            {isSignUp ? "Create Account" : "Welcome back"}
                                        </h1>
                                        <p className="text-balance text-muted-foreground">
                                            {isSignUp ? "Sign up for your SecureBox account" : "Login to your SecureBox account"}
                                        </p>
                                    </div>
                                    <div className="grid gap-2">
                                        <label htmlFor="email" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                            Email
                                        </label>
                                        <input
                                            id="email"
                                            type="email"
                                            placeholder="m@example.com"
                                            required
                                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                                            value={email}
                                            onChange={e => setEmail(e.target.value)}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <div className="flex items-center">
                                            <label htmlFor="password" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                                Password
                                            </label>
                                            {!isSignUp && (
                                                <a href="#" className="ml-auto text-sm underline-offset-2 hover:underline">
                                                    Forgot your password?
                                                </a>
                                            )}
                                        </div>
                                        <input
                                            id="password"
                                            type="password"
                                            required
                                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                                            value={password}
                                            onChange={e => setPassword(e.target.value)}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleAuth}
                                        className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 w-full"
                                    >
                                        {isSignUp ? "Sign Up" : "Login"}
                                    </button>
                                    
                                    {status && (
                                        <p className="text-sm text-center text-red-500 min-h-5">{status}</p>
                                    )}

                                    <div className="text-center text-sm">
                                        {isSignUp ? "Already have an account? " : "Don't have an account? "}
                                        <button
                                            type="button"
                                            onClick={() => { setIsSignUp(!isSignUp); setStatus(""); }}
                                            className="underline underline-offset-4"
                                        >
                                            {isSignUp ? "Login here" : "Sign up"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="relative hidden bg-muted md:block">
                                <img
                                    src="/placeholder.svg"
                                    alt="Image"
                                    className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary">
                        By clicking continue, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
                    </div>
                </div>
            </div>
        </div>
    );
}
