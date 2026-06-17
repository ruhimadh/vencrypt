'use client';

import React, { useState, useMemo } from 'react';
import { SecureNote } from '../lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../lib/ui/tabs';
import { Input } from '../lib/ui/input';
import { Button } from '../lib/ui/button';
import { Plus, Search, Trash2, Pin, Image, CheckSquare, PenTool } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import NoteCard from './NoteCard';
import NoteEditor from './NoteEditor';
import { SidebarTrigger } from './Sidebar';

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
        <div className="flex flex-col h-full w-full">
            {/* Header */}
            <header className="border-b border-border p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                        <SidebarTrigger />
                        <h1 className="text-2xl font-bold">Notes</h1>
                    </div>
                    <Button
                        onClick={() => setIsCreating(true)}
                        className="flex items-center gap-2 bg-black hover:bg-gray-800 text-white w-full sm:w-auto transition-all duration-200 hover:shadow-lg hover:scale-105"
                    >
                        <Plus size={18} />
                        New Note
                    </Button>
                </div>

                {/* Quick Note Input Bar */}
                <div 
                    onClick={() => setIsCreating(true)}
                    className="relative bg-white border border-gray-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
                >
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex-1 text-gray-400 text-base">
                            Take a note...
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsCreating(true);
                                }}
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition"
                                title="Create note"
                            >
                                <CheckSquare size={20} />
                            </button>
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsCreating(true);
                                }}
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition"
                                title="Create note with checklist"
                            >
                                <PenTool size={20} />
                            </button>
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsCreating(true);
                                }}
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition"
                                title="Create note with image"
                            >
                                <Image size={20} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="relative mt-4">
                    <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                    <Input
                        type="text"
                        placeholder="Search notes..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-gray-50 border-gray-200 rounded-lg"
                    />
                </div>
            </header>

            {/* Tabs */}
            <div className="border-b border-border px-4 sm:px-6 py-4">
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
            <div className="flex-1 overflow-auto p-4 sm:p-6 h-full">
                <AnimatePresence mode="wait">
                    {filteredNotes.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="text-center py-12 h-full flex items-center justify-center"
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
