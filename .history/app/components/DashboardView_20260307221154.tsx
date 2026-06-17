import React from "react";
import { FileMetadata } from "../lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../lib/ui/card";
import { SidebarProvider, SidebarTrigger } from "../lib/ui/sidebar";
import { Upload, FileText, Shield, Trash2 } from "lucide-react";
import { AppSidebar } from "./AppSidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/lib/ui/tabs";
import { File, Image, Video, Folder } from "lucide-react";

/* ── Shared button style helpers ── */
const btnBase: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
    fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.22em',
    textTransform: 'uppercase', cursor: 'pointer',
    border: '1px solid #000', borderRadius: '2px',
    transition: 'background 0.18s, color 0.18s',
};
const btnBlack: React.CSSProperties = { ...btnBase, background: '#000', color: '#fff', padding: '0.5rem 1.1rem' };
const btnOutline: React.CSSProperties = { ...btnBase, background: '#fff', color: '#000', padding: '0.5rem 1.1rem' };
const btnRed: React.CSSProperties = { ...btnBase, background: '#dc2626', color: '#fff', border: '1px solid #dc2626', padding: '0.5rem 1.1rem' };
const onEnterBlack = (e: React.MouseEvent<HTMLButtonElement | HTMLLabelElement>) => {
    const el = e.currentTarget as HTMLElement; el.style.background = '#fff'; el.style.color = '#000';
};
const onLeaveBlack = (e: React.MouseEvent<HTMLButtonElement | HTMLLabelElement>) => {
    const el = e.currentTarget as HTMLElement; el.style.background = '#000'; el.style.color = '#fff';
};
const onEnterOutline = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = e.currentTarget as HTMLElement; el.style.background = '#000'; el.style.color = '#fff';
};
const onLeaveOutline = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = e.currentTarget as HTMLElement; el.style.background = '#fff'; el.style.color = '#000';
};
const onEnterRed = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = e.currentTarget as HTMLElement; el.style.background = '#fff'; el.style.color = '#dc2626';
};
const onLeaveRed = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = e.currentTarget as HTMLElement; el.style.background = '#dc2626'; el.style.color = '#fff';
};

const fileTypeCategories = {
    'image': ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
    'video': ['video/mp4', 'video/webm', 'video/ogg'],
    'document': [
        'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'text/plain', 'text/csv', 'text/html'
    ],
};

const getFileCategory = (fileType: string): 'image' | 'video' | 'document' | 'other' => {
    if (fileTypeCategories.image.some(t => fileType.startsWith(t))) return 'image';
    if (fileTypeCategories.video.some(t => fileType.startsWith(t))) return 'video';
    if (fileTypeCategories.document.some(t => fileType.startsWith(t))) return 'document';
    return 'other';
};

type DashboardViewProps = {
    email: string;
    status: string;
    files: FileMetadata[];
    handleUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handlePreview: (fileMeta: FileMetadata) => void;
    handleDelete: (fileMeta: FileMetadata) => void;
    previewUrl: string | null;
    previewFile: FileMetadata | null;
    closePreview: () => void;
    handleLogout: () => void;
    storageUsed: number;
};

/**
 * Renders the main dashboard view for the crypto-store application.
 * 
 * Displays a sidebar navigation, user welcome message, file management interface,
 * and a preview modal for decrypted files. Users can upload, preview, and delete
 * encrypted files from this component.
 * 
 * @param {DashboardViewProps} props - The component props
 * @param {string} props.email - The user's email address displayed in the welcome message
 * @param {string} [props.status] - Optional status message displayed at the top of the dashboard
 * @param {Array<FileData>} props.files - Array of encrypted files to display in the table
 * @param {(event: React.ChangeEvent<HTMLInputElement>) => void} props.handleUpload - Callback handler for file upload
 * @param {(file: FileData) => void} props.handlePreview - Callback handler to decrypt and preview a file
 * @param {(file: FileData) => void} props.handleDelete - Callback handler to delete a file
 * @param {string} [props.previewUrl] - Data URL of the decrypted file for preview display
 * @param {FileData} [props.previewFile] - The file object currently being previewed
 * @param {() => void} props.closePreview - Callback handler to close the preview modal
 * @param {() => void} props.handleLogout - Callback handler for user logout
 * 
 * @returns {JSX.Element} The rendered dashboard view with sidebar, file table, and preview modal
 */
export function DashboardView({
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
}: DashboardViewProps) {
    const [activeTab, setActiveTab] = React.useState("all");

    const filteredFiles = React.useMemo(() => {
        if (activeTab === "all") return files;
        return files.filter(file => getFileCategory(file.type) === activeTab);
    }, [files, activeTab]);

    return (
        <SidebarProvider>
            <AppSidebar activePage="dashboard" />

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
                        <div
                            className="p-4 rounded-md text-sm border flex items-center gap-2"
                            style={{
                                background: status.startsWith('❌') || status.startsWith('⚠️') ? '#fef2f2' : status.startsWith('✅') ? '#f0fdf4' : '#eff6ff',
                                borderColor: status.startsWith('❌') || status.startsWith('⚠️') ? '#dc2626' : status.startsWith('✅') ? '#16a34a' : '#93c5fd',
                                color: status.startsWith('❌') || status.startsWith('⚠️') ? '#dc2626' : status.startsWith('✅') ? '#16a34a' : '#1e40af',
                            }}
                        >
                            <Shield className="w-4 h-4 shrink-0" />
                            {status}
                        </div>
                    )}

                    <Tabs defaultValue="all" onValueChange={setActiveTab}>
                        <div className="flex justify-between items-center mb-4">
                            <TabsList>
                                <TabsTrigger value="all" className="flex items-center gap-2">
                                    <File className="w-4 h-4" /> All Files
                                </TabsTrigger>
                                <TabsTrigger value="image" className="flex items-center gap-2">
                                    <Image className="w-4 h-4" /> Photos
                                </TabsTrigger>
                                <TabsTrigger value="video" className="flex items-center gap-2">
                                    <Video className="w-4 h-4" /> Videos
                                </TabsTrigger>
                                <TabsTrigger value="document" className="flex items-center gap-2">
                                    <FileText className="w-4 h-4" /> Documents
                                </TabsTrigger>
                                <TabsTrigger value="other" className="flex items-center gap-2">
                                    <Folder className="w-4 h-4" /> Other
                                </TabsTrigger>
                            </TabsList>
                            <div>
                                <input type="file" onChange={handleUpload} className="hidden" id="mainFileUpload" />
                                <label
                                    htmlFor="mainFileUpload"
                                    style={btnBlack}
                                    onMouseEnter={onEnterBlack}
                                    onMouseLeave={onLeaveBlack}
                                >
                                    <Upload className="w-3.5 h-3.5" />
                                    Upload New File
                                </label>
                            </div>
                        </div>

                        <TabsContent value={activeTab}>
                            <Card className="overflow-hidden">
                                <CardHeader className="bg-white border-b px-6 py-4">
                                    <CardTitle className="text-lg">
                                        {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Files
                                    </CardTitle>
                                    <CardDescription>
                                        {filteredFiles.length} file(s) in this category.
                                    </CardDescription>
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
                                                {filteredFiles.length === 0 && (
                                                    <tr>
                                                        <td colSpan={4} className="px-6 py-8 text-center text-black">
                                                            <div className="flex flex-col items-center justify-center gap-2">
                                                                <FileText className="w-8 h-8 text-black" />
                                                                <p>No encrypted files found in this category.</p>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )}
                                                {filteredFiles.map(file => (
                                                    <tr key={file.id} className="bg-white hover:bg-gray-50 transition-colors">
                                                        <td className="px-6 py-4 font-medium text-black flex items-center gap-3">
                                                            <FileText className="w-4 h-4 text-black" />
                                                            {file.name}
                                                        </td>
                                                        <td className="px-6 py-4 text-black">{file.type}</td>
                                                        <td className="px-6 py-4 text-black">{(file.size / 1024).toFixed(1)} KB</td>
                                                        <td className="px-6 py-4 text-right">
                                                            <div className="flex items-center justify-end gap-2">
                                                                <button
                                                                    style={btnOutline}
                                                                    onClick={() => handlePreview(file)}
                                                                    onMouseEnter={onEnterOutline}
                                                                    onMouseLeave={onLeaveOutline}
                                                                >
                                                                    Decrypt &amp; View
                                                                </button>
                                                                <button
                                                                    style={btnRed}
                                                                    onClick={() => handleDelete(file)}
                                                                    onMouseEnter={onEnterRed}
                                                                    onMouseLeave={onLeaveRed}
                                                                >
                                                                    <Trash2 className="w-3 h-3" />
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>

                    {previewUrl && previewFile && (
                        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                            <Card className="w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
                                <CardHeader className="flex flex-row justify-between items-center border-b px-6 py-4 bg-white">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Shield className="w-5 h-5 text-green-600" />
                                        {previewFile.name}
                                    </CardTitle>
                                    <button
                                        style={btnBlack}
                                        onClick={closePreview}
                                        onMouseEnter={onEnterBlack}
                                        onMouseLeave={onLeaveBlack}
                                    >
                                        Close
                                    </button>
                                </CardHeader>
                                <CardContent className="flex-1 overflow-auto bg-gray-100 p-0 flex items-center justify-center min-h-[50vh]">
                                    {previewFile.type.startsWith("image/") ? (
                                        <img src={previewUrl} alt="Decrypted" className="max-w-full max-h-full object-contain p-4" />
                                    ) : previewFile.type.startsWith("video/") ? (
                                        // eslint-disable-next-line jsx-a11y/media-has-caption
                                        <video
                                            src={previewUrl}
                                            controls
                                            className="w-full max-h-[70vh] bg-black"
                                        />
                                    ) : previewFile.type === "application/pdf" ? (
                                        <iframe
                                            src={previewUrl}
                                            title={previewFile.name}
                                            className="w-full h-full min-h-[65vh] bg-white border-0"
                                        />
                                    ) : previewFile.type.startsWith("text/") ? (
                                        <iframe
                                            src={previewUrl}
                                            title={previewFile.name}
                                            className="w-full h-full min-h-[65vh] bg-white border-0 font-mono text-sm"
                                        />
                                    ) : (
                                        // Unknown / binary type — offer a download
                                        <div className="flex flex-col items-center gap-4 p-8 text-center">
                                            <FileText className="w-12 h-12 text-gray-400" />
                                            <p className="text-sm text-gray-600">
                                                Preview not available for <span className="font-medium">{previewFile.type || "this file type"}</span>.
                                            </p>
                                            <a
                                                href={previewUrl}
                                                download={previewFile.name}
                                                className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white text-sm rounded hover:bg-black/80 transition-colors"
                                            >
                                                Download to view
                                            </a>
                                        </div>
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
