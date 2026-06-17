'use client';

import React from 'react';
import { useSecureStorage } from '../lib/useSecureStorage';
import { AnimatedLayout } from '../components/AnimatedLayout';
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
    } = useSecureStorage();

    if (isRestoring || !masterKey) {
        return (
            <AnimatedLayout>
                <div className="flex items-center justify-center h-screen">
                    <div className="text-center">
                        <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin mx-auto mb-4" />
                        <p className="text-gray-600 dark:text-gray-400">Loading your notes...</p>
                    </div>
                </div>
            </AnimatedLayout>
        );
    }

    return (
        <AnimatedLayout>
            <NotesView
                notes={notes}
                onCreateNote={createNote}
                onUpdateNote={updateNote}
                onDeleteNote={deleteNote}
                onTogglePinNote={togglePinNote}
                onToggleArchiveNote={toggleArchiveNote}
                masterKey={masterKey}
            />
        </AnimatedLayout>
    );
}
