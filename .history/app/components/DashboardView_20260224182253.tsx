import React from "react";
import Link from "next/link";
import { FileMetadata } from "../lib/types";
import { Button } from "../lib/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../lib/ui/card";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from "../lib/ui/sidebar";
import { Home, Upload, LogOut, FileText, Shield, LockKeyhole, LockKeyholeOpen } from "lucide-react";

type DashboardViewProps = {
    email: string;
    status: string;
    files: FileMetadata[];
    handleUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handlePreview: (fileMeta: FileMetadata) => void;
    previewUrl: string | null;
    previewFile: FileMetadata | null;
    closePreview: () => void;
    handleLogout: () => void;
};

export function DashboardView({
    email,
    status,
    files,
    handleUpload,
    handlePreview,
    previewUrl,
    previewFile,
    closePreview,
    handleLogout
}: DashboardViewProps) {
    return (
        <SidebarProvider>
            <Sidebar>
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupLabel>SecureBox</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild isActive>
                                        <Link href="/dashboard" className="text-black">
                                            <Home />
                                            <span className="text-black">Dashboard</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild>
                                        <label htmlFor="sidebarFileUpload" className="cursor-pointer w-full flex items-center gap-2 text-black">
                                            <Upload />
                                            <span>Upload File</span>
                                            <input type="file" onChange={handleUpload} className="hidden" id="sidebarFileUpload" />
                                        </label>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild>
                                        <Link href="/encrypt" className="text-black">
                                            <LockKeyhole />
                                            <span>Enc...</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild>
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

            <main className="flex-1 min-h-screen bg-muted p-6 md:p-10">
                <div className="max-w-5xl mx-auto space-y-6">
                    <div className="flex items-center gap-4 mb-6">
                        <SidebarTrigger />
                        <div>
                            <h1 className="text-2xl font-bold">Dashboard</h1>
                            <p className="text-sm text-gray-500">Welcome back, {email}</p>
                        </div>
                    </div>

                    {status && (
                        <div className="bg-blue-50 text-blue-800 p-4 rounded-md text-sm border border-blue-200 flex items-center gap-2">
                            <Shield className="w-4 h-4" />
                            {status}
                        </div>
                    )}

                    <Card className="overflow-hidden">
                        <CardHeader className="bg-white border-b px-6 py-4">
                            <div className="flex justify-between items-center">
                                <div>
                                    <CardTitle className="text-lg">Your Files</CardTitle>
                                    <CardDescription>Manage your securely encrypted files</CardDescription>
                                </div>
                                <div>
                                    <input type="file" onChange={handleUpload} className="hidden" id="mainFileUpload" />
                                    <Button asChild className="bg-black text-white hover:bg-black/90">
                                        <label htmlFor="mainFileUpload" className="cursor-pointer">
                                            <Upload className="w-4 h-4 mr-2" />
                                            Upload New File
                                        </label>
                                    </Button>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs text-black uppercase bg-gray-50 border-b">
                                        <tr>
                                            <th className="px-6 py-4 font-medium">Name</th>
                                            <th className="px-6 py-4 font-medium">Type</th>
                                            <th className="px-6 py-4 font-medium">Size</th>
                                            <th className="px-6 py-4 font-medium text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {files.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="px-6 py-8 text-center text-black">
                                                    <div className="flex flex-col items-center justify-center gap-2">
                                                        <FileText className="w-8 h-8 text-black" />
                                                        <p>No encrypted files found.</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        {files.map(file => (
                                            <tr key={file.id} className="bg-white hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 font-medium text-black flex items-center gap-3">
                                                    <FileText className="w-4 h-4 text-black" />
                                                    {file.name}
                                                </td>
                                                <td className="px-6 py-4 text-black">{file.type}</td>
                                                <td className="px-6 py-4 text-black">{(file.size / 1024).toFixed(1)} KB</td>
                                                <td className="px-6 py-4 text-right">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handlePreview(file)}
                                                        className="text-xs"
                                                    >
                                                        Decrypt & View
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>

                    {previewUrl && previewFile && (
                        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                            <Card className="w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
                                <CardHeader className="flex flex-row justify-between items-center border-b px-6 py-4 bg-white">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Shield className="w-5 h-5 text-green-600" />
                                        {previewFile.name}
                                    </CardTitle>
                                    <Button variant="destructive" size="sm" onClick={closePreview}>
                                        Close
                                    </Button>
                                </CardHeader>
                                <CardContent className="flex-1 overflow-auto bg-gray-100 p-0 flex items-center justify-center min-h-[50vh]">
                                    {previewFile.type.startsWith("image/") ? (
                                        <img src={previewUrl} alt="Decrypted" className="max-w-full max-h-full object-contain p-4" />
                                    ) : (
                                        <iframe src={previewUrl} className="w-full h-full min-h-[60vh] bg-white" />
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>
            </main>
        </SidebarProvider>
    );
}
