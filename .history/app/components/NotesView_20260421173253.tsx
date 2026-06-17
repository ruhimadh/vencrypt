'use client';

import React, { useState, useMemo } from 'react';
import { SecureNote } from '../lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../lib/ui/tabs';
import { Plus, Search, Trash2, Pin, CheckCircle, Pencil, Image as ImageIcon, Wand2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import NoteCard from './NoteCard';
import NoteEditor from './NoteEditor';
import { SidebarTrigger } from './Sidebar';
import { useSecureStorageContext } from '../lib/SecureStorageContext';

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
    const { createTestNotes } = useSecureStorageContext();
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
        <div className="flex flex-col h-screen w-full overflow-hidden" style={{ overscrollBehavior: 'contain' }}>
            {/* Header */}
            <header className="border-b border-border px-4 sm:px-6 py-6 flex-shrink-0">
                <div className="flex flex-col gap-4">
                    {/* Title and New Note Button */}
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <SidebarTrigger />
                            <h1 className="text-2xl font-bold">Notes</h1>
                        </div>
                    </div>

                    {/* Search Bar - Google Notes Style */}
                    <div className="flex flex-col gap-3">
                        <div className="relative max-w-2xl mx-auto w-full">
                            <div className="bg-white border border-gray-300 rounded-lg shadow-sm hover:shadow-md transition-shadow p-3 flex items-center gap-3">
                                <Search className="text-gray-400 flex-shrink-0" size={20} />
                                <input
                                    type="text"
                                    placeholder="Search notes..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="flex-1 text-gray-900 placeholder-gray-400 outline-none bg-transparent text-sm"
                                />
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setIsCreating(true)}
                                        className="p-2 hover:bg-gray-100 rounded-full transition text-gray-600 hover:text-gray-900"
                                        title="Create note"
                                    >
                                        <Pencil size={18} />
                                    </button>
                                    <button
                                        className="p-2 hover:bg-gray-100 rounded-full transition text-gray-600 hover:text-gray-900"
                                        title="Add image"
                                    >
                                        <ImageIcon size={18} />
                                    </button>
                                    <button
                                        className="p-2 hover:bg-gray-100 rounded-full transition text-gray-600 hover:text-gray-900"
                                        title="Check tasks"
                                    >
                                        <CheckCircle size={18} />
                                    </button>
                                    <div className="w-px h-6 bg-gray-200 mx-1"></div>
                                    <button
                                        onClick={createTestNotes}
                                        className="p-2 hover:bg-blue-100 rounded-full transition text-gray-600 hover:text-blue-600"
                                        title="Generate test notes (15 samples)"
                                    >
                                        <Wand2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Tabs */}
            <div className="border-b border-border px-4 sm:px-6 py-4 flex-shrink-0">
                <Tabs value={showArchived ? 'archived' : 'active'} onValueChange={(v) => setShowArchived(v === 'archived')}>
                    <TabsList className="bg-gray-50">
                        <TabsTrigger value="active">
                            Active ({notes.filter(n => !n.is_archived).length})
                        </TabsTrigger>
                        <TabsTrigger value="archived">
                            Archived ({notes.filter(n => n.is_archived).length})
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            {/* Notes Grid */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6" style={{ WebkitOverflowScrolling: 'touch', overscrollBehavior: 'contain' }}>
                <AnimatePresence mode="wait">
                    {filteredNotes.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="text-center py-12 min-h-full flex items-center justify-center"
                        >
                            <p className="text-muted-foreground text-sm">
                                {searchQuery ? 'No notes match your search' : 'No notes yet. Create one to get started.'}
                            </p>
                        </motion.div>
                    ) : (
                        <>
                            {/* Pinned Notes */}
                            {pinnedNotes.length > 0 && (
                                <div className="mb-8">
                                    <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-widest">📌 Pinned</p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 auto-rows-max">
                                        <AnimatePresence>
                                            {pinnedNotes.map((note) => (
                                                <motion.div
                                                    key={note.id}
                                                    layout
                                                    initial={{ opacity: 0, scale: 0.95 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.95 }}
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
                                        <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-widest">Other Notes</p>
                                    )}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 auto-rows-max">
                                        <AnimatePresence>
                                            {unpinnedNotes.map((note) => (
                                                <motion.div
                                                    key={note.id}
                                                    layout
                                                    initial={{ opacity: 0, scale: 0.95 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.95 }}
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
