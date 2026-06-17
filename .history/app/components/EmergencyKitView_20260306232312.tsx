import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "../lib/ui/button";
import { Card, CardContent } from "../lib/ui/card";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "../lib/ui/tooltip";

type EmergencyKitViewProps = {
    password: string;
    setPassword: (val: string) => void;
    savedKit: boolean;
    setSavedKit: (val: boolean) => void;
};

export function EmergencyKitView({
    password,
    setPassword,
    savedKit,
    setSavedKit
}: EmergencyKitViewProps) {
    const router = useRouter();
    return (
        <TooltipProvider delayDuration={300}>
            <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
                <div className="w-full max-w-sm md:max-w-md">
                    <Card className="overflow-hidden">
                        <CardContent className="p-6 md:p-8">
                            <div className="flex flex-col gap-6">
                                <div className="flex flex-col items-center text-center gap-1">
                                    <div className="w-16 h-16 bg-gray-100 text-black rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                        </svg>
                                    </div>
                                    <h1 className="text-2xl font-bold text-black">Emergency Recovery Kit</h1>
                                    <p className="text-gray-500 text-balance text-sm mt-2">
                                        This is the ONLY way to recover your files if you forget your password.
                                    </p>
                                </div>

                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                    <p className="text-xs font-mono text-gray-600 break-all text-center">
                                        {password}
                                    </p>
                                </div>

                                <div className="flex flex-col gap-4">
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                onClick={() => {
                                                    const element = document.createElement("a");
                                                    const file = new Blob([`Emergency Recovery Kit\n\nPassword: ${password}\n\nKEEP THIS SAFE. IF YOU LOSE THIS AND YOUR PASSWORD, YOUR FILES ARE GONE FOREVER.`], { type: 'text/plain' });
                                                    element.href = URL.createObjectURL(file);
                                                    element.download = "emergency-recovery-kit.txt";
                                                    document.body.appendChild(element);
                                                    element.click();
                                                    setSavedKit(true);
                                                }}
                                                className="w-full bg-black text-white hover:bg-black/90 text-sm py-5"
                                            >
                                                Download Recovery Kit
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent className="bg-black text-white border-black text-xs font-bold tracking-widest uppercase">
                                            Save your recovery key as a text file
                                        </TooltipContent>
                                    </Tooltip>

                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                variant="outline"
                                                onClick={() => {
                                                    if (!savedKit) {
                                                        alert("Please download your recovery kit first!");
                                                        return;
                                                    }
                                                    router.push("/dashboard");
                                                    setPassword("");
                                                }}
                                                className={`w-full text-sm py-5 ${savedKit
                                                    ? "border-gray-300 text-black hover:bg-gray-50"
                                                    : "border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed hover:bg-gray-50 hover:text-gray-400"
                                                    }`}
                                            >
                                                I have saved my kit safely
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent className="bg-black text-white border-black text-xs font-bold tracking-widest uppercase">
                                            {savedKit ? "Proceed to dashboard" : "Download your recovery kit first"}
                                        </TooltipContent>
                                    </Tooltip>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </TooltipProvider>
    );
}
