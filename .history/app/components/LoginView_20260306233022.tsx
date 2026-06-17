import React from "react";
import Image from "next/image";
import { cn } from "@/app/lib/utils";
import { Card, CardContent } from "../lib/ui/card";
import { Input } from "../lib/ui/input";
import { Label } from "../lib/ui/label";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "../lib/ui/tooltip";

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
                <TooltipProvider delayDuration={300}>
                    <div className={cn("flex flex-col gap-6")}>
                        <Card className="overflow-hidden">
                            <CardContent className="grid p-0 md:grid-cols-2">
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
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <button
                                                    type="submit"
                                                    style={{
                                                        width: '100%',
                                                        fontSize: '0.66rem',
                                                        fontWeight: 700,
                                                        letterSpacing: '0.24em',
                                                        textTransform: 'uppercase',
                                                        color: '#fff',
                                                        background: '#000',
                                                        border: '1px solid #000',
                                                        borderRadius: '2px',
                                                        padding: '0.75rem 1.7rem',
                                                        cursor: 'pointer',
                                                        transition: 'background 0.2s, color 0.2s',
                                                        marginTop: '0.25rem',
                                                    }}
                                                    onMouseEnter={e => {
                                                        const el = e.currentTarget as HTMLButtonElement;
                                                        el.style.background = '#fff';
                                                        el.style.color = '#000';
                                                    }}
                                                    onMouseLeave={e => {
                                                        const el = e.currentTarget as HTMLButtonElement;
                                                        el.style.background = '#000';
                                                        el.style.color = '#fff';
                                                    }}
                                                >
                                                    {isSignUp ? "Sign Up" : "Login"}
                                                </button>
                                            </TooltipTrigger>
                                            <TooltipContent className="bg-black text-white border-black text-xs font-bold tracking-widest uppercase">
                                                {isSignUp ? "Create your SecureBox account" : "Sign in to your SecureBox account"}
                                            </TooltipContent>
                                        </Tooltip>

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
                            By clicking continue, you agree to our <a className="text-black font-semibold" href="# ">Terms of Service</a> and <a
                                className="text-black font-semibold" href="#">Privacy Policy</a>.
                        </div>
                    </div>
                </TooltipProvider>
            </div>
        </div>
    );
}
