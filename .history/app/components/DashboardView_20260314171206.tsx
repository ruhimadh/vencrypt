import React from "react";
import { FileMetadata } from "../lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../lib/ui/card";
import { SidebarProvider, Sidebar, SidebarTrigger, SidebarMain, AppSidebar } from "./Sidebar";
import { Upload, FileText, Shield, Trash2, MoreVertical } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../lib/ui/tabs";
import { Button } from "../lib/ui/button";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "../lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "../lib/ui/avatar";
import { Bell, MessageSquare } from "lucide-react";

/* ── Shared button style helpers ── */
const btnBase: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
    fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.22em',
    textTransform: 'uppercase', cursor: 'pointer',
    border: '1px solid #E5E7EB', borderRadius: '2px',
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

const FileCard = ({ file, handlePreview, handleDelete }: { file: FileMetadata, handlePreview: (file: FileMetadata) => void, handleDelete: (file: FileMetadata) => void }) => {
    const [menuOpen, setMenuOpen] = React.useState(false);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3 }}
            className="relative group"
        >
            <Card className="overflow-hidden bg-background/50 backdrop-blur-sm border-white/10">
                <CardContent className="p-0">
                    <div className="aspect-video flex items-center justify-center bg-muted/30 relative">
                        <FileText className="w-12 h-12 text-black" />
                        {/* Three-dot menu button */}
                        <div className="absolute top-2 right-2">
                            <button
                                onClick={() => setMenuOpen(!menuOpen)}
                                className="p-2 rounded-full bg-black/40 hover:bg-black/60 transition-colors"
                            >
                                <MoreVertical className="w-4 h-4 text-white" />
                            </button>
                            {/* Dropdown menu */}
                            {menuOpen && (
                                <div className="absolute top-10 right-0 bg-white rounded-md shadow-lg z-50 min-w-[140px] border border-gray-200">
                                    <button
                                        onClick={() => {
                                            handlePreview(file);
                                            setMenuOpen(false);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition-colors border-b border-gray-100 flex items-center gap-2"
                                    >
                                        <Shield className="w-4 h-4" />
                                        Decrypt
                                    </button>
                                    <button
                                        onClick={() => {
                                            handleDelete(file);
                                            setMenuOpen(false);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        Delete
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </CardContent>
                <CardHeader className="p-4">
                    <CardTitle className="text-sm font-medium truncate">{file.name}</CardTitle>
                    <CardDescription className="text-xs text-muted-foreground">
                        {(file.size / 1024).toFixed(1)} KB
                    </CardDescription>
                </CardHeader>
            </Card>
        </motion.div>
    )
}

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

    const photoFiles = files.filter(file => file.type.startsWith('image/'));
    const videoFiles = files.filter(file => file.type.startsWith('video/'));
    const docFiles = files.filter(file =>
        file.type === 'application/pdf' ||
        file.type === 'application/msword' ||
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        file.type.startsWith('text/')
    );
    const otherFiles = files.filter(file =>
        !file.type.startsWith('image/') &&
        !file.type.startsWith('video/') &&
        file.type !== 'application/pdf' &&
        file.type !== 'application/msword' &&
        file.type !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' &&
        !file.type.startsWith('text/')
    );

    const renderFileGrid = (filesToRender: FileMetadata[]) => (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {filesToRender.length === 0 ? (
                <div className="col-span-full text-center py-12">
                    <FileText className="w-12 h-12 mx-auto text-black" />
                    <p className="mt-4 text-muted-foreground">No encrypted files found in this category.</p>
                </div>
            ) : (
                filesToRender.map(file => (
                    <FileCard key={file.id} file={file} handlePreview={handlePreview} handleDelete={handleDelete} />
                ))
            )}
        </div>
    );

    return (
        <SidebarProvider>
            <Sidebar>
                <AppSidebar activePage="dashboard" />
            </Sidebar>
            <SidebarMain>
                <div className="flex flex-col h-full">
                    {/* Header */}
                    <header className="flex items-center justify-between pb-6">
                        <div className="flex items-center gap-4">
                            <SidebarTrigger />
                            <h1 className="text-xl font-semibold">Dashboard</h1>
                        </div>
                    </header>

                    {/* Main Content */}
                    <main className="flex-1  space-y-6">

                        {status && (
                            <div
                                className={cn(
                                    "p-4 rounded-md text-sm border flex items-center gap-2 backdrop-blur-sm",
                                    status.startsWith('❌') || status.startsWith('⚠️') ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                                        status.startsWith('✅') ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                                            'bg-blue-500/10 border-blue-500/20 text-blue-400'
                                )}
                            >
                                <Shield className="w-4 h-4 shrink-0" />
                                {status}
                            </div>
                        )}

                        <Tabs defaultValue="all" className="space-y-6">
                            <TabsList>
                                <TabsTrigger value="all">All</TabsTrigger>
                                <TabsTrigger value="photos">Photos</TabsTrigger>
                                <TabsTrigger value="videos">Videos</TabsTrigger>
                                <TabsTrigger value="documents">Documents</TabsTrigger>
                            </TabsList>
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={/* some key based on active tab */ "all"}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <TabsContent value="all">
                                        {renderFileGrid(files)}
                                    </TabsContent>
                                    <TabsContent value="photos">
                                        {renderFileGrid(photoFiles)}
                                    </TabsContent>
                                    <TabsContent value="videos">
                                        {renderFileGrid(videoFiles)}
                                    </TabsContent>
                                    <TabsContent value="documents">
                                        {renderFileGrid(docFiles)}
                                    </TabsContent>
                                    <TabsContent value="others">
                                        {renderFileGrid(otherFiles)}
                                    </TabsContent>
                                </motion.div>
                            </AnimatePresence>
                        </Tabs>
                    </main>
                </div>

                {previewUrl && previewFile && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                        <Card className="w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
                            <CardHeader className="flex flex-row justify-between items-center border-b px-6 py-4 bg-white">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Shield className="w-5 h-5 text-green-600" />
                                    {previewFile.name}
                                </CardTitle>
                                <Button
                                    style={btnBlack}
                                    onClick={closePreview}
                                    onMouseEnter={onEnterBlack}
                                    onMouseLeave={onLeaveBlack}
                                >
                                    Close
                                </Button>
                            </CardHeader>
                            <CardContent className="flex-1 overflow-auto bg-gray-900/50 p-0 flex items-center justify-center min-h-[50vh]">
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
                                            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm rounded hover:bg-primary/80 transition-colors"
                                        >
                                            Download to view
                                        </a>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                )}
            </SidebarMain>
        </SidebarProvider>
    );
}
