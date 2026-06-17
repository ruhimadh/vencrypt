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

    // The main content is now a child of the provider and gets the margin
    const mainContent = React.Children.toArray(children).find(child => (child as React.ReactElement).type !== NewSidebar);

    return (
        <SidebarContext.Provider value={value}>
            <div className={cn("flex min-h-screen", { 'sidebar-collapsed': !isOpen && !isMobile })}>
                {/* Render the sidebar first */}
                {React.Children.map(children, child => (child as React.ReactElement).type === NewSidebar ? child : null)}
                
                {/* Wrap main content and apply animated margin */}
                <motion.div
                    className="flex-1"
                    animate={{ marginLeft: isMobile ? "0rem" : isOpen ? "16rem" : "4rem" }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                >
                    {mainContent}
                </motion.div>
            </div>
        </SidebarContext.Provider>
    );
};

export const NewSidebar = ({ children }: { children: React.ReactNode }) => {
    const { isOpen, isMobile, mobileMenuOpen, setMobileMenuOpen } = useSidebar();

    if (isMobile) {
        return (
            <>
                {mobileMenuOpen && (
                    <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
                )}
                <div
                    className={cn(
                        "fixed inset-y-0 left-0 z-50 w-64 transform bg-background transition-transform duration-300 ease-in-out border-r",
                        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                    )}
                >
                    {children}
                </div>
            </>
        );
    }

    return (
        <motion.div
            animate={{ width: isOpen ? "16rem" : "4rem" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="relative h-screen bg-background border-r"
        >
            {children}
        </motion.div>
    );
};

export const NewSidebarTrigger = () => {
    const { toggleSidebar, isOpen, isMobile, mobileMenuOpen } = useSidebar();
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

export const NewSidebarContent = ({ children }: { children: React.ReactNode }) => {
    return <div className="flex flex-col h-full">{children}</div>;
};

export const NewSidebarHeader = ({ children }: { children: React.ReactNode }) => {
    const { isOpen } = useSidebar();
    return (
        <div className="flex items-center gap-3 p-4">
            {children}
        </div>
    );
};

export const NewSidebarMain = ({ children }: { children: React.ReactNode }) => {
    const { isOpen } = useSidebar();
    return (
        <motion.main
            className="flex-1"
            animate={{ marginLeft: isOpen ? "16rem" : "4rem" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
        >
            {children}
        </motion.main>
    );
};
