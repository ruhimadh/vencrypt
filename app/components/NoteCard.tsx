'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { SecureNote } from '../lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, MoreVertical, Edit, Tag } from 'lucide-react';

const colorMap = {
    white: { bg: 'bg-white hover:bg-gray-50', border: 'border-gray-200', text: 'text-gray-900' },
    yellow: { bg: 'bg-yellow-100 hover:bg-yellow-50', border: 'border-yellow-200', text: 'text-gray-900' },
    blue: { bg: 'bg-blue-100 hover:bg-blue-50', border: 'border-blue-200', text: 'text-gray-900' },
    green: { bg: 'bg-green-100 hover:bg-green-50', border: 'border-green-200', text: 'text-gray-900' },
    pink: { bg: 'bg-pink-100 hover:bg-pink-50', border: 'border-pink-200', text: 'text-gray-900' },
    purple: { bg: 'bg-purple-100 hover:bg-purple-50', border: 'border-purple-200', text: 'text-gray-900' },
};

interface NoteCardProps {
    note: SecureNote;
    onEdit: (note: SecureNote) => void;
    onDelete: (noteId: string) => void;
    availableLabels: string[];
    onUpdateLabels: (noteId: string, labels: string[]) => Promise<void>;
}

export default function NoteCard({
    note,
    onEdit,
    onDelete,
    availableLabels,
    onUpdateLabels,
}: NoteCardProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [labelsOpen, setLabelsOpen] = useState(false);
    const [newLabel, setNewLabel] = useState('');
    const [deleteConfirm, setDeleteConfirm] = useState(false);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const menuContainerRef = useRef<HTMLDivElement>(null);
    const labelsContainerRef = useRef<HTMLDivElement>(null);
    const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, openUp: false });
    const [labelsPosition, setLabelsPosition] = useState({ top: 0, left: 0, openUp: false });

    useEffect(() => {
        if (!menuOpen) return;

        const updateMenuPosition = () => {
            if (!menuButtonRef.current) return;

            const rect = menuButtonRef.current.getBoundingClientRect();
            const menuWidth = 192; // w-48
            const menuHeight = 150;
            const offset = 8;
            const viewportPadding = 8;

            const openUp = window.innerHeight - rect.bottom < menuHeight + offset;
            const preferredTop = openUp ? rect.top - menuHeight - offset : rect.bottom + offset;
            const top = Math.max(
                viewportPadding,
                Math.min(preferredTop, window.innerHeight - menuHeight - viewportPadding)
            );
            const left = Math.max(
                viewportPadding,
                Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - viewportPadding)
            );

            setMenuPosition({ top, left, openUp });
        };

        updateMenuPosition();
        window.addEventListener('resize', updateMenuPosition);
        window.addEventListener('scroll', updateMenuPosition, true);

        return () => {
            window.removeEventListener('resize', updateMenuPosition);
            window.removeEventListener('scroll', updateMenuPosition, true);
        };
    }, [menuOpen]);

    useEffect(() => {
        if (!labelsOpen) return;

        const updateLabelsPosition = () => {
            if (!menuButtonRef.current) return;

            const rect = menuButtonRef.current.getBoundingClientRect();
            const popoverWidth = 260;
            const popoverHeight = 240;
            const offset = 8;
            const viewportPadding = 8;

            const openUp = window.innerHeight - rect.bottom < popoverHeight + offset;
            const preferredTop = openUp ? rect.top - popoverHeight - offset : rect.bottom + offset;
            const top = Math.max(
                viewportPadding,
                Math.min(preferredTop, window.innerHeight - popoverHeight - viewportPadding)
            );
            const left = Math.max(
                viewportPadding,
                Math.min(rect.right - popoverWidth, window.innerWidth - popoverWidth - viewportPadding)
            );

            setLabelsPosition({ top, left, openUp });
        };

        updateLabelsPosition();
        window.addEventListener('resize', updateLabelsPosition);
        window.addEventListener('scroll', updateLabelsPosition, true);

        return () => {
            window.removeEventListener('resize', updateLabelsPosition);
            window.removeEventListener('scroll', updateLabelsPosition, true);
        };
    }, [labelsOpen]);

    useEffect(() => {
        if (!menuOpen && !labelsOpen) return;

        const handleClickOutside = (e: MouseEvent) => {
            const target = e.target as Node;

            // Check if click is on button or inside menu container
            if (
                menuButtonRef.current?.contains(target) ||
                menuContainerRef.current?.contains(target) ||
                labelsContainerRef.current?.contains(target)
            ) {
                return;
            }

            setMenuOpen(false);
            setLabelsOpen(false);
        };

        // Use capture phase to catch clicks early
        document.addEventListener('mousedown', handleClickOutside, true);
        return () => document.removeEventListener('mousedown', handleClickOutside, true);
    }, [menuOpen, labelsOpen]);

    const noteLabels = note.labels ?? [];

    const toggleLabel = async (label: string) => {
        const normalized = label.trim();
        if (!normalized) return;

        const nextLabels = noteLabels.includes(normalized)
            ? noteLabels.filter(l => l !== normalized)
            : [...noteLabels, normalized];

        await onUpdateLabels(note.id, nextLabels);
    };

    const createAndAttachLabel = async () => {
        const label = newLabel.trim();
        if (!label) return;

        const exists = noteLabels.some(l => l.toLowerCase() === label.toLowerCase());
        if (!exists) {
            await onUpdateLabels(note.id, [...noteLabels, label]);
        }
        setNewLabel('');
    };

    return (
        <motion.div
            whileHover={{ y: -2 }}
            className={`${colorMap[note.color].bg} border ${colorMap[note.color].border} rounded-lg p-4 cursor-pointer transition-all group hover:shadow-md relative`}
            onClick={(e) => {
                // Only edit if clicking on content area, not the footer with menu
                if ((e.target as HTMLElement).closest('[data-no-edit="true"]')) {
                    return;
                }
                setMenuOpen(false);
                setLabelsOpen(false);
                onEdit(note);
            }}
        >
            <div className="flex flex-col h-full">
                {/* Title */}
                <h3 className={`font-semibold ${colorMap[note.color].text} truncate pr-8 mb-2 text-xl`}>
                    {note.title || 'Untitled'}
                </h3>

                {/* Content Preview */}
                <p className="text-gray-700 text-sm line-clamp-3 mb-3 grow">
                    {note.content || 'No content'}
                </p>

                {/* Footer */}
                <div data-no-edit="true" className="flex items-center justify-between text-xs text-gray-500 relative gap-2">
                    <div className="flex flex-wrap gap-1 pr-2">
                        {noteLabels.slice(0, 2).map((label) => (
                            <span
                                key={label}
                                className="px-2 py-0.5 rounded-full bg-black text-white border border-black text-[10px] font-medium"
                            >
                                {label}
                            </span>
                        ))}
                        {noteLabels.length > 2 && (
                            <span className="px-2 py-0.5 rounded-full bg-white text-black border border-black text-[10px] font-medium">
                                +{noteLabels.length - 2}
                            </span>
                        )}
                    </div>
                    {/* Three-Dot Menu */}
                    <button
                        ref={menuButtonRef}
                        onClick={(e) => {
                            e.stopPropagation();
                            setLabelsOpen(false);
                            setMenuOpen(!menuOpen);
                        }}
                        className="p-1 rounded hover:bg-opacity-30 text-gray-400 hover:text-gray-600 transition"
                        title="More options"
                    >
                        <MoreVertical size={16} />
                    </button>
                </div>
            </div>

            {/* Dropdown Menu Portal */}
            {menuOpen && typeof document !== 'undefined' &&
                createPortal(
                    <div ref={menuContainerRef}>
                        <AnimatePresence>
                            {menuOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: menuPosition.openUp ? 8 : -8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: menuPosition.openUp ? 8 : -8 }}
                                    style={{
                                        position: 'fixed',
                                        top: `${menuPosition.top}px`,
                                        left: `${menuPosition.left}px`,
                                        zIndex: 50,
                                    }}
                                    className="bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden w-48"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    {/* Update */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onEdit(note);
                                            setMenuOpen(false);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition"
                                    >
                                        <Edit size={14} />
                                        Update
                                    </button>

                                    {/* Labels */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setLabelsOpen(true);
                                            setMenuOpen(false);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition"
                                    >
                                        <Tag size={14} />
                                        Labels
                                    </button>

                                    {/* Delete */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setDeleteConfirm(true);
                                            setMenuOpen(false);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition"
                                    >
                                        <Trash2 size={14} />
                                        Delete
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>,
                    document.body
                )}

            {/* Labels Popover */}
            {labelsOpen && typeof document !== 'undefined' &&
                createPortal(
                    <motion.div
                        ref={labelsContainerRef}
                        initial={{ opacity: 0, y: labelsPosition.openUp ? 8 : -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: labelsPosition.openUp ? 8 : -8 }}
                        style={{
                            position: 'fixed',
                            top: `${labelsPosition.top}px`,
                            left: `${labelsPosition.left}px`,
                            zIndex: 60,
                        }}
                        className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 w-[260px]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Labels</p>
                        <div className="max-h-28 overflow-y-auto space-y-1 mb-2">
                            {availableLabels.length === 0 ? (
                                <p className="text-xs text-gray-400">No labels yet</p>
                            ) : (
                                availableLabels.map((label) => (
                                    <button
                                        key={label}
                                        type="button"
                                        onClick={() => toggleLabel(label)}
                                        className={`w-full flex items-center justify-between text-left px-2 py-1.5 rounded-md text-sm font-medium transition ${noteLabels.includes(label)
                                            ? 'bg-primary text-primary-foreground'
                                            : 'text-muted-foreground hover:bg-muted-foreground/10'
                                            }`}
                                    >
                                        <span className="truncate">{label}</span>
                                        {noteLabels.includes(label) && <span className="text-xs">✓</span>}
                                    </button>
                                ))
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                value={newLabel}
                                onChange={(e) => setNewLabel(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        void createAndAttachLabel();
                                    }
                                }}
                                placeholder="Create label"
                                className="flex-1 text-sm font-medium border border-gray-200 rounded-md px-2 py-1.5 outline-none focus:ring-2 focus:ring-gray-200"
                            />
                            <button
                                type="button"
                                onClick={() => void createAndAttachLabel()}
                                className="text-sm font-medium px-2 py-1.5 rounded-md border border-gray-200 text-muted-foreground hover:bg-muted-foreground/10 transition"
                            >
                                Add
                            </button>
                        </div>
                    </motion.div>,
                    document.body
                )}

            {/* Delete Confirmation Modal Portal */}
            {deleteConfirm && typeof document !== 'undefined' &&
                createPortal(
                    <AnimatePresence>
                        {deleteConfirm && (
                            <>
                                {/* Backdrop */}
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    onClick={() => setDeleteConfirm(false)}
                                    className="fixed inset-0 bg-black/50 z-40"
                                />

                                {/* Dialog */}
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                    className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl p-6 max-w-sm w-full mx-4 z-50"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    {/* Icon */}
                                    <div className="flex justify-center mb-4">
                                        <div className="bg-red-100 p-3 rounded-full">
                                            <Trash2 size={24} className="text-red-600" />
                                        </div>
                                    </div>

                                    {/* Title */}
                                    <h3 className="text-lg font-semibold text-center text-gray-900 mb-2">
                                        Delete Note?
                                    </h3>

                                    {/* Message */}
                                    <p className="text-sm text-gray-600 text-center mb-6">
                                        This action cannot be undone. The note "{note.title || 'Untitled'}" will be permanently deleted.
                                    </p>

                                    {/* Buttons */}
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => setDeleteConfirm(false)}
                                            className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={() => {
                                                onDelete(note.id);
                                                setDeleteConfirm(false);
                                            }}
                                            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>,
                    document.body
                )}
        </motion.div>
    );
}
