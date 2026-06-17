import React from "react";
import Image from "next/image";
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
                            <div className="bg-[#1C1A43] flex items-center justify-center p-6">
                                <Image
                                    src="/to-the-moon.svg"
                                    alt="To the moon"
                                    width={150}
                                    height={150}
                                    priority
                                    className="object-contain"
                                />
                            </div>
                            <form className="p-6 md:p-8" onSubmit={(e) => { e.preventDefault(); handleAuth(); }}>
                                <div className="flex flex-col gap-6">
                                    <div className="flex flex-col items-center text-center gap-1">
                                        <h1 className="text-2xl font-bold">
                                            {isSignUp ? "Create Account" : "Welcome back"}
                                        </h1>
                                        <p className="text-gray-500 text-balance text-sm">
                                            {isSignUp ? "Sign up for your SecureBox account" : "Login to your SecureBox account"}
                                        </p>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="email" className="text-sm">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="m@example.com"
                                            required
                                            value={email}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                                            className="text-sm py-4"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <div className="flex items-center">
                                            <Label htmlFor="password" className="text-sm">Password</Label>
                                            {!isSignUp && (
                                                <a href="#" className="ml-auto text-xs underline-offset-2 hover:underline text-gray-600">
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
                                            className="text-sm py-4"
                                        />
                                    </div>
                                    <Button
                                        type="submit"
                                        className="w-full bg-black text-white hover:bg-black/90 text-sm py-5 mt-1"
                                    >
                                        {isSignUp ? "Sign Up" : "Login"}
                                    </Button>

                                    {status && (
                                        <p className="text-sm text-center text-red-500 min-h-5">{status}</p>
                                    )}
                                    <div className="text-center text-sm">
                                        {isSignUp ? "Already have an account? " : "Don't have an account? "}
                                        <button
                                            type="button"
                                            onClick={() => { setIsSignUp(!isSignUp); setStatus(""); }}
                                            className="underline underline-offset-4 text-black hover:text-black/80 font-medium"
                                        >
                                            {isSignUp ? "Login here" : "Sign up"}
                                        </button>
                                    </div>
                                </div>
                            </form>
                            <div className="relative hidden bg-[#1C1A43] md:flex md:items-center md:justify-center p-6">
                                <Image
                                    src="/to-the-moon.svg"
                                    alt="To the moon"
                                    width={300}
                                    height={300}
                                    priority
                                    className="object-contain"
                                />
                            </div>
                        </CardContent>
                    </Card>
                    <div className="text-balance text-center text-xs text-gray-500 [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary">
                        By clicking continue, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
                    </div>
                </div>
            </div>
        </div>
    );
}
