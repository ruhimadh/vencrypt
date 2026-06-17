"use client";

import Link from "next/link";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "../lib/ui/sidebar";
import { Home, Upload, LockKeyhole, LockKeyholeOpen, LogOut } from "lucide-react";
import { useSecureStorageContext } from "../lib/SecureStorageContext";

type ActivePage = "dashboard" | "encrypt" | "decrypt";

export function AppSidebar({ activePage }: { activePage?: ActivePage }) {
    const { handleUpload, handleLogout, storageUsed } = useSecureStorageContext();

    return (
        <Sidebar>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>SecureBox</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={activePage === "dashboard"}>
                                    <Link href="/dashboard">
                                        <Home />
                                        <span>Dashboard</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton asChild>
                                    <label htmlFor="appSidebarUpload" className="cursor-pointer">
                                        <Upload />
                                        <span>Upload File</span>
                                        <input
                                            type="file"
                                            id="appSidebarUpload"
                                            className="hidden"
                                            onChange={handleUpload}
                                        />
                                    </label>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={activePage === "encrypt"}>
                                    <Link href="/encrypt">
                                        <LockKeyhole />
                                        <span>Encrypt</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={activePage === "decrypt"}>
                                    <Link href="/decrypt">
                                        <LockKeyholeOpen />
                                        <span>Decrypt</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton asChild onClick={handleLogout}>
                                    <button className="w-full text-destructive hover:text-destructive/90">
                                        <LogOut />
                                        <span>Logout</span>
                                    </button>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup className="mt-auto border-t pt-4">
                    <SidebarGroupLabel>Storage</SidebarGroupLabel>
                    <div className="px-3 pb-4 space-y-2">
                        <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden border border-gray-300">
                            <div
                                className="bg-black h-1.5 rounded-full transition-all duration-500"
                                style={{
                                    width: `${Math.min(100, (storageUsed / (10 * 1024 * 1024 * 1024)) * 100)}%`
                                }}
                            ></div>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {(storageUsed / (1024 * 1024 * 1024)).toFixed(2)} GB of 10 GB used
                        </p>
                    </div>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    );
}
