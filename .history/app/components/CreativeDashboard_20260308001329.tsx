"use client"

import { useState } from "react";
import { Sidebar, AppSidebar, SidebarProvider, SidebarTrigger, SidebarMain } from "./Sidebar";
import { Button } from "../lib/ui/button";
import { Home, Upload, Shield, Settings, User, Bell, MessageSquare, Cloud, Plus, Download, Menu, PanelLeft } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../lib/ui/tabs";
import { AnimatePresence, motion } from "framer-motion";
import { useSecureStorage } from "../lib/useSecureStorage";
import { DashboardView } from "./DashboardView";
import { Avatar, AvatarFallback, AvatarImage } from "../lib/ui/avatar";
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from "../lib/ui/tooltip";

export default function CreativeDashboard() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { 
        email,
        status,
        files,
        handleUpload,
        handlePreview,
        handleDelete,
        previewUrl,
        previewFile,
        closePreview,
        handleLogout,
        storageUsed 
    } = useSecureStorage();

    return (
        <SidebarProvider>
            <div className="flex min-h-screen bg-background">
                <Sidebar>
                    <AppSidebar activePage="dashboard" />
                </Sidebar>

                <div className="flex-1 flex flex-col">
                    <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur-sm">
                        <SidebarTrigger />
                        <div className="flex flex-1 items-center justify-between">
                            <h1 className="text-xl font-semibold">Dashboard</h1>
                            <div className="flex items-center gap-3">
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button variant="ghost" size="icon" className="rounded-2xl">
                                                <Cloud className="h-5 w-5" />
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>Cloud Storage</TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>

                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button variant="ghost" size="icon" className="rounded-2xl">
                                                <MessageSquare className="h-5 w-5" />
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>Messages</TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>

                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button variant="ghost" size="icon" className="rounded-2xl relative">
                                                <Bell className="h-5 w-5" />
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>Notifications</TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>

                                <Avatar className="h-9 w-9 border-2 border-primary">
                                    <AvatarImage src="/placeholder.svg?height=40&width=40" alt="User" />
                                    <AvatarFallback>{email ? email.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
                                </Avatar>
                            </div>
                        </div>
                    </header>

                    <main className="flex-1 p-4 md:p-6">
                        <DashboardView
                            email={email}
                            status={status}
                            files={files}
                            handleUpload={handleUpload}
                            handlePreview={handlePreview}
                            handleDelete={handleDelete}
                            previewUrl={previewUrl}
                            previewFile={previewFile}
                            closePreview={closePreview}
                            handleLogout={handleLogout}
                            storageUsed={storageUsed}
                        />
                    </main>
                </div>
            </div>
        </SidebarProvider>
    )
}
