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
                    <SidebarGroupLabel>Storage Status</SidebarGroupLabel>
                    <div className="space-y-3 px-2">
                        <div className="rounded-lg bg-muted p-3">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium">Vault Capacity</span>
                                <span className="text-xs font-bold text-primary">
                                    {(storageUsed / (1024 * 1024 * 1024)).toFixed(2)} GB / 10 GB
                                </span>
                            </div>
                            <div className="w-full bg-secondary rounded-full h-3 overflow-hidden">
                                <div
                                    className="bg-gradient-to-r from-primary to-blue-500 h-3 rounded-full transition-all duration-500"
                                    style={{
                                        width: `${Math.min(100, (storageUsed / (10 * 1024 * 1024 * 1024)) * 100)}%`
                                    }}
                                ></div>
                            </div>
                        </div>
                        <div className="text-xs text-muted-foreground text-center">
                            {(((storageUsed / (10 * 1024 * 1024 * 1024)) * 100).toFixed(1))}% used
                        </div>
                    </div>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    );
}
