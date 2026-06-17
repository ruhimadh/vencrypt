'use client';

import React, { useState, useEffect } from 'react';
import { SecureNote } from '../lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Archive, Bell, Check, Image as ImageIcon, MoreVertical, Palette, Pin, Redo2, Undo2, UserPlus } from 'lucide-react';

interface NoteEditorProps {
    note?: SecureNote | null;
    onSave: (title: string, content: string, color: SecureNote['color']) => Promise<void>;
    onTogglePin?: (noteId: string, isPinned: boolean) => Promise<void>;
    onToggleArchive?: (noteId: string, isArchived: boolean) => Promise<void>;
    onClose: () => void;
}

export default function NoteEditor({ note, onSave, onTogglePin, onToggleArchive, onClose }: NoteEditorProps) {
    const colorOptions: SecureNote['color'][] = ['white', 'yellow', 'blue', 'green', 'pink', 'purple'];
    const [title, setTitle] = useState(note?.title || '');
    const [content, setContent] = useState(note?.content || '');
    const [color, setColor] = useState<SecureNote['color']>(note?.color || 'white');
    const [isPinned, setIsPinned] = useState(note?.is_pinned || false);
    const [isArchived, setIsArchived] = useState(note?.is_archived || false);
    const [showColorPalette, setShowColorPalette] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | null>(null);
    const [autoSaveTimer, setAutoSaveTimer] = useState<NodeJS.Timeout | null>(null);

    // Auto-save effect for editing existing notes
    useEffect(() => {
        if (autoSaveTimer) {
            clearTimeout(autoSaveTimer);
        }

        // Only auto-save if editing existing note and content changed
        if (note && (title !== note.title || content !== note.content || color !== note.color)) {
            setSaveStatus('saving');
            const timer = setTimeout(async () => {
                try {
                    setIsSaving(true);
                    await onSave(title, content, color);
                    setSaveStatus('saved');
                    setTimeout(() => setSaveStatus(null), 2000);
                } catch (err) {
                    console.error('Auto-save failed:', err);
                    setSaveStatus(null);
                } finally {
                    setIsSaving(false);
                }
            }, 1500);

            setAutoSaveTimer(timer);
        }

        return () => {
            if (autoSaveTimer) {
                clearTimeout(autoSaveTimer);
            }
        };
    }, [title, content, color, note, onSave]);

    const handleSave = async () => {
        setIsSaving(true);
        setSaveStatus('saving');
        try {
            await onSave(title, content, color);
            setSaveStatus('saved');
            setTimeout(() => {
                setSaveStatus(null);
                onClose();
            }, 500);
        } catch (err) {
            console.error('Save failed:', err);
            setSaveStatus(null);
        } finally {
            setIsSaving(false);
        }
    };

    const hasChanges = note
        ? title !== note.title || content !== note.content || color !== note.color
        : title.trim().length > 0 || content.trim().length > 0;

    const handleCloseAction = async () => {
        if (isSaving) return;

        if (hasChanges) {
            await handleSave();
            return;
        }

        onClose();
    };

    const toolbarIconClass = 'p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition';

    const getColorSwatchClass = (c: SecureNote['color']) => {
        if (c === 'white') return 'bg-white border-gray-300';
        if (c === 'yellow') return 'bg-yellow-300 border-yellow-300';
        if (c === 'blue') return 'bg-blue-300 border-blue-300';
        if (c === 'green') return 'bg-green-300 border-green-300';
        if (c === 'pink') return 'bg-pink-300 border-pink-300';
        return 'bg-purple-300 border-purple-300';
    };

    const handleTogglePin = async () => {
        if (!note || !onTogglePin) return;
        const nextPinned = !isPinned;
        setIsPinned(nextPinned);
        await onTogglePin(note.id, nextPinned);
    };

    const handleToggleArchive = async () => {
        if (!note || !onToggleArchive) return;
        const nextArchived = !isArchived;
        setIsArchived(nextArchived);
        await onToggleArchive(note.id, nextArchived);
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={handleCloseAction}
                className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            >
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-white border border-gray-200 rounded-xl shadow-xl w-full max-w-3xl h-[84vh] overflow-hidden flex flex-col"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between px-5 pt-5 pb-3">
                        <div className="flex-1">
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Title"
                                className="w-full text-xl font-semibold bg-transparent text-gray-800 placeholder-gray-500 outline-none"
                            />
                        </div>

                        <button
                            type="button"
                            onClick={handleTogglePin}
                            disabled={!note || isSaving}
                            className={`p-2 rounded-md transition ${isPinned ? 'text-amber-600 bg-amber-50 hover:bg-amber-100' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'} disabled:opacity-50 disabled:cursor-not-allowed`}
                            title={isPinned ? 'Unpin' : 'Pin'}
                        >
                            <Pin size={20} />
                        </button>
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 overflow-auto px-5 pb-4">
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Start typing..."
                            className="w-full h-full bg-transparent text-gray-700 placeholder-gray-400 outline-none resize-none text-sm leading-[1.35]"
                        />
                    </div>

                    {/* Footer */}
                    <div className="border-t border-gray-200 px-3 py-2 flex items-center justify-between gap-3 relative">
                        <div className="flex items-center gap-1">
                            <button type="button" className={toolbarIconClass} title="Reminder"><Bell size={18} /></button>
                            <button type="button" className={toolbarIconClass} title="Collaborator"><UserPlus size={18} /></button>
                            <button
                                type="button"
                                onClick={() => setShowColorPalette((prev) => !prev)}
                                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition"
                                title="Background"
                            >
                                <Palette size={18} />
                            </button>
                            <button type="button" className={toolbarIconClass} title="Add image"><ImageIcon size={18} /></button>
                            <button
                                type="button"
                                onClick={handleToggleArchive}
                                disabled={!note || isSaving}
                                className={`p-2 rounded-md transition ${isArchived ? 'text-blue-600 bg-blue-50 hover:bg-blue-100' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'} disabled:opacity-50 disabled:cursor-not-allowed`}
                                title={isArchived ? 'Unarchive' : 'Archive'}
                            >
                                <Archive size={18} />
                            </button>
                            <button type="button" className={toolbarIconClass} title="More"><MoreVertical size={18} /></button>
                            <button type="button" className={toolbarIconClass} title="Undo"><Undo2 size={18} /></button>
                            <button type="button" className={toolbarIconClass} title="Redo"><Redo2 size={18} /></button>

                            {saveStatus && (
                                <motion.div
                                    initial={{ opacity: 0, x: 8 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 8 }}
                                    className="ml-2 text-xs text-gray-600 flex items-center gap-1"
                                >
                                    {saveStatus === 'saving' ? (
                                        <>
                                            <span className="w-3 h-3 rounded-full border-2 border-gray-300 border-t-gray-600 animate-spin" />
                                            <span>Saving...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Check size={14} className="text-green-600" />
                                            <span>Saved</span>
                                        </>
                                    )}
                                </motion.div>
                            )}
                        </div>

                        {showColorPalette && (
                            <div className="absolute left-3 bottom-14 bg-white border border-gray-200 rounded-xl shadow-lg p-2 z-10">
                                <div className="flex items-center gap-2">
                                    {colorOptions.map((c) => (
                                        <button
                                            key={c}
                                            type="button"
                                            onClick={() => {
                                                setColor(c);
                                                setShowColorPalette(false);
                                            }}
                                            title={`Set ${c} color`}
                                            className={`h-7 w-7 rounded-full border transition ${getColorSwatchClass(c)} ${color === c ? 'ring-2 ring-offset-2 ring-violet-500' : ''}`}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={handleCloseAction}
                            className="px-3 py-1.5 text-gray-700 hover:bg-gray-100 rounded-md transition text-sm font-medium"
                        >
                            {isSaving ? 'Saving...' : 'Close'}
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
