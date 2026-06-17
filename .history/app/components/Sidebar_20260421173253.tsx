"use client"

import React, { useState, createContext, useContext, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PanelLeft, PanelRight, X } from "lucide-react";
import { Button } from "../lib/ui/button";
import { cn } from "../lib/utils";
import { useIsMobile } from "../lib/hooks/use-mobile";
import Link from "next/link";
import {
    Home,
    Upload,
    LockKeyhole,
    LockKeyholeOpen,
    LogOut,
    Shield,
    ChevronsLeft,
    ChevronsRight,
    FileText,
} from "lucide-react";
import { useSecureStorageContext } from "../lib/SecureStorageContext";
import { Progress } from "../lib/ui/progress";

interface SidebarContextProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    isMobile: boolean;
    toggleSidebar: () => void;
}

const SidebarContext = createContext<SidebarContextProps | null>(null);

export const useSidebar = () => {
    const context = useContext(SidebarContext);
    if (!context) {
        throw new Error("useSidebar must be used within a SidebarProvider");
    }
    return context;
};

export const SidebarProvider = ({ children }: { children: React.ReactNode }) => {
    const [isOpen, setIsOpen] = useState(true);
    const isMobile = useIsMobile();

    const toggleSidebar = useCallback(() => {
        setIsOpen(prev => !prev);
    }, []);

    useEffect(() => {
        if (isMobile) {
            setIsOpen(false);
        } else {
            setIsOpen(true);
        }
    }, [isMobile]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'b' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                toggleSidebar();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [toggleSidebar]);

    const value = useMemo(() => ({
        isOpen,
        setIsOpen,
        isMobile,
        toggleSidebar
    }), [isOpen, isMobile, toggleSidebar]);

    return (
        <SidebarContext.Provider value={value}>
            <div className="flex h-screen w-screen bg-background overflow-hidden">
                {children}
            </div>
        </SidebarContext.Provider>
    );
};

export const Sidebar = ({ children }: { children: React.ReactNode }) => {
    const { isOpen, isMobile, setIsOpen } = useSidebar();

    if (isMobile) {
        return (
            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="fixed inset-0 z-40 bg-black/50"
                            onClick={() => setIsOpen(false)}
                        />
                        <motion.div
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                            className="fixed inset-y-0 left-0 z-50 w-64 bg-background border-r border-gray-200"
                        >
                            {children}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        );
    }

    return (
        <div
            className={cn(
                "relative h-screen bg-background border-r border-gray-200 overflow-hidden",
                "transition-[width] duration-300 ease-in-out",
                isOpen ? "w-64" : "w-16"
            )}
            style={{ flexShrink: 0, overscrollBehavior: 'contain' }}
        >
            {children}
        </div>
    );
};

export const SidebarTrigger = () => {
    const { toggleSidebar, isOpen, isMobile } = useSidebar();

    if (!isOpen && !isMobile) return null;

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
                e.stopPropagation();
                toggleSidebar();
            }}
            className="h-7 w-7"
        >
            {isMobile ? <ChevronsRight /> : <ChevronsLeft />}
        </Button>
    );
};

export const SidebarContent = ({ children }: { children: React.ReactNode }) => {
    return <div className="flex flex-col h-full overflow-hidden" style={{ overscrollBehavior: 'contain' }}>{children}</div>;
};

export const SidebarHeader = ({ children }: { children: React.ReactNode }) => {
    const { isOpen } = useSidebar();
    return (
        <div className={cn(
            "flex items-center gap-3 transition-all duration-300",
            isOpen ? "p-4" : "justify-center px-2 py-4"
        )}>
            {children}
        </div>
    );
};

export const SidebarMain = ({ children, className }: { children: React.ReactNode, className?: string }) => {
    const { isMobile } = useSidebar();
    return <main className={cn("flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-4", isMobile && "pl-14", className)} style={{ WebkitOverflowScrolling: 'touch' }}>{children}</main>;
};

type ActivePage = "dashboard" | "encrypt" | "decrypt" | "notes";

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
    {
        title: "Notes",
        href: "/notes",
        icon: <FileText className="h-4 w-4" />,
        page: "notes",
    },
];

export function AppSidebar({ activePage }: { activePage?: ActivePage }) {
    const { handleUpload, handleLogout, storageUsed } = useSecureStorageContext();
    const { isOpen, toggleSidebar } = useSidebar();

    return (
        <SidebarContent>
            <div className="flex h-full flex-col">
                <SidebarHeader>
                    <div className="flex aspect-square size-10 items-center justify-center rounded-2xl bg-linear-to-br from-gray-800 to-gray-900 text-white shrink-0">
                        <Shield className="size-5" />
                    </div>
                    <div
                        className={cn(
                            "flex-1 overflow-hidden transition-[opacity,max-width] duration-200 ease-in-out",
                            isOpen ? "opacity-100 max-w-xs" : "opacity-0 max-w-0"
                        )}
                    >
                        <h2 className="font-semibold whitespace-nowrap">Vencrypt</h2>
                        <p className="text-xs text-muted-foreground whitespace-nowrap">Encrypted Cloud</p>
                    </div>
                </SidebarHeader>

                {/* Expand button — only visible when collapsed */}
                {!isOpen && (
                    <div className="flex justify-center px-2 pb-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={toggleSidebar}
                            className="h-7 w-7 text-muted-foreground"
                        >
                            <ChevronsRight className="h-4 w-4" />
                        </Button>
                    </div>
                )}

                <nav className={cn("flex-1 space-y-2 py-2 transition-all duration-300", isOpen ? "px-3" : "px-2")}>
                    <div className="space-y-1">
                        {sidebarItems.map((item) => (
                            <Link
                                key={item.title}
                                href={item.href}
                                className={cn(
                                    "flex items-center rounded-md py-2 text-sm font-medium transition-all duration-300",
                                    isOpen ? "gap-3 px-3" : "justify-center px-0 gap-0",
                                    activePage === item.page
                                        ? "bg-primary text-primary-foreground"
                                        : "text-muted-foreground hover:bg-muted-foreground/10",
                                )}
                            >
                                {item.icon}
                                <span
                                    className={cn(
                                        "overflow-hidden whitespace-nowrap transition-[opacity,max-width] duration-200 ease-in-out",
                                        isOpen ? "opacity-100 max-w-xs" : "opacity-0 max-w-0"
                                    )}
                                >
                                    {item.title}
                                </span>
                            </Link>
                        ))}
                        <label
                            htmlFor="appSidebarUpload"
                            className={cn(
                                "flex cursor-pointer items-center rounded-md py-2 text-sm font-medium text-muted-foreground transition-all duration-300 hover:bg-muted-foreground/10",
                                isOpen ? "gap-3 px-3" : "justify-center px-0 gap-0"
                            )}
                        >
                            <Upload className="h-4 w-4" />
                            <span
                                className={cn(
                                    "overflow-hidden whitespace-nowrap transition-[opacity,max-width] duration-200 ease-in-out",
                                    isOpen ? "opacity-100 max-w-xs" : "opacity-0 max-w-0"
                                )}
                            >
                                Upload File
                            </span>
                            <input
                                type="file"
                                id="appSidebarUpload"
                                className="hidden"
                                onChange={handleUpload}
                            />
                        </label>
                    </div>
                </nav>

                <div className={cn("mt-auto transition-all duration-300", isOpen ? "p-3" : "p-2")}>
                    <button
                        onClick={handleLogout}
                        className={cn(
                            "flex w-full items-center rounded-md py-2 text-sm font-medium transition-all duration-300",
                            "text-red-500 hover:bg-red-500/20",
                            isOpen ? "gap-3 px-3" : "justify-center px-0 gap-0",
                        )}
                    >
                        <LogOut className="h-4 w-4" />
                        <span
                            className={cn(
                                "overflow-hidden whitespace-nowrap transition-[opacity,max-width] duration-200 ease-in-out",
                                isOpen ? "opacity-100 max-w-xs" : "opacity-0 max-w-0"
                            )}
                        >
                            Logout
                        </span>
                    </button>
                </div>
            </div>
        </SidebarContent>
    );
}
