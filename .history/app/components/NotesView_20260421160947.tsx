'use client';

import React, { useState, useMemo } from 'react';
import { SecureNote } from '../lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../lib/ui/tabs';
import { Input } from '../lib/ui/input';
import { Button } from '../lib/ui/button';
import { Plus, Search, Archive, Trash2, Pin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import NoteCard from './NoteCard';
import NoteEditor from './NoteEditor';

interface NotesViewProps {
    notes: SecureNote[];
    onCreateNote: (title: string, content: string) => Promise<SecureNote | undefined>;
    onUpdateNote: (noteId: string, title: string, content: string, color: SecureNote['color']) => Promise<void>;
    onDeleteNote: (noteId: string) => Promise<void>;
    onTogglePinNote: (noteId: string, isPinned: boolean) => Promise<void>;
    onToggleArchiveNote: (noteId: string, isArchived: boolean) => Promise<void>;
    masterKey: CryptoKey | null;
}

export default function NotesView({
    notes,
    onCreateNote,
    onUpdateNote,
    onDeleteNote,
    onTogglePinNote,
    onToggleArchiveNote,
    masterKey,
}: NotesViewProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedNote, setSelectedNote] = useState<SecureNote | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [showArchived, setShowArchived] = useState(false);

    // Filter and organize notes
    const filteredNotes = useMemo(() => {
        let result = notes.filter(note => !note.is_archived);

        if (showArchived) {
            result = notes.filter(note => note.is_archived);
        }

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(
                note =>
                    note.title.toLowerCase().includes(query) ||
                    note.content.toLowerCase().includes(query)
            );
        }

        // Sort by pinned first, then by updated_at
        return result.sort((a, b) => {
            if (a.is_pinned && !b.is_pinned) return -1;
            if (!a.is_pinned && b.is_pinned) return 1;
            return b.updated_at - a.updated_at;
        });
    }, [notes, searchQuery, showArchived]);

    const pinnedNotes = filteredNotes.filter(n => n.is_pinned);
    const unpinnedNotes = filteredNotes.filter(n => !n.is_pinned);

    return (
        <div className="h-full flex flex-col bg-linear-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            {/* Header */}
            <div className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 sm:p-6">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                            📝 Secure Notes
                        </h1>
                        <Button
                            onClick={() => setIsCreating(true)}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto"
                        >
                            <Plus size={18} />
                            New Note
                        </Button>
                    </div>

                    {/* Search Bar */}
                    <div className="mt-4 relative">
                        <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                        <Input
                            type="text"
                            placeholder="Search notes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 bg-gray-100 dark:bg-gray-700 border-0"
                        />
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto">
                    <Tabs value={showArchived ? 'archived' : 'active'} onValueChange={(v) => setShowArchived(v === 'archived')}>
                        <TabsList className="bg-gray-100 dark:bg-gray-700">
                            <TabsTrigger value="active">
                                Active ({notes.filter(n => !n.is_archived).length})
                            </TabsTrigger>
                            <TabsTrigger value="archived">
                                Archived ({notes.filter(n => n.is_archived).length})
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
            </div>

            {/* Notes Grid */}
            <div className="flex-1 overflow-auto p-4 sm:p-6">
                <div className="max-w-6xl mx-auto">
                    <AnimatePresence mode="wait">
                        {filteredNotes.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="text-center py-12"
                            >
                                <p className="text-gray-500 dark:text-gray-400 text-lg">
                                    {searchQuery ? 'No notes match your search' : 'No notes yet. Create one to get started!'}
                                </p>
                            </motion.div>
                        ) : (
                            <>
                                {/* Pinned Notes */}
                                {pinnedNotes.length > 0 && (
                                    <div className="mb-8">
                                        <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-4 uppercase tracking-wider">
                                            📌 Pinned
                                        </h2>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                            <AnimatePresence>
                                                {pinnedNotes.map((note) => (
                                                    <motion.div
                                                        key={note.id}
                                                        layout
                                                        initial={{ opacity: 0, scale: 0.8 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.8 }}
                                                    >
                                                        <NoteCard
                                                            note={note}
                                                            onEdit={setSelectedNote}
                                                            onDelete={onDeleteNote}
                                                            onTogglePin={onTogglePinNote}
                                                            onToggleArchive={onToggleArchiveNote}
                                                        />
                                                    </motion.div>
                                                ))}
                                            </AnimatePresence>
                                        </div>
                                    </div>
                                )}

                                {/* Unpinned Notes */}
                                {unpinnedNotes.length > 0 && (
                                    <div>
                                        {pinnedNotes.length > 0 && (
                                            <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-4 uppercase tracking-wider">
                                                Other Notes
                                            </h2>
                                        )}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                            <AnimatePresence>
                                                {unpinnedNotes.map((note) => (
                                                    <motion.div
                                                        key={note.id}
                                                        layout
                                                        initial={{ opacity: 0, scale: 0.8 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.8 }}
                                                    >
                                                        <NoteCard
                                                            note={note}
                                                            onEdit={setSelectedNote}
                                                            onDelete={onDeleteNote}
                                                            onTogglePin={onTogglePinNote}
                                                            onToggleArchive={onToggleArchiveNote}
                                                        />
                                                    </motion.div>
                                                ))}
                                            </AnimatePresence>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Note Editor Modal */}
            {(isCreating || selectedNote) && (
                <NoteEditor
                    note={selectedNote}
                    onSave={async (title: string, content: string, color: SecureNote['color']) => {
                        if (selectedNote) {
                            await onUpdateNote(selectedNote.id, title, content, color);
                            setSelectedNote(null);
                        } else {
                            await onCreateNote(title, content);
                            setIsCreating(false);
                        }
                    }}
                    onClose={() => {
                        setSelectedNote(null);
                        setIsCreating(false);
                    }}
                />
            )}
        </div>
    );
}
