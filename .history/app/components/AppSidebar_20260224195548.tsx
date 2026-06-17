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

                <SidebarGroup className="mt-auto">
                    <SidebarGroupLabel>Navigation</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild>
                                    <Link href="/files?filter=all">
                                        <span>All Files</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild>
                                    <Link href="/files?filter=photos">
                                        <span>Photos</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild>
                                    <Link href="/files?filter=docs">
                                        <span>Docs</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild>
                                    <Link href="/files?filter=videos">
                                        <span>Videos</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup>
                    <SidebarGroupLabel>Vault Storage</SidebarGroupLabel>
                    <div className="space-y-2 px-2">
                        <div className="flex justify-between text-xs font-semibold">
                            <span>Storage Used</span>
                            <span>{(storageUsed / (1024 * 1024 * 1024)).toFixed(2)} / 10 GB</span>
                        </div>
                        <div className="w-full bg-secondary rounded-full h-2">
                            <div
                                className="bg-primary h-2 rounded-full transition-all duration-500"
                                style={{
                                    width: `${Math.min(100, (storageUsed / (10 * 1024 * 1024 * 1024)) * 100)}%`
                                }}
                            ></div>
                        </div>
                    </div>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    );
}
