import React from "react";
import { cn } from "@/app/lib/utils";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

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
            <div className="w-full max-w-sm md:max-w-md">
                <div className={cn("flex flex-col gap-6")}>
                    <Card className="overflow-hidden">
                        <CardContent className="grid p-0">
                            <form className="p-6 md:p-8" onSubmit={(e) => { e.preventDefault(); handleAuth(); }}>
                                <div className="flex flex-col gap-6">
                                    <div className="flex flex-col items-center text-center">
                                        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                                            {isSignUp ? "Create Account" : "Welcome back"}
                                        </h1>
                                        <p className="text-balance text-sm text-gray-500 dark:text-gray-400 mt-1">
                                            {isSignUp ? "Sign up for your SecureBox account" : "Login to your SecureBox account"}
                                        </p>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="email" className="text-gray-700 dark:text-gray-300">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="m@example.com"
                                            required
                                            value={email}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                                            className="text-gray-900 dark:text-gray-100 placeholder:text-gray-400"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <div className="flex items-center">
                                            <Label htmlFor="password" className="text-gray-700 dark:text-gray-300">Password</Label>
                                            {!isSignUp && (
                                                <a href="#" className="ml-auto text-sm text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 underline-offset-4 hover:underline transition-colors">
                                                    Forgot your password?
                                                </a>
                                            )}
                                        </div>
                                        <Input
                                            id="password"
                                            type="password"
                                            required
                                            value={password}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                                            className="text-gray-900 dark:text-gray-100"
                                        />
                                    </div>
                                    <Button
                                        type="submit"
                                        className="w-full mt-2"
                                    >
                                        {isSignUp ? "Sign Up" : "Login"}
                                    </Button>

                                    {status && (
                                        <p className="text-sm text-center text-red-500 font-medium min-h-5">{status}</p>
                                    )}
                                    <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                                        {isSignUp ? "Already have an account? " : "Don't have an account? "}
                                        <button
                                            type="button"
                                            onClick={() => { setIsSignUp(!isSignUp); setStatus(""); }}
                                            className="font-semibold text-gray-900 dark:text-gray-100 underline underline-offset-4 hover:text-primary transition-colors"
                                        >
                                            {isSignUp ? "Login here" : "Sign up"}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                    <div className="text-balance text-center text-xs text-gray-500 dark:text-gray-400 [&_a]:font-medium [&_a]:text-gray-900 dark:[&_a]:text-gray-100 [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary transition-colors">
                        By clicking continue, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
                    </div>
                </div>
            </div>
        </div>
    );
}
