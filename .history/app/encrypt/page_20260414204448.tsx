"use client";

import type { Metadata } from "next";
import { useRef, useState } from "react";
import { Button } from "../lib/ui/button";

export const metadata: Metadata = {
    title: "Encrypt Files Online - AES-256 Encryption | Vencrypt",
    description: "Encrypt your files and data online with military-grade AES-256 encryption. Free secure file encryption tool. No account needed.",
    keywords: "encrypt files, file encryption, secure encryption, AES-256 encryption, online encryption tool, encrypt data online, free encryption",
    openGraph: {
        title: "Encrypt Files Online - Free & Secure",
        description: "Encrypt files with military-grade AES-256 encryption",
    },
};
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../lib/ui/card";
import { Input } from "../lib/ui/input";
import { Label } from "../lib/ui/label";
import { encryptData } from "../lib/crypto";
import { encryptFileChunked } from "../lib/chunked-crypto";
import { AppSidebar } from "../components/Sidebar";
import { SidebarProvider, Sidebar, SidebarMain, SidebarTrigger } from "../components/Sidebar";
import { toast } from "sonner";
import { Upload, ShieldCheck, Info, LockKeyhole, Eye, EyeOff } from "lucide-react";
import { toastSuccess, toastError, toastInfo } from "../lib/toast-store";
import { Avatar, AvatarFallback, AvatarImage } from "../lib/ui/avatar";
import { Bell, MessageSquare } from "lucide-react";

// Derive a key from a plain password + salt using PBKDF2
async function deriveKeyFromPassword(password: string, salt: Uint8Array): Promise<CryptoKey> {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
        "raw", enc.encode(password), { name: "PBKDF2" }, false, ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
        { name: "PBKDF2", salt: salt as unknown as ArrayBuffer, iterations: 100_000, hash: "SHA-256" },
        keyMaterial,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
    );
}

export default function EncryptPage() {
    const fileRef = useRef<HTMLInputElement>(null);
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [fileName, setFileName] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isDragOver, setIsDragOver] = useState(false);
    const [progress, setProgress] = useState(0);

    async function handleFileSelect(file: File | null | undefined) {
        if (!file) {
            console.log("No file selected");
            return;
        }
        console.log("File selected:", file.name, file.type, file.size);
        try {
            setFileName(file.name);
            toastInfo(`File selected: ${file.name}`);
        } catch (error) {
            console.error("Error in handleFileSelect:", error);
            toastError("Failed to select file");
        }
    }


    async function handleEncrypt() {
        const file = fileRef.current?.files?.[0];
        if (!file) {
            console.error("No file found in fileRef");
            toastError("Please select a file.");
            return;
        }
        if (!password) {
            console.error("No password provided");
            toastError("Please enter a password.");
            return;
        }

        console.log("Starting chunked encryption for:", file.name, `(${(file.size / 1024 / 1024).toFixed(2)} MB)`);
        const toastId = toast.loading("Encrypting...");
        try {
            setIsLoading(true);
            setProgress(0);

            // 1. Derive key from password with a fresh random salt
            const salt = crypto.getRandomValues(new Uint8Array(16));
            const key = await deriveKeyFromPassword(password, salt);
            console.log("Key derived");

            // 2. Encrypt file in chunks WITHOUT loading entire file into memory
            const encrypted = await encryptFileChunked(file, {
                key,
                salt,
                onProgress: (bytesRead, totalBytes) => {
                    const percent = Math.round((bytesRead / totalBytes) * 100);
                    setProgress(percent);
                    console.log(`Encryption progress: ${percent}%`);
                }
            });
            console.log("Chunked encryption complete:", encrypted.size);

            // 3. Download encrypted file
            const url = URL.createObjectURL(encrypted);
            const a = document.createElement("a");
            a.href = url;
            a.download = file.name + ".ven";
            a.click();
            URL.revokeObjectURL(url);

            console.log("File downloaded successfully");
            toast.success("✓ Encryption complete — file downloaded.", { id: toastId });
            setProgress(0);
        } catch (e) {
            console.error("Encryption failed:", e);
            const errorMsg = e instanceof Error ? e.message : "Unknown error";
            toast.error(`Encryption failed: ${errorMsg}`, { id: toastId });
        } finally {
            setIsLoading(false);
        }
    }
    return (
        <SidebarProvider>
            <Sidebar>
                <AppSidebar activePage="encrypt" />
            </Sidebar>
            <SidebarMain>
                <div className="flex flex-col h-full">
                    <header className="flex items-center justify-between pb-6">
                        <div className="flex items-center gap-4">
                            <SidebarTrigger />
                            <h1 className="text-xl font-semibold">Encrypt File</h1>
                        </div>
                    </header>
                    <main className="flex-1  space-y-6">
                        <div className="overflow-hidden">
                            <CardContent className="px-6  space-y-5">
                                {/* Info banner */}
                                <div className="flex items-start gap-3 rounded-lg px-4 py-3 text-sm bg-gray-100 border border-gray-200 text-gray-900">
                                    <Info className="w-4 h-4 mt-0.5 shrink-0" />
                                    <p>All encryption happens <strong>locally in your browser</strong>. No files or passwords are stored on the database.</p>
                                </div>
                                {/* File picker */}
                                <div className="space-y-2">
                                    <Label>File</Label>
                                    <div
                                        className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors ${isDragOver ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
                                        onClick={() => {
                                            if (fileRef.current) {
                                                fileRef.current.value = "";
                                                fileRef.current.click();
                                            }
                                        }}
                                        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                                        onDragLeave={(e) => { e.preventDefault(); setIsDragOver(false); }}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            setIsDragOver(false);
                                            const file = e.dataTransfer.files[0];
                                            if (file && fileRef.current) {
                                                const dataTransfer = new DataTransfer();
                                                dataTransfer.items.add(file);
                                                fileRef.current.files = dataTransfer.files;
                                                handleFileSelect(file);
                                            }
                                        }}
                                    >
                                        <Upload className="w-7 h-7 text-gray-400" />
                                        <p className="text-sm text-gray-500 text-center">
                                            {fileName || "Click or drag & drop to select a file"}
                                        </p>
                                    </div>
                                    <input
                                        ref={fileRef}
                                        type="file"
                                        className="hidden"
                                        onChange={e => handleFileSelect(e.target.files?.[0])}
                                    />
                                </div>

                                {/* Password */}
                                <div className="space-y-2">
                                    <Label htmlFor="encPassword">Password</Label>
                                    <div className="relative">
                                        <Input
                                            id="encPassword"
                                            type={showPassword ? "text" : "password"}
                                            className="pr-10"
                                            placeholder="Set a strong password"
                                            value={password}
                                            onChange={e => setPassword(e.target.value)}
                                            onKeyDown={e => e.key === "Enter" && handleEncrypt()}
                                        />
                                        <button
                                            type="button"
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                            onClick={() => setShowPassword((prev) => !prev)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black transition-colors"
                                        >
                                            {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>

                                {/* Progress bar */}
                                {progress > 0 && (
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm text-gray-600">
                                            <span>Encrypting chunks...</span>
                                            <span className="font-semibold">{progress}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className="bg-black h-2 rounded-full transition-all duration-300"
                                                style={{ width: `${progress}%` }}
                                            />
                                        </div>
                                    </div>
                                )}

                                <Button
                                    className="w-full bg-black text-white hover:bg-white hover:text-black border border-black transition-colors"
                                    onClick={handleEncrypt}
                                    disabled={isLoading}
                                >
                                    <ShieldCheck className="w-4 h-4 mr-2" />
                                    {isLoading ? "Encrypting..." : "Encrypt & Download"}
                                </Button>
                            </CardContent>
                        </div>
                    </main>
                </div>
            </SidebarMain>
        </SidebarProvider>
    );
}
