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
    const { handleUpload, handleLogout } = useSecureStorageContext();

    return (
        <Sidebar>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>SecureBox</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={activePage === "dashboard"}>
                                    <Link href="/dashboard" className="text-black">
                                        <Home />
                                        <span>Dashboard</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton asChild>
                                    <label
                                        htmlFor="appSidebarUpload"
                                        className="cursor-pointer w-full flex items-center gap-2 text-black"
                                    >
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
                                    <Link href="/encrypt" className="text-black">
                                        <LockKeyhole />
                                        <span>Enc...</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={activePage === "decrypt"}>
                                    <Link href="/decrypt" className="text-black">
                                        <LockKeyholeOpen />
                                        <span>Dec...</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem>
                                <SidebarMenuButton asChild onClick={handleLogout}>
                                    <a href="#" className="text-red-600 hover:text-red-700">
                                        <LogOut />
                                        <span>Logout</span>
                                    </a>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    );
}
