"use client";

import Link from "next/link";
import {
    NewSidebarContent,
    NewSidebarHeader,
    useSidebar,
} from "./NewSidebar";
import {
    Home,
    Upload,
    LockKeyhole,
    LockKeyholeOpen,
    LogOut,
    ChevronDown,
    Shield,
} from "lucide-react";
import { useSecureStorageContext } from "../lib/SecureStorageContext";
import { Progress } from "../lib/ui/progress";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../lib/utils";

type ActivePage = "dashboard" | "encrypt" | "decrypt";

const sidebarItems = [
    {
        title: "Dashboard",
        href: "/dashboard",
        icon: <Home className="h-4 w-4" />,
        page: "dashboard",
    },
    {
        title: "Encrypt",
        href: "/encrypt",
        icon: <LockKeyhole className="h-4 w-4" />,
        page: "encrypt",
    },
    {
        title: "Decrypt",
        href: "/decrypt",
        icon: <LockKeyholeOpen className="h-4 w-4" />,
        page: "decrypt",
    },
];

export function AppSidebar({ activePage }: { activePage?: ActivePage }) {
    const { handleUpload, handleLogout, storageUsed } = useSecureStorageContext();
    const { isOpen } = useSidebar();

    return (
        <NewSidebarContent>
            <div className="flex h-full flex-col">
                <NewSidebarHeader>
                    <div className="flex aspect-square size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 text-white">
                        <Shield className="size-5" />
                    </div>
                    <AnimatePresence>
                        {isOpen && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.2 }}
                            >
                                <h2 className="font-semibold">SecureBox</h2>
                                <p className="text-xs text-muted-foreground">Encrypted Storage</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </NewSidebarHeader>

                <nav className="flex-1 space-y-2 px-3 py-2">
                    <div className="space-y-1">
                        {sidebarItems.map((item) => (
                            <Link
                                key={item.title}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                                    activePage === item.page
                                        ? "bg-primary text-primary-foreground"
                                        : "text-muted-foreground hover:bg-muted"
                                )}
                            >
                                {item.icon}
                                <AnimatePresence>
                                    {isOpen && (
                                        <motion.span
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            transition={{ duration: 0.2, delay: 0.1 }}
                                        >
                                            {item.title}
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </Link>
                        ))}
                        <label
                            htmlFor="appSidebarUpload"
                            className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted"
                        >
                            <Upload className="h-4 w-4" />
                            <AnimatePresence>
                                {isOpen && (
                                    <motion.span
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        transition={{ duration: 0.2, delay: 0.1 }}
                                    >
                                        Upload File
                                    </motion.span>
                                )}
                            </AnimatePresence>
                            <input
                                type="file"
                                id="appSidebarUpload"
                                className="hidden"
                                onChange={handleUpload}
                            />
                        </label>
                    </div>

                    <div className="space-y-1">
                        <button
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted"
                        >
                            <LogOut className="h-4 w-4" />
                            <AnimatePresence>
                                {isOpen && (
                                    <motion.span
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        transition={{ duration: 0.2, delay: 0.1 }}
                                    >
                                        Logout
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </button>
                    </div>
                </nav>

                <div className="mt-auto border-t p-4">
                    <AnimatePresence>
                        {isOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 20 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-2"
                            >
                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>Storage Used</span>
                                    <span>{(storageUsed / (1024 * 1024)).toFixed(1)} MB / 500 MB</span>
                                </div>
                                <Progress value={Math.min(100, (storageUsed / (500 * 1024 * 1024)) * 100)} />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </NewSidebarContent>
    );
}
