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
            <div className="w-full max-w-sm md:max-w-3xl">
                <div className={cn("flex flex-col gap-6")}>
                    <Card className="overflow-hidden">
                        <CardContent className="grid p-0 md:grid-cols-2">
                            <form className="p-6 md:p-8" onSubmit={(e) => { e.preventDefault(); handleAuth(); }}>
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
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="m@example.com"
                                            required
                                            value={email}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <div className="flex items-center">
                                            <Label htmlFor="password">Password</Label>
                                            {!isSignUp && (
                                                <a href="#" className="ml-auto text-sm underline-offset-2 hover:underline">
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
                                        />
                                    </div>
                                    <Button
                                        type="submit"
                                        className="w-full"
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
                                            className="underline underline-offset-4"
                                        >
                                            {isSignUp ? "Login here" : "Sign up"}
                                        </button>
                                    </div>
                                </div>
                            </form>
                            <div className="relative hidden bg-muted md:block">
                                <img
                                    src="/placeholder.svg"
                                    alt="Image"
                                    className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
                                />
                            </div>
                        </CardContent>
                    </Card>
                    <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary">
                        By clicking continue, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
                    </div>
                </div>
            </div>
        </div>
    );
}
