"use client";

import { useRef, useState } from "react";
import { Button } from "../lib/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../lib/ui/card";
import { Input } from "../lib/ui/input";
import { Label } from "../lib/ui/label";
import { decryptData } from "../lib/crypto";
import { decryptFileChunked } from "../lib/chunked-crypto";
import { AppSidebar } from "../components/Sidebar";
import { SidebarProvider, Sidebar, SidebarMain, SidebarTrigger } from "../components/Sidebar";
import { toast } from "sonner";
import { Upload, Download, Info, LockKeyholeOpen, Eye, EyeOff } from "lucide-react";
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

export default function DecryptPage() {
    const fileRef = useRef<HTMLInputElement>(null);
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [fileName, setFileName] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isDragOver, setIsDragOver] = useState(false);
    const [progress, setProgress] = useState(0);

    async function handleFileSelect(file: File | null | undefined) {
        if (!file) return;
        setFileName(file.name);
    }

    async function handleDecrypt() {
        const file = fileRef.current?.files?.[0];
        if (!file) { toastError("Please select a .ven file."); return; }
        if (!password) { toastError("Please enter a password."); return; }

        // Validate file size (practical limit: 5GB for browser)
        const MAX_FILE_SIZE = 5 * 1024 * 1024 * 1024; // 5GB
        if (file.size > MAX_FILE_SIZE) {
            toastError(`Encrypted file too large. Maximum supported: 5GB. Your file: ${(file.size / 1024 / 1024 / 1024).toFixed(2)}GB`);
            return;
        }

        // Validate minimum file size
        if (file.size < 32) {
            toastError("File appears to be corrupted: too small");
            return;
        }

        const toastId = toast.loading("Decrypting...");
        try {
            setIsLoading(true);
            setProgress(0);

            // Create a Blob from the encrypted file
            const encryptedBlob = file.slice();

            // Read the first part to extract salt
            const headerChunk = await encryptedBlob.slice(0, 16).arrayBuffer();
            const salt = new Uint8Array(headerChunk);

            // Derive key from password + extracted salt
            const key = await deriveKeyFromPassword(password, salt);
            console.log("Key derived for decryption");

            // Decrypt chunks without loading entire file
            const result = await decryptFileChunked(encryptedBlob, {
                key,
                onProgress: (bytesDecrypted, totalBytes) => {
                    const percent = Math.round((bytesDecrypted / totalBytes) * 100);
                    setProgress(percent);
                    console.log(`Decryption progress: ${percent}%`);
                }
            });

            // Download decrypted file
            const url = URL.createObjectURL(result.file);
            const a = document.createElement("a");
            a.href = url;
            a.download = result.file.name;
            a.click();
            URL.revokeObjectURL(url);

            toast.success("✓ Decryption successful — file downloaded.", { id: toastId });
            setProgress(0);
        } catch (e) {
            console.error(e);
            const errorMsg = e instanceof Error ? e.message : "Unknown error";
            if (errorMsg.includes("corrupted")) {
                toast.error(`File corrupted: ${errorMsg}`, { id: toastId });
            } else if (errorMsg.includes("metadata")) {
                toast.error(`File format error: ${errorMsg}`, { id: toastId });
            } else {
                toast.error("Wrong password or file is corrupted. " + errorMsg, { id: toastId });
            }
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <SidebarProvider>
            <Sidebar>
                <AppSidebar activePage="decrypt" />
            </Sidebar>

            <SidebarMain>
                <div className="flex flex-col h-full">
                    <header className="flex items-center justify-between pb-6">
                        <div className="flex items-center gap-4">
                            <SidebarTrigger />
                            <h1 className="text-xl font-semibold">Decrypt File</h1>
                        </div>
                    </header>
                    <main className="flex-1 space-y-6">
                        <div className="overflow-hidden">
                            <CardContent className="px-6 space-y-5">
                                {/* Info banner */}
                                <div className="flex items-start gap-3 rounded-lg px-4 py-3 text-sm bg-gray-100 border border-gray-200 text-gray-900">
                                    <Info className="w-4 h-4 mt-0.5 shrink-0" />
                                    <p>All decryption happens <strong>locally in your browser</strong>. No files or passwords are stored on Database.</p>
                                </div>
                                {/* File picker */}
                                <div className="space-y-2">
                                    <Label>Encrypted File (.ven)</Label>
                                    <div
                                        className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors ${isDragOver ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
                                        onClick={() => {
                                            if (fileRef.current) {
                                                // Clear before opening picker so selecting same file again still triggers onChange.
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
                                            {fileName || "Click or drag & drop to select a .ven file"}
                                        </p>
                                    </div>
                                    <input
                                        ref={fileRef}
                                        type="file"
                                        accept=".ven"
                                        className="hidden"
                                        onChange={e => handleFileSelect(e.target.files?.[0])}
                                    />
                                </div>

                                {/* Password */}
                                <div className="space-y-2">
                                    <Label htmlFor="decPassword">Password</Label>
                                    <div className="relative">
                                        <Input
                                            id="decPassword"
                                            type={showPassword ? "text" : "password"}
                                            className="pr-10"
                                            placeholder="Enter the encryption password"
                                            value={password}
                                            onChange={e => setPassword(e.target.value)}
                                            onKeyDown={e => e.key === "Enter" && handleDecrypt()}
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
                                            <span>Decrypting chunks...</span>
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
                                    onClick={handleDecrypt}
                                    disabled={isLoading}
                                >
                                    <Download className="w-4 h-4 mr-2" />
                                    {isLoading ? "Decrypting..." : "Decrypt & Download"}
                                </Button>
                            </CardContent>
                        </div>
                    </main>
                </div>
            </SidebarMain>
        </SidebarProvider>
    );
}
