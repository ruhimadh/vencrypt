'use client';

import React, { useEffect } from 'react';
import { useSecureStorageContext } from '../lib/SecureStorageContext';
import { useRouter } from 'next/navigation';
import { SidebarProvider, Sidebar, AppSidebar } from '../components/Sidebar';
import NotesView from '../components/NotesView';

export default function NotesPage() {
    const {
        masterKey,
        notes,
        isRestoring,
        createNote,
        updateNote,
        deleteNote,
        togglePinNote,
        toggleArchiveNote,
    } = useSecureStorageContext();

    const router = useRouter();

    useEffect(() => {
        // Only redirect if we've finished checking sessionStorage and still have no key
        if (!isRestoring && !masterKey) {
            router.push('/login');
        }
    }, [masterKey, isRestoring, router]);

    // Show nothing while session is being restored
    if (isRestoring || !masterKey) {
        return null;
    }

    return (
        <SidebarProvider>
            <Sidebar>
                <AppSidebar activePage="notes" />
            </Sidebar>
            <NotesView
                notes={notes}
                onCreateNote={createNote}
                onUpdateNote={updateNote}
                onDeleteNote={deleteNote}
                onTogglePinNote={togglePinNote}
                onToggleArchiveNote={toggleArchiveNote}
                masterKey={masterKey}
            />
        </SidebarProvider>
    );
}
