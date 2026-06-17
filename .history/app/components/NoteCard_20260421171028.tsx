'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { SecureNote } from '../lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Archive, MoreVertical, Palette, Edit, Pin } from 'lucide-react';

const colorMap = {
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
    onTogglePin: (noteId: string, isPinned: boolean) => void;
    onToggleArchive: (noteId: string, isArchived: boolean) => void;
}

export default function NoteCard({
    note,
    onEdit,
    onDelete,
    onTogglePin,
    onToggleArchive,
}: NoteCardProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(false);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const menuContainerRef = useRef<HTMLDivElement>(null);
    const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });

    useEffect(() => {
        if (menuOpen && menuButtonRef.current) {
            const rect = menuButtonRef.current.getBoundingClientRect();
            setMenuPosition({
                top: rect.bottom + window.scrollY + 4,
                left: rect.right + window.scrollX - 200,
            });
        }
    }, [menuOpen]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                menuOpen &&
                menuButtonRef.current &&
                !menuButtonRef.current.contains(e.target as Node) &&
                menuContainerRef.current &&
                !menuContainerRef.current.contains(e.target as Node)
            ) {
                setMenuOpen(false);
            }
        };

        if (menuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [menuOpen]);

    return (
        <motion.div
            whileHover={{ y: -2 }}
            className={`${colorMap[note.color].bg} border ${colorMap[note.color].border} rounded-lg p-4 cursor-pointer transition-all group hover:shadow-md relative`}
            onClick={() => {
                setMenuOpen(false);
                onEdit(note);
            }}
        >
            <div className="flex flex-col h-full">
                {/* Title */}
                <h3 className={`font-semibold ${colorMap[note.color].text} truncate pr-8 mb-2 text-sm`}>
                    {note.title || 'Untitled'}
                </h3>

                {/* Content Preview */}
                <p className="text-gray-700 text-xs line-clamp-3 mb-3 grow">
                    {note.content || 'No content'}
                </p>

                {/* Footer */}
                <div className="flex items-center justify-end text-xs text-gray-500 relative">
                    {/* Three-Dot Menu */}
                    <button
                        ref={menuButtonRef}
                        onClick={(e) => {
                            e.stopPropagation();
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
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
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

                                    {/* Color */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onEdit(note);
                                            setMenuOpen(false);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition"
                                    >
                                        <Palette size={14} />
                                        Color
                                    </button>

                                    {/* Pin */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onTogglePin(note.id, !note.is_pinned);
                                            setMenuOpen(false);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition"
                                    >
                                        <Pin size={14} />
                                        {note.is_pinned ? 'Unpin' : 'Pin'}
                                    </button>

                                    {/* Archive */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onToggleArchive(note.id, !note.is_archived);
                                            setMenuOpen(false);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition"
                                    >
                                        <Archive size={14} />
                                        {note.is_archived ? 'Unarchive' : 'Archive'}
                                    </button>

                                    {/* Delete */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (window.confirm('Delete this note?')) {
                                                onDelete(note.id);
                                            }
                                            setMenuOpen(false);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition border-t border-gray-200"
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
        </motion.div>
    );
}
