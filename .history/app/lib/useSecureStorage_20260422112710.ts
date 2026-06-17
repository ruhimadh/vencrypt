import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "./supabase";
import { deriveMasterKey, exportMasterKey, importMasterKey, encryptData, decryptData, hashPasswordForNet } from "./crypto";
import { FileMetadata, SecureNote } from "./types";
import { toastSuccess, toastError, toastInfo } from './toast-store';
import { toast } from 'sonner';

const SESSION_KEY = "ss_enc_key";
const SESSION_EMAIL = "ss_email";

export function useSecureStorage() {
    const router = useRouter();
    // --- STATE ---
    const [savedKit, setSavedKit] = useState(false);
    const [isRestoring, setIsRestoring] = useState(true);

    // Auth State
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [masterKey, setMasterKey] = useState<CryptoKey | null>(null);

    // Data State (Decrypted Catalog)
    const [files, setFiles] = useState<FileMetadata[]>([]);
    const [notes, setNotes] = useState<SecureNote[]>([]);
    const [isSignUp, setIsSignUp] = useState(false); // Toggle between Login/Signup
    const [status, setStatus] = useState(""); // General purpose status message

    // Preview State
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [previewFile, setPreviewFile] = useState<FileMetadata | null>(null);

    const [recoveryMode, setRecoveryMode] = useState(false);
    const [storageUsed, setStorageUsed] = useState<number>(0);

    const syncAuthCookies = async (accessToken: string, refreshToken: string) => {
        await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ accessToken, refreshToken }),
        });
    };

    const clearAuthCookies = async () => {
        await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'include',
        });
    };

    // --- SESSION RESTORE ON MOUNT (F5 / Refresh) ---
    useEffect(() => {
        const restoreSession = async () => {
            try {
                const storedKey = sessionStorage.getItem(SESSION_KEY);
                const storedEmail = sessionStorage.getItem(SESSION_EMAIL);
                if (storedKey && storedEmail) {
                    // Verify supabase still has a valid session
                    const { data: { session } } = await supabase.auth.getSession();
                    if (session) {
                        await syncAuthCookies(session.access_token, session.refresh_token);
                        const key = await importMasterKey(storedKey);
                        setMasterKey(key);
                        setEmail(storedEmail);
                        await loadCatalog(key);
                        // Stay on (or navigate to) dashboard without showing login
                        router.replace("/dashboard");
                    } else {
                        // Supabase session expired — clear stale storage
                        sessionStorage.removeItem(SESSION_KEY);
                        sessionStorage.removeItem(SESSION_EMAIL);
                        await clearAuthCookies();
                    }
                }
            } catch (e) {
                console.error("Session restore failed:", e);
                sessionStorage.removeItem(SESSION_KEY);
                sessionStorage.removeItem(SESSION_EMAIL);
                await clearAuthCookies();
            } finally {
                setIsRestoring(false);
            }
        };
        restoreSession();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // --- 1. AUTHENTICATION (Clean Version) ---
    const handleAuth = async () => {
        const toastId = toast.loading("Processing...");

        // Validation
        if (password.length < 6) {
            toast.error("Password must be at least 6 characters", { id: toastId });
            return;
        }

        try {
            const netPassword = await hashPasswordForNet(password);
            let userResponse;

            if (isSignUp) {
                // Mode: SIGN UP
                toast.loading("Creating account...", { id: toastId });
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password: netPassword,
                });
                if (error) throw error;
                userResponse = data.user;

                if (data.user && !data.session) {
                    toast.success("Account created! Please check your email.", { id: toastId });
                    return;
                }
            } else {
                // Mode: LOGIN
                toast.loading("Signing in...", { id: toastId });
                const { data, error } = await supabase.auth.signInWithPassword({
                    email,
                    password: netPassword,
                });
                if (error) throw error;
                userResponse = data.user;
                if (data.session) {
                    await syncAuthCookies(data.session.access_token, data.session.refresh_token);
                }
            }

            if (!userResponse) throw new Error("Auth failed");

            // Common Logic: Derive Key & Load Data
            toast.loading("Deriving encryption keys...", { id: toastId });
            const key = await deriveMasterKey(userResponse.id, password);
            setMasterKey(key);

            // Persist key to sessionStorage for F5-safe session restore
            const keyBase64 = await exportMasterKey(key);
            sessionStorage.setItem(SESSION_KEY, keyBase64);
            sessionStorage.setItem(SESSION_EMAIL, email);

            await loadCatalog(key, toastId); // Pass toastId to update it

            if (isSignUp) {
                toast.success("Account created! Preparing your emergency kit.", { id: toastId });
                router.push("/emergency-kit");
            } else {
                toast.success("Login successful!", { id: toastId });
                router.push("/dashboard");
                setPassword("");
            }

        } catch (e: any) {
            console.error(e);
            toast.error(e.message, { id: toastId });
        }
    };
    // We've removed the toast from here to make it feel faster.
    const loadCatalog = async (key: CryptoKey, toastId?: string | number) => {
        // We've removed the toast from here to make it feel faster.
        // The calling function will show the final status.

        const { data: rows, error } = await supabase
            .from('encrypted_files')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error(error);
            return;
        }
        // Ask Supabase for total storage used by this user
        const { data: totalBytes, error: rpcError } = await supabase.rpc('get_my_storage_used');
        if (!rpcError && totalBytes != null) {
            setStorageUsed(Number(totalBytes));
        }

        const decryptedFiles = await Promise.all(rows.map(async (row) => {
            try {
                const nameBytes = Uint8Array.from(atob(row.encrypted_name), c => c.charCodeAt(0));
                const typeBytes = Uint8Array.from(atob(row.encrypted_type), c => c.charCodeAt(0));

                const decName = new TextDecoder().decode(await decryptData(key, nameBytes));
                const decType = new TextDecoder().decode(await decryptData(key, typeBytes));

                return {
                    id: row.id,
                    name: decName,
                    type: decType,
                    size: row.file_size, // This is the REAL size from DB
                    timestamp: new Date(row.created_at).getTime(),
                    path: row.storage_path,
                    chunk_count: row.chunk_count || 1 // Track chunk count (default 1 for old files)
                };
            } catch (e) {
                return {
                    id: row.id, name: "⚠️ Error", type: "unknown",
                    size: 0, timestamp: 0, path: "", chunk_count: 1
                };
            }
        }));

        setFiles(decryptedFiles);

        // LOAD NOTES
        await loadNotes(key);
    };

    // --- LOAD NOTES ---
    const loadNotes = async (key: CryptoKey) => {
        try {
            const { data: rows, error } = await supabase
                .from('notes')
                .select('*')
                .order('updated_at', { ascending: false });

            if (error) {
                console.error("Error loading notes:", error);
                return;
            }

            const decryptedNotes = await Promise.all(rows.map(async (row) => {
                try {
                    const titleBytes = Uint8Array.from(atob(row.title_encrypted), c => c.charCodeAt(0));
                    const contentBytes = Uint8Array.from(atob(row.content_encrypted), c => c.charCodeAt(0));

                    const decTitle = new TextDecoder().decode(await decryptData(key, titleBytes));
                    const decContent = new TextDecoder().decode(await decryptData(key, contentBytes));

                    return {
                        id: row.id,
                        title: decTitle,
                        content: decContent,
                        color: row.color,
                        labels: Array.isArray(row.labels) ? row.labels : [],
                        is_pinned: row.is_pinned,
                        is_archived: row.is_archived,
                        created_at: new Date(row.created_at).getTime(),
                        updated_at: new Date(row.updated_at).getTime(),
                    };
                } catch (e) {
                    console.error("Error decrypting note:", e);
                    return {
                        id: row.id,
                        title: "⚠️ Error",
                        content: "Could not decrypt note",
                        color: 'white' as const,
                        labels: [],
                        is_pinned: false,
                        is_archived: false,
                        created_at: 0,
                        updated_at: 0,
                    };
                }
            }));

            setNotes(decryptedNotes);
        } catch (err) {
            console.error("Failed to load notes:", err);
        }
    };

    // --- 3. SECURE UPLOAD (With Chunked Support for Large Files) ---
    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0] || !masterKey) return;
        const file = e.target.files[0];
        toastInfo("Encrypting...");

        try {
            const user = (await supabase.auth.getUser()).data.user;
            if (!user) throw new Error("User not found");

            // --- PADDING LOGIC START ---
            // A. Calculate Padding
            const CHUNK_SIZE = 512 * 1024; // 512 KB chunks
            const originalSize = file.size;
            const paddedSize = Math.ceil(originalSize / CHUNK_SIZE) * CHUNK_SIZE;

            // Create a buffer with the new size
            const paddedBuffer = new Uint8Array(paddedSize);

            // 1. Copy the REAL file data into the buffer
            const fileBytes = new Uint8Array(await file.arrayBuffer());
            paddedBuffer.set(fileBytes, 0);

            // 2. Fill the empty space with RANDOM NOISE (Safe Loop Fix)
            if (paddedSize > originalSize) {
                const paddingLength = paddedSize - originalSize;
                const paddingBytes = new Uint8Array(paddingLength);

                // FIX: Loop through in 64KB chunks to avoid "QuotaExceededError"
                const MAX_RND_BYTES = 65536;
                for (let i = 0; i < paddingLength; i += MAX_RND_BYTES) {
                    const length = Math.min(MAX_RND_BYTES, paddingLength - i);
                    const chunk = paddingBytes.subarray(i, i + length);
                    crypto.getRandomValues(chunk);
                }

                paddedBuffer.set(paddingBytes, originalSize);
            }
            // --- PADDING LOGIC END ---

            // B. Encrypt the PADDED Buffer
            const encryptedBytes = await encryptData(masterKey, paddedBuffer);
            const encryptedBlob = new Blob([encryptedBytes as BlobPart], { type: 'application/octet-stream' });

            // C. Upload to Supabase Storage (with chunking for large files)
            const fileId = crypto.randomUUID();
            const filePath = `${user.id}/${fileId}.bin`;

            // Determine if we need chunked upload (files > 50MB)
            const MAX_SINGLE_UPLOAD = 50 * 1024 * 1024; // 50MB threshold
            const CHUNK_UPLOAD_SIZE = 25 * 1024 * 1024; // 25MB chunks for upload

            if (encryptedBlob.size > MAX_SINGLE_UPLOAD) {
                // Use chunked upload for large files
                toast.loading(`Uploading in chunks... 0%`);
                await uploadFileInChunks(encryptedBlob, filePath, CHUNK_UPLOAD_SIZE);
            } else {
                // Single upload for small files
                toast.loading("Uploading...");
                const { error: uploadError } = await supabase.storage
                    .from('user-files')
                    .upload(filePath, encryptedBlob);

                if (uploadError) throw uploadError;
            }

            // D. Encrypt Metadata
            const nameEnc = await encryptData(masterKey, new TextEncoder().encode(file.name));
            const typeEnc = await encryptData(masterKey, new TextEncoder().encode(file.type));

            // Calculate number of chunks for tracking
            const CHUNK_UPLOAD_SIZE = 25 * 1024 * 1024; // 25MB chunks for upload
            const totalChunks = encryptedBlob.size > (50 * 1024 * 1024) 
                ? Math.ceil(encryptedBlob.size / CHUNK_UPLOAD_SIZE)
                : 1;

            // E. Save Row to Table (with chunk count)
            const { error: dbError } = await supabase.from('encrypted_files').insert({
                id: fileId,
                user_id: user.id,
                encrypted_name: btoa(String.fromCharCode(...nameEnc)),
                encrypted_type: btoa(String.fromCharCode(...typeEnc)),
                file_size: originalSize, // Save REAL size
                storage_path: filePath,
                chunk_count: totalChunks // Track number of chunks
            });

            if (dbError) throw dbError;

            await loadCatalog(masterKey);
            toastSuccess("Upload Success");

        } catch (err: any) {
            console.error(err);
            toastError("Upload Failed: " + err.message);
        }
    };

    /**
     * Upload large files in chunks via API endpoint
     * Chunks are stored permanently and reconstructed on download
     */
    const uploadFileInChunks = async (
        blob: Blob,
        filePath: string,
        chunkSize: number
    ): Promise<void> => {
        // Get current auth token
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            throw new Error("User not authenticated");
        }

        const totalChunks = Math.ceil(blob.size / chunkSize);

        for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
            const start = chunkIndex * chunkSize;
            const end = Math.min(start + chunkSize, blob.size);
            const chunkBlob = blob.slice(start, end);

            const formData = new FormData();
            formData.append("fileData", chunkBlob);
            formData.append("filePath", filePath);
            formData.append("chunkIndex", chunkIndex.toString());
            formData.append("totalChunks", totalChunks.toString());

            const response = await fetch("/api/upload", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${session.access_token}`,
                },
                body: formData,
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(`Chunk ${chunkIndex + 1} failed: ${errData.error}`);
            }

            // Update progress
            const percent = Math.round(((chunkIndex + 1) / totalChunks) * 100);
            toast.loading(`Uploading... ${percent}%`);
        }

        toast.loading("Upload complete!");
    };

    // --- 4. SECURE PREVIEW (With Un-Padding) ---
    const handlePreview = async (fileMeta: FileMetadata) => {
        if (!masterKey) return;
        toastInfo(`Downloading & Decrypting ${fileMeta.name}...`);

        try {
            let encryptedBytes: Uint8Array;

            // Check if file is chunked (chunk_count > 1)
            const chunkCount = (fileMeta as any).chunk_count || 1;

            if (chunkCount > 1) {
                // A. Download all chunks and reconstruct
                const chunks: Uint8Array[] = [];
                for (let i = 0; i < chunkCount; i++) {
                    const chunkPath = `${fileMeta.path}.chunk_${i}_of_${chunkCount}`;
                    const { data: chunkData, error } = await supabase.storage
                        .from('user-files')
                        .download(chunkPath);

                    if (error) throw new Error(`Failed to download chunk ${i}: ${error.message}`);

                    const chunkBytes = await chunkData.arrayBuffer();
                    chunks.push(new Uint8Array(chunkBytes));
                    toastInfo(`Downloaded chunk ${i + 1} of ${chunkCount}...`);
                }

                // Reconstruct full file from chunks
                const totalSize = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
                encryptedBytes = new Uint8Array(totalSize);
                let offset = 0;
                for (const chunk of chunks) {
                    encryptedBytes.set(chunk, offset);
                    offset += chunk.length;
                }
            } else {
                // B. Download single file (not chunked)
                const { data, error } = await supabase.storage
                    .from('user-files')
                    .download(fileMeta.path);

                if (error) throw error;
                encryptedBytes = new Uint8Array(await data.arrayBuffer());
            }

            // C. Decrypt (Result is PADDED)
            const decryptedPaddedBytes = await decryptData(masterKey, encryptedBytes);

            // D. Remove Padding (Slice off the junk)
            // We use 'fileMeta.size' (from DB) to know where the real data ends
            const cleanBytes = decryptedPaddedBytes.slice(0, fileMeta.size);

            // E. Create Blob
            const blob = new Blob([cleanBytes], { type: fileMeta.type });
            const url = URL.createObjectURL(blob);

            setPreviewUrl(url);
            setPreviewFile(fileMeta);
            toastSuccess("File Decrypted for Viewing");

        } catch (err: any) {
            console.error(err);
            toastError("Decryption Failed: " + err.message);
        }
    };

    const closePreview = () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        setPreviewFile(null);
    };

    // --- 5. DELETE FILE ---
    const handleDelete = async (fileMeta: FileMetadata) => {
        if (!masterKey) return;
        toastInfo(`Deleting ${fileMeta.name}...`);

        try {
            const chunkCount = (fileMeta as any).chunk_count || 1;

            // A. Delete all chunks from Supabase Storage
            if (chunkCount > 1) {
                // Delete all chunk files
                const chunkPaths = Array.from({ length: chunkCount }, (_, i) =>
                    `${fileMeta.path}.chunk_${i}_of_${chunkCount}`
                );
                const { error: chunksError } = await supabase.storage
                    .from('user-files')
                    .remove(chunkPaths);

                if (chunksError) console.warn("Failed to delete chunks:", chunksError);
            } else {
                // Delete single file
                const { error: fileError } = await supabase.storage
                    .from('user-files')
                    .remove([fileMeta.path]);

                if (fileError) console.warn("Failed to delete file:", fileError);
            }

            // B. Delete metadata row from DB
            const { error: dbError } = await supabase
                .from('encrypted_files')
                .delete()
                .eq('id', fileMeta.id);

            if (dbError) throw dbError;

            // C. Update local state
            setFiles(prev => prev.filter(f => f.id !== fileMeta.id));
            toastSuccess("File deleted");
        } catch (err: any) {
            console.error(err);
            toastError("Delete failed: " + err.message);
        }
    };

    // --- LOGOUT: wipe memory + sessionStorage, sign out ---
    const handleLogout = async () => {
        sessionStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(SESSION_EMAIL);
        setMasterKey(null);
        setFiles([]);
        setNotes([]);
        setEmail("");
        setPassword("");
        await supabase.auth.signOut();
        await clearAuthCookies();
        router.push("/login");
    };

    // --- NOTES CRUD ---
    const createNote = async (title: string, content: string) => {
        if (!masterKey) return;

        try {
            const user = (await supabase.auth.getUser()).data.user;
            if (!user) throw new Error("User not found");

            const noteId = crypto.randomUUID();

            // Encrypt title and content
            const titleEnc = await encryptData(masterKey, new TextEncoder().encode(title));
            const contentEnc = await encryptData(masterKey, new TextEncoder().encode(content));

            let { error } = await supabase.from('notes').insert({
                id: noteId,
                user_id: user.id,
                title_encrypted: btoa(String.fromCharCode(...titleEnc)),
                content_encrypted: btoa(String.fromCharCode(...contentEnc)),
                color: 'white',
                labels: [],
                is_pinned: false,
                is_archived: false,
            });

            // Backward compatibility: old DB constraint may not include 'white' yet.
            if (error && String(error.message).toLowerCase().includes('check')) {
                const retry = await supabase.from('notes').insert({
                    id: noteId,
                    user_id: user.id,
                    title_encrypted: btoa(String.fromCharCode(...titleEnc)),
                    content_encrypted: btoa(String.fromCharCode(...contentEnc)),
                    color: 'yellow',
                    labels: [],
                    is_pinned: false,
                    is_archived: false,
                });
                error = retry.error;
            }

            if (error) throw error;

            const newNote: SecureNote = {
                id: noteId,
                title,
                content,
                color: 'white',
                labels: [],
                is_pinned: false,
                is_archived: false,
                created_at: Date.now(),
                updated_at: Date.now(),
            };

            setNotes(prev => [newNote, ...prev]);
            toastSuccess("Note created");
            return newNote;
        } catch (err: any) {
            console.error(err);
            toastError("Failed to create note: " + err.message);
        }
    };

    const updateNote = async (
        noteId: string,
        title: string,
        content: string,
        color: SecureNote['color'] = 'white',
        labels?: string[]
    ) => {
        if (!masterKey) return;

        try {
            const currentNote = notes.find(n => n.id === noteId);
            const nextLabels = labels ?? currentNote?.labels ?? [];

            // Encrypt title and content
            const titleEnc = await encryptData(masterKey, new TextEncoder().encode(title));
            const contentEnc = await encryptData(masterKey, new TextEncoder().encode(content));

            let { error } = await supabase
                .from('notes')
                .update({
                    title_encrypted: btoa(String.fromCharCode(...titleEnc)),
                    content_encrypted: btoa(String.fromCharCode(...contentEnc)),
                    color,
                    labels: nextLabels,
                    updated_at: new Date(),
                })
                .eq('id', noteId);

            // Backward compatibility: old DB constraint may not include 'white' yet.
            if (error && color === 'white' && String(error.message).toLowerCase().includes('check')) {
                const retry = await supabase
                    .from('notes')
                    .update({
                        title_encrypted: btoa(String.fromCharCode(...titleEnc)),
                        content_encrypted: btoa(String.fromCharCode(...contentEnc)),
                        color: 'yellow',
                        labels: nextLabels,
                        updated_at: new Date(),
                    })
                    .eq('id', noteId);
                error = retry.error;
            }

            if (error) throw error;

            setNotes(prev => prev.map(n =>
                n.id === noteId
                    ? { ...n, title, content, color, labels: nextLabels, updated_at: Date.now() }
                    : n
            ));
        } catch (err: any) {
            console.error(err);
            toastError("Failed to update note: " + err.message);
        }
    };

    const deleteNote = async (noteId: string) => {
        if (!masterKey) return;

        try {
            const { error } = await supabase
                .from('notes')
                .delete()
                .eq('id', noteId);

            if (error) throw error;

            setNotes(prev => prev.filter(n => n.id !== noteId));
            toastSuccess("Note deleted");
        } catch (err: any) {
            console.error(err);
            toastError("Failed to delete note: " + err.message);
        }
    };

    const togglePinNote = async (noteId: string, isPinned: boolean) => {
        if (!masterKey) return;

        const previousNotes = notes;
        setNotes(prev => prev.map(n =>
            n.id === noteId
                ? { ...n, is_pinned: isPinned, updated_at: Date.now() }
                : n
        ));

        try {
            const { error } = await supabase
                .from('notes')
                .update({ is_pinned: isPinned, updated_at: new Date() })
                .eq('id', noteId);

            if (error) throw error;
        } catch (err: any) {
            setNotes(previousNotes);
            console.error(err);
            toastError("Failed to pin note: " + err.message);
        }
    };

    const toggleArchiveNote = async (noteId: string, isArchived: boolean) => {
        if (!masterKey) return;

        const previousNotes = notes;
        setNotes(prev => prev.map(n =>
            n.id === noteId
                ? {
                    ...n,
                    is_archived: isArchived,
                    is_pinned: isArchived ? false : n.is_pinned,
                    updated_at: Date.now()
                }
                : n
        ));

        try {
            const updatePayload: { is_archived: boolean; updated_at: Date; is_pinned?: boolean } = {
                is_archived: isArchived,
                updated_at: new Date(),
            };
            if (isArchived) {
                updatePayload.is_pinned = false;
            }

            const { error } = await supabase
                .from('notes')
                .update(updatePayload)
                .eq('id', noteId);

            if (error) throw error;
        } catch (err: any) {
            setNotes(previousNotes);
            console.error(err);
            toastError("Failed to archive note: " + err.message);
        }
    };



    return {
        savedKit,
        setSavedKit,
        email,
        setEmail,
        password,
        setPassword,
        masterKey,
        files,
        notes,
        isSignUp,
        setIsSignUp,
        handleAuth,
        handleLogout,
        handleUpload,
        handlePreview,
        handleDelete,
        previewUrl,
        previewFile,
        closePreview,
        isRestoring,
        recoveryMode,
        setRecoveryMode,
        storageUsed,
        status,
        setStatus,
        createNote,
        updateNote,
        deleteNote,
        togglePinNote,
        toggleArchiveNote,

    };
}
