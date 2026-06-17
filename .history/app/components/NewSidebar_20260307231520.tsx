"use client"

import React, { useState, createContext, useContext, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PanelLeft, PanelRight, X } from "lucide-react";
import { Button } from "../lib/ui/button";
import { cn } from "../lib/utils";
import { useIsMobile } from "../lib/hooks/use-mobile";

interface SidebarContextProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    isMobile: boolean;
    mobileMenuOpen: boolean;
    setMobileMenuOpen: (open: boolean) => void;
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

export const NewSidebarProvider = ({ children }: { children: React.ReactNode }) => {
    const [isOpen, setIsOpen] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const isMobile = useIsMobile();

    const toggleSidebar = useCallback(() => {
        if (isMobile) {
            setMobileMenuOpen(prev => !prev);
        } else {
            setIsOpen(prev => !prev);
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
        mobileMenuOpen,
        setMobileMenuOpen,
        toggleSidebar
    }), [isOpen, isMobile, mobileMenuOpen, toggleSidebar]);

    return (
        <SidebarContext.Provider value={value}>
            <div className={cn("flex min-h-screen", { 'sidebar-collapsed': !isOpen && !isMobile })}>
                {children}
                );
};

export const NewSidebarTrigger = () => {
    const {toggleSidebar, isOpen, isMobile, mobileMenuOpen} = useSidebar();
                return (
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleSidebar}
                    className="h-7 w-7"
                >
                    {isMobile ? <PanelLeft /> : isOpen ? <PanelLeft /> : <PanelRight />}
                </Button>
                );
};

                export const NewSidebarContent = ({children}: {children: React.ReactNode }) => {
    return <div className="flex flex-col h-full">{children}</div>;
};

                export const NewSidebarHeader = ({children}: {children: React.ReactNode }) => {
    const {isOpen} = useSidebar();
                return (
                <div className="flex items-center gap-3 p-4">
                    {children}
                </div>
                );
};

                export const NewSidebarMain = ({children}: {children: React.ReactNode }) => {
    const {isOpen, isMobile} = useSidebar();
                return (
                <motion.main
                    className="flex-1"
                    animate={{ marginLeft: isMobile ? 0 : isOpen ? "16rem" : "4rem" }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                >
                    {children}
                </motion.main>
                );
};
