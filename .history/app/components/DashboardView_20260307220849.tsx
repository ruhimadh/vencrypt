import React from "react";
import { FileMetadata } from "../lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../lib/ui/card";
import { SidebarProvider, SidebarTrigger } from "../lib/ui/sidebar";
import { Upload, FileText, Shield, Trash2 } from "lucide-react";
import { AppSidebar } from "./AppSidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../lib/ui/tabs";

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
                        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4" role="alert">
                            <p className="font-bold">Status</p>
                            <p>{status}</p>
                        </div>
                    )}

                    <Tabs defaultValue="files">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="encrypt">Encrypt</TabsTrigger>
                            <TabsTrigger value="decrypt">Decrypt</TabsTrigger>
                            <TabsTrigger value="files">Files</TabsTrigger>
                        </TabsList>
                        <TabsContent value="encrypt">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Encrypt & Upload File</CardTitle>
                                    <CardDescription>
                                        Choose a file to encrypt and upload to your secure storage.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex flex-col items-center justify-center space-y-2 p-8 border-2 border-dashed border-gray-300 rounded-lg">
                                        <Upload className="w-12 h-12 text-gray-400" />
                                        <p className="text-sm text-gray-500">Drag and drop a file or click to upload</p>
                                        <label
                                            htmlFor="file-upload"
                                            style={btnBlack}
                                            onMouseEnter={onEnterBlack}
                                            onMouseLeave={onLeaveBlack}
                                            className="mt-4"
                                        >
                                            <Upload className="w-4 h-4 mr-2" />
                                            Upload File
                                        </label>
                                        <input
                                            id="file-upload"
                                            type="file"
                                            className="hidden"
                                            onChange={handleUpload}
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                        <TabsContent value="decrypt">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Decrypt File</CardTitle>
                                    <CardDescription>
                                        Select a file from your list to decrypt and preview.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p>Select a file from the "Files" tab to decrypt.</p>
                                </CardContent>
                            </Card>
                        </TabsContent>
                        <TabsContent value="files">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Your Encrypted Files</CardTitle>
                                    <CardDescription>
                                        Manage your securely stored files.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {files.map((file) => (
                                            <div key={file.id} className="flex items-center justify-between p-2 border rounded-md">
                                                <div className="flex items-center gap-3">
                                                    <FileText className="w-5 h-5 text-gray-500" />
                                                    <span className="font-medium">{file.name}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => handlePreview(file)}
                                                        style={btnOutline}
                                                        onMouseEnter={onEnterOutline}
                                                        onMouseLeave={onLeaveOutline}
                                                        title="Decrypt and Preview"
                                                    >
                                                        <Shield className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(file)}
                                                        style={btnRed}
                                                        onMouseEnter={onEnterRed}
                                                        onMouseLeave={onLeaveRed}
                                                        title="Delete File"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {files.length === 0 && (
                                        <div className="text-center text-gray-500 py-8">
                                            You have no files stored.
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>

                {previewUrl && previewFile && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-lg shadow-xl max-w-4xl w-full">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-bold">Preview: {previewFile.name}</h2>
                                <button onClick={closePreview} className="text-gray-500 hover:text-gray-800">&times;</button>
                            </div>
                            <div className="border rounded-lg overflow-hidden">
                                <iframe src={previewUrl} className="w-full h-[70vh]" title="File Preview" />
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </SidebarProvider>
    );
}
