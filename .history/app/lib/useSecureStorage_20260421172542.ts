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
                        color: 'yellow' as const,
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

    // --- 3. SECURE UPLOAD (Fixed Padding Limit) ---
    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0] || !masterKey) return;
        const file = e.target.files[0];
        toastInfo("Encrypting & Uploading...");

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
            const encryptedBlob = await encryptData(masterKey, paddedBuffer);

            // C. Upload to Supabase Storage
            const fileId = crypto.randomUUID();
            const filePath = `${user.id}/${fileId}.bin`;

            const { error: uploadError } = await supabase.storage
                .from('user-files')
                .upload(filePath, encryptedBlob);

            if (uploadError) throw uploadError;

            // D. Encrypt Metadata
            const nameEnc = await encryptData(masterKey, new TextEncoder().encode(file.name));
            const typeEnc = await encryptData(masterKey, new TextEncoder().encode(file.type));

            // E. Save Row to Table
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
            toastSuccess("Upload Success");

        } catch (err: any) {
            console.error(err);
            toastError("Upload Failed: " + err.message);
        }
    };

    // --- 4. SECURE PREVIEW (With Un-Padding) ---
    const handlePreview = async (fileMeta: FileMetadata) => {
        if (!masterKey) return;
        toastInfo(`Downloading & Decrypting ${fileMeta.name}...`);

        try {
            // A. Download from Supabase
            const { data, error } = await supabase.storage
                .from('user-files')
                .download(fileMeta.path);

            if (error) throw error;

            // B. Decrypt (Result is PADDED)
            const encryptedBytes = new Uint8Array(await data.arrayBuffer());
            const decryptedPaddedBytes = await decryptData(masterKey, encryptedBytes);

            // C. Remove Padding (Slice off the junk)
            // We use 'fileMeta.size' (from DB) to know where the real data ends
            const cleanBytes = decryptedPaddedBytes.slice(0, fileMeta.size);

            // D. Create Blob
            const blob = new Blob([cleanBytes], { type: fileMeta.type });
            const url = URL.createObjectURL(blob);

            setPreviewUrl(url);
            setPreviewFile(fileMeta);
            toastSuccess("File Decrypted for Viewing");

        } catch (err: any) {
            console.error(err);
            toastError("Decryption Failed");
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
        setNotes([]);
        setEmail("");
        setPassword("");
        await supabase.auth.signOut();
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

            const { error } = await supabase.from('notes').insert({
                id: noteId,
                user_id: user.id,
                title_encrypted: btoa(String.fromCharCode(...titleEnc)),
                content_encrypted: btoa(String.fromCharCode(...contentEnc)),
                color: 'yellow',
                is_pinned: false,
                is_archived: false,
            });

            if (error) throw error;

            const newNote: SecureNote = {
                id: noteId,
                title,
                content,
                color: 'yellow',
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

    const updateNote = async (noteId: string, title: string, content: string, color: SecureNote['color'] = 'yellow') => {
        if (!masterKey) return;

        try {
            // Encrypt title and content
            const titleEnc = await encryptData(masterKey, new TextEncoder().encode(title));
            const contentEnc = await encryptData(masterKey, new TextEncoder().encode(content));

            const { error } = await supabase
                .from('notes')
                .update({
                    title_encrypted: btoa(String.fromCharCode(...titleEnc)),
                    content_encrypted: btoa(String.fromCharCode(...contentEnc)),
                    color,
                    updated_at: new Date(),
                })
                .eq('id', noteId);

            if (error) throw error;

            setNotes(prev => prev.map(n =>
                n.id === noteId
                    ? { ...n, title, content, color, updated_at: Date.now() }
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

        try {
            const { error } = await supabase
                .from('notes')
                .update({ is_pinned: isPinned, updated_at: new Date() })
                .eq('id', noteId);

            if (error) throw error;

            setNotes(prev => prev.map(n =>
                n.id === noteId
                    ? { ...n, is_pinned: isPinned, updated_at: Date.now() }
                    : n
            ));
        } catch (err: any) {
            console.error(err);
            toastError("Failed to pin note: " + err.message);
        }
    };

    const toggleArchiveNote = async (noteId: string, isArchived: boolean) => {
        if (!masterKey) return;

        try {
            const { error } = await supabase
                .from('notes')
                .update({ is_archived: isArchived, updated_at: new Date() })
                .eq('id', noteId);

            if (error) throw error;

            setNotes(prev => prev.map(n =>
                n.id === noteId
                    ? { ...n, is_archived: isArchived, updated_at: Date.now() }
                    : n
            ));
        } catch (err: any) {
            console.error(err);
            toastError("Failed to archive note: " + err.message);
        }
    };

    // --- CREATE TEST NOTES ---
    const createTestNotes = async () => {
        if (!masterKey) {
            toastError("Encryption key not loaded");
            return;
        }

        const colors: SecureNote['color'][] = ['yellow', 'blue', 'green', 'pink', 'purple'];

        const testNotes = [
            { title: 'Welcome to VenCrypt Notes', content: 'This is a secure, encrypted note-taking app. All your notes are encrypted end-to-end and only you can decrypt them with your password.' },
            { title: 'Meeting Notes - March 2026', content: 'Discussed project roadmap:\n• Q1 priorities: Bug fixes and performance\n• Q2 focus: New features\n• Team expansion planned for Q3' },
            { title: 'Personal Todo List', content: 'Things to do:\n- Finish reading the book\n- Call mom on Sunday\n- Prepare presentation for Monday\n- Exercise 3x this week' },
            { title: 'Favorite Recipes', content: 'Chocolate Chip Cookies\nIngredients: Flour, butter, sugar, eggs, vanilla, chocolate chips\nBake at 375°F for 12 minutes until golden' },
            { title: 'Travel Plans - Japan Trip', content: 'Itinerary:\nTokyo: 3 days\nKyoto: 2 days\nOsaka: 2 days\nBook flights and hotels ASAP!' },
            { title: 'Learning Goals 2026', content: 'Want to learn:\n- Advanced TypeScript\n- Kubernetes basics\n- Cloud architecture\n- Machine learning fundamentals' },
            { title: 'Book Summary: Atomic Habits', content: 'Key takeaways:\n1. Small changes lead to big results\n2. Focus on identity-based habits\n3. Design your environment\n4. Make it easy, attractive, and satisfying' },
            { title: 'Project Ideas', content: 'Side projects to consider:\n1. Password manager app\n2. Personal blog/portfolio\n3. Fitness tracker\n4. Language learning tool\n5. Finance tracking dashboard' },
            { title: 'Quotes I Like', content: '"The only way to do great work is to love what you do." - Steve Jobs\n\n"Innovation distinguishes between a leader and a follower." - Steve Jobs\n\n"Design is not just what it looks like. Design is how it works." - Steve Jobs' },
            { title: 'Morning Routine', content: 'Effective morning routine:\n6:00 AM - Wake up\n6:15 AM - Meditation\n6:30 AM - Exercise\n7:00 AM - Shower\n7:30 AM - Breakfast\n8:00 AM - Work' },
            { title: 'Team Retrospective Notes', content: 'What went well:\n- Great collaboration\n- Delivered on time\n\nWhat to improve:\n- Better communication\n- More testing\n\nAction items:\n- Setup daily standups\n- Implement code review process' },
            { title: 'API Documentation', content: 'Base URL: https://api.example.com\n\nEndpoints:\nGET /notes - List all notes\nPOST /notes - Create new note\nPUT /notes/{id} - Update note\nDELETE /notes/{id} - Delete note' },
            { title: 'Savings Plan', content: 'Monthly savings goal: $500\nCurrent savings: $2,400\n\nGoal: $10,000 emergency fund\n\nStrategy:\n- Cut unnecessary subscriptions\n- Pack lunch 4 days/week\n- Find side income' },
            { title: 'Design System', content: 'Color Palette:\n- Primary: #000000\n- Secondary: #FFFFFF\n- Accent: #6366F1\n- Success: #10B981\n- Warning: #F59E0B\n- Error: #EF4444' },
            { title: 'Year End Reflection', content: 'Accomplishments this year:\n✓ Launched new product\n✓ Grew team by 50%\n✓ Improved performance by 40%\n✓ Got healthier\n\nNext year goals:\n→ Double revenue\n→ Expand internationally\n→ Learn new skills' },
        ];

        try {
            const user = (await supabase.auth.getUser()).data.user;
            if (!user) throw new Error("User not found");

            const toastId = toast.loading("Creating 15 test notes...");
            const newNotes: SecureNote[] = [];

            for (let i = 0; i < testNotes.length; i++) {
                const { title, content } = testNotes[i];
                const noteId = crypto.randomUUID();
                const color = colors[i % colors.length];

                // Encrypt title and content
                const titleEnc = await encryptData(masterKey, new TextEncoder().encode(title));
                const contentEnc = await encryptData(masterKey, new TextEncoder().encode(content));

                const { error } = await supabase.from('notes').insert({
                    id: noteId,
                    user_id: user.id,
                    title_encrypted: btoa(String.fromCharCode(...titleEnc)),
                    content_encrypted: btoa(String.fromCharCode(...contentEnc)),
                    color,
                    is_pinned: i < 3, // First 3 notes pinned
                    is_archived: false,
                });

                if (error) throw error;

                newNotes.push({
                    id: noteId,
                    title,
                    content,
                    color,
                    is_pinned: i < 3,
                    is_archived: false,
                    created_at: Date.now() - (i * 60000), // Stagger creation times
                    updated_at: Date.now() - (i * 60000),
                });
            }

            // Update state with all new notes at once
            setNotes(prev => [...newNotes, ...prev]);
            toast.success("Created 15 test notes!", { id: toastId });
        } catch (err: any) {
            console.error(err);
            toast.error("Failed to create test notes: " + err.message, { id: toastId });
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
        createTestNotes,
    };
}
