import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "./supabase";
import { deriveMasterKey, exportMasterKey, importMasterKey, encryptData, decryptData, hashPasswordForNet } from "./crypto";
import { FileMetadata } from "./types";
import { toastSuccess, toastError, toastInfo } from './toast-store';
import { toast } from 'sonner';

const SESSION_KEY = "ss_enc_key";
const SESSION_EMAIL = "ss_email";

// --- WORKER HELPER ---
const createWorker = (): Worker => {
    const workerCode = `
import { encryptData, decryptData } from './crypto';

self.onmessage = async (event) => {
  try {
    const { type, data, key } = event.data;
    const keyBytes = Uint8Array.from(atob(key), c => c.charCodeAt(0));
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'AES-GCM' },
      false,
      type === 'encrypt' ? ['encrypt'] : ['decrypt']
    );

    let result;
    if (type === 'encrypt') {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const cipherBuffer = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        cryptoKey,
        data
      );
      const combined = new Uint8Array(iv.length + cipherBuffer.byteLength);
      combined.set(iv, 0);
      combined.set(new Uint8Array(cipherBuffer), iv.length);
      result = combined;
    } else {
      const iv = data.slice(0, 12);
      const ciphertext = data.slice(12);
      result = new Uint8Array(await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        cryptoKey,
        ciphertext
      ));
    }

    self.postMessage({
      success: true,
      result: result.buffer,
    }, [result.buffer]);
  } catch (error) {
    self.postMessage({ success: false, error: error.message });
  }
};
    `;
    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    return new Worker(url);
};

const workerDecrypt = (worker: Worker, data: Uint8Array, keyBase64: string): Promise<Uint8Array> => {
    return new Promise((resolve, reject) => {
        const handler = (e: MessageEvent) => {
            worker.removeEventListener('message', handler);
            if (e.data.success) {
                resolve(new Uint8Array(e.data.result));
            } else {
                reject(new Error(e.data.error));
            }
        };
        worker.addEventListener('message', handler);
        worker.postMessage({ type: 'decrypt', data, key: keyBase64 }, [data.buffer]);
    });
};

export function useSecureStorage() {
    const router = useRouter();
    const workerRef = useRef<Worker | null>(null);
    
    // --- STATE ---
    const [savedKit, setSavedKit] = useState(false);
    const [isRestoring, setIsRestoring] = useState(true);

    // Auth State
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [masterKey, setMasterKey] = useState<CryptoKey | null>(null);

    // Data State (Decrypted Catalog)
    const [files, setFiles] = useState<FileMetadata[]>([]);
    const [isSignUp, setIsSignUp] = useState(false); // Toggle between Login/Signup
    const [status, setStatus] = useState(""); // General purpose status message

    // Preview State
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [previewFile, setPreviewFile] = useState<FileMetadata | null>(null);

    const [recoveryMode, setRecoveryMode] = useState(false);
    const [storageUsed, setStorageUsed] = useState<number>(0);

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
                    }
                }
            } catch (e) {
                console.error("Session restore failed:", e);
                sessionStorage.removeItem(SESSION_KEY);
                sessionStorage.removeItem(SESSION_EMAIL);
            } finally {
                setIsRestoring(false);
            }
        };
        restoreSession();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // --- INITIALIZE WORKER ON MOUNT ---
    useEffect(() => {
        workerRef.current = createWorker();
        return () => {
            if (workerRef.current) {
                workerRef.current.terminate();
            }
        };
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
                    path: row.storage_path
                };
            } catch (e) {
                return {
                    id: row.id, name: "⚠️ Error", type: "unknown",
                    size: 0, timestamp: 0, path: ""
                };
            }
        }));

        setFiles(decryptedFiles);
    };

    // --- 3. SECURE UPLOAD (Optimized with Worker & Chunked Processing) ---
    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0] || !masterKey || !workerRef.current) return;
        const file = e.target.files[0];
        const toastId = toast.loading("Encrypting & Uploading...");

        try {
            const user = (await supabase.auth.getUser()).data.user;
            if (!user) throw new Error("User not found");

            // --- PADDING LOGIC START ---
            const CHUNK_SIZE = 512 * 1024; // 512 KB chunks
            const originalSize = file.size;
            const paddedSize = Math.ceil(originalSize / CHUNK_SIZE) * CHUNK_SIZE;

            // A. Read file in chunks and apply padding
            toast.loading(`Processing file (0%)...`, { id: toastId });
            
            const reader = new FileReader();
            let fileBytes: Uint8Array;
            
            await new Promise((resolve, reject) => {
                reader.onload = () => {
                    fileBytes = new Uint8Array(reader.result as ArrayBuffer);
                    resolve(null);
                };
                reader.onerror = reject;
                reader.readAsArrayBuffer(file);
            });

            // B. Create padded buffer with random noise
            const paddedBuffer = new Uint8Array(paddedSize);
            paddedBuffer.set(fileBytes, 0);

            if (paddedSize > originalSize) {
                const paddingLength = paddedSize - originalSize;
                const MAX_RND_BYTES = 65536;
                for (let i = 0; i < paddingLength; i += MAX_RND_BYTES) {
                    const length = Math.min(MAX_RND_BYTES, paddingLength - i);
                    const chunk = paddedBuffer.subarray(originalSize + i, originalSize + i + length);
                    crypto.getRandomValues(chunk);
                    
                    const progress = Math.round(((originalSize + i) / paddedSize) * 50);
                    toast.loading(`Processing file (${progress}%)...`, { id: toastId });
                }
            }
            // --- PADDING LOGIC END ---

            // C. Encrypt using Worker (non-blocking)
            toast.loading("Encrypting (this won't freeze your UI)...", { id: toastId });
            const keyBase64 = await exportMasterKey(masterKey);
            const encryptedBlob = await workerEncrypt(workerRef.current, paddedBuffer, keyBase64);

            // D. Upload to Supabase Storage
            toast.loading("Uploading to server...", { id: toastId });
            const fileId = crypto.randomUUID();
            const filePath = `${user.id}/${fileId}.bin`;

            const { error: uploadError } = await supabase.storage
                .from('user-files')
                .upload(filePath, encryptedBlob);

            if (uploadError) throw uploadError;

            // E. Encrypt Metadata (using worker for consistency)
            toast.loading("Finalizing metadata...", { id: toastId });
            const nameBytes = new TextEncoder().encode(file.name);
            const typeBytes = new TextEncoder().encode(file.type);
            
            const nameEnc = await workerEncrypt(workerRef.current, nameBytes, keyBase64);
            const typeEnc = await workerEncrypt(workerRef.current, typeBytes, keyBase64);

            // F. Save Row to Table
            const { error: dbError } = await supabase.from('encrypted_files').insert({
                id: fileId,
                user_id: user.id,
                encrypted_name: btoa(String.fromCharCode(...nameEnc)),
                encrypted_type: btoa(String.fromCharCode(...typeEnc)),
                file_size: originalSize, // Save REAL size
                storage_path: filePath
            });

            if (dbError) throw dbError;

            await loadCatalog(masterKey);
            toast.success("Upload Success ✨", { id: toastId });

        } catch (err: any) {
            console.error(err);
            toast.error(`Upload Failed: ${err.message}`, { id: toastId });
        }
    };

    // --- 4. SECURE PREVIEW (Optimized with Worker & Un-Padding) ---
    const handlePreview = async (fileMeta: FileMetadata) => {
        if (!masterKey || !workerRef.current) return;
        const toastId = toast.loading(`Downloading & Decrypting ${fileMeta.name}...`);

        try {
            // A. Download from Supabase
            toast.loading("Downloading file...", { id: toastId });
            const { data, error } = await supabase.storage
                .from('user-files')
                .download(fileMeta.path);

            if (error) throw error;

            // B. Decrypt using Worker (non-blocking)
            toast.loading("Decrypting (this won't freeze your UI)...", { id: toastId });
            const encryptedBytes = new Uint8Array(await data.arrayBuffer());
            const keyBase64 = await exportMasterKey(masterKey);
            const decryptedPaddedBytes = await workerDecrypt(workerRef.current, encryptedBytes, keyBase64);

            // C. Remove Padding (Slice off the junk)
            // We use 'fileMeta.size' (from DB) to know where the real data ends
            const cleanBytes = decryptedPaddedBytes.slice(0, fileMeta.size);

            // D. Create Blob
            const blob = new Blob([cleanBytes], { type: fileMeta.type });
            const url = URL.createObjectURL(blob);

            setPreviewUrl(url);
            setPreviewFile(fileMeta);
            toast.success("File Decrypted for Viewing ✨", { id: toastId });

        } catch (err: any) {
            console.error(err);
            toast.error(`Decryption Failed: ${err.message}`, { id: toastId });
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
            // A. Delete from Supabase Storage
            const { error: storageError } = await supabase.storage
                .from('user-files')
                .remove([fileMeta.path]);

            if (storageError) throw storageError;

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
        setEmail("");
        setPassword("");
        await supabase.auth.signOut();
        router.push("/login");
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
    };
}
