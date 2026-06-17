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
    onUpdateNote: (noteId: string, title: string, content: string, color: SecureNote['color'], labels?: string[]) => Promise<void>;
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
    const [selectedLabel, setSelectedLabel] = useState<string>('all');

    const allLabels = useMemo(() => {
        const set = new Set<string>();
        notes.forEach(note => {
            (note.labels ?? []).forEach(label => {
                const trimmed = label.trim();
                if (trimmed) set.add(trimmed);
            });
        });
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [notes]);

    // Filter and organize notes
    const filteredNotes = useMemo(() => {
        // 1. Filter by archive status first
        let result = notes.filter(note => note.is_archived === showArchived);

        // 2. Then, filter by search query if any
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(
                note =>
                    note.title.toLowerCase().includes(query) ||
                    note.content.toLowerCase().includes(query)
            );
        }

        // 3. Finally, filter by selected label if not 'all'
        if (selectedLabel !== 'all') {
            result = result.filter(note => (note.labels ?? []).includes(selectedLabel));
        }

        // In archive view, ignore pin priority and sort only by recency.
        if (showArchived) {
            return result.sort((a, b) => b.updated_at - a.updated_at);
        }

        // In active view, pinned notes come first.
        return result.sort((a, b) => {
            if (a.is_pinned && !b.is_pinned) return -1;
            if (!a.is_pinned && b.is_pinned) return 1;
            return b.updated_at - a.updated_at;
        });
    }, [notes, searchQuery, showArchived, selectedLabel]);

    const pinnedNotes = showArchived ? [] : filteredNotes.filter(n => n.is_pinned);
    const unpinnedNotes = showArchived ? filteredNotes : filteredNotes.filter(n => !n.is_pinned);

    const handleUpdateLabels = async (noteId: string, labels: string[]) => {
        const currentNote = notes.find(n => n.id === noteId);
        if (!currentNote) return;
        await onUpdateNote(noteId, currentNote.title, currentNote.content, currentNote.color, labels);
    };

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
                                        type="button"
                                        onClick={() => setIsCreating(true)}
                                        className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-gray-900 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-95 active:duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-300 touch-manipulation"
                                    >
                                        <Plus size={16} />
                                        Add Notes
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Tabs */}
            <div className="border-b border-border px-4 sm:px-6 py-4 flex-shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                    <Tabs value={showArchived ? 'archived' : 'active'} onValueChange={(v) => {
                        setShowArchived(v === 'archived');
                        setSelectedLabel('all'); // Reset label filter when switching main tabs
                    }}>
                        <TabsList className="bg-gray-50">
                            <TabsTrigger value="active">
                                Active ({notes.filter(n => !n.is_archived).length})
                            </TabsTrigger>
                            <TabsTrigger value="archived">
                                Archived ({notes.filter(n => n.is_archived).length})
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                    {allLabels.map((label) => (
                        <button
                            key={label}
                            type="button"
                            onClick={() => {
                                // When a label is clicked, always switch to active view
                                setShowArchived(false);
                                setSelectedLabel((prev) => (prev === label ? 'all' : label));
                            }}
                            className={`text-sm font-medium px-3 py-1.5 rounded-md border transition ${selectedLabel === label && !showArchived
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'bg-white text-muted-foreground border-gray-200 hover:bg-muted-foreground/10'
                                }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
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
                                                        availableLabels={allLabels}
                                                        onUpdateLabels={handleUpdateLabels}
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
                                                        availableLabels={allLabels}
                                                        onUpdateLabels={handleUpdateLabels}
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
                    onTogglePin={async (noteId: string, isPinned: boolean) => {
                        await onTogglePinNote(noteId, isPinned);
                        setSelectedNote((prev) => (prev ? { ...prev, is_pinned: isPinned } : prev));
                    }}
                    onToggleArchive={async (noteId: string, isArchived: boolean) => {
                        await onToggleArchiveNote(noteId, isArchived);
                        // Close dialog after archiving to trigger immediate UI refresh
                        setSelectedNote(null);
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
