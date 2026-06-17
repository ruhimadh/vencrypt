'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { SecureNote } from '../lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Archive, MoreVertical, Palette, Edit, Pin } from 'lucide-react';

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
    onTogglePin: (noteId: string, isPinned: boolean) => void;
    onToggleArchive: (noteId: string, isArchived: boolean) => void;
    onChangeColor: (noteId: string, color: SecureNote['color']) => void;
}

export default function NoteCard({
    note,
    onEdit,
    onDelete,
    onTogglePin,
    onToggleArchive,
    onChangeColor,
}: NoteCardProps) {
    const colorOptions: SecureNote['color'][] = ['white', 'yellow', 'blue', 'green', 'pink', 'purple'];
    const [menuOpen, setMenuOpen] = useState(false);
    const [colorPaletteOpen, setColorPaletteOpen] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(false);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const menuContainerRef = useRef<HTMLDivElement>(null);
    const colorPaletteRef = useRef<HTMLDivElement>(null);
    const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, openUp: false });
    const [colorPalettePosition, setColorPalettePosition] = useState({ top: 0, left: 0, openUp: false });

    useEffect(() => {
        if (!menuOpen) return;

        const updateMenuPosition = () => {
            if (!menuButtonRef.current) return;

            const rect = menuButtonRef.current.getBoundingClientRect();
            const menuWidth = 192; // w-48
            const menuHeight = 210;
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
        if (!colorPaletteOpen) return;

        const updatePalettePosition = () => {
            if (!menuButtonRef.current) return;

            const rect = menuButtonRef.current.getBoundingClientRect();
            const paletteWidth = 260;
            const paletteHeight = 62;
            const offset = 8;
            const viewportPadding = 8;

            const openUp = window.innerHeight - rect.bottom < paletteHeight + offset;
            const preferredTop = openUp ? rect.top - paletteHeight - offset : rect.bottom + offset;
            const top = Math.max(
                viewportPadding,
                Math.min(preferredTop, window.innerHeight - paletteHeight - viewportPadding)
            );
            const left = Math.max(
                viewportPadding,
                Math.min(rect.right - paletteWidth, window.innerWidth - paletteWidth - viewportPadding)
            );

            setColorPalettePosition({ top, left, openUp });
        };

        updatePalettePosition();
        window.addEventListener('resize', updatePalettePosition);
        window.addEventListener('scroll', updatePalettePosition, true);

        return () => {
            window.removeEventListener('resize', updatePalettePosition);
            window.removeEventListener('scroll', updatePalettePosition, true);
        };
    }, [colorPaletteOpen]);

    useEffect(() => {
        if (!menuOpen && !colorPaletteOpen) return;

        const handleClickOutside = (e: MouseEvent) => {
            const target = e.target as Node;

            // Check if click is on button or inside menu container
            if (
                menuButtonRef.current?.contains(target) ||
                menuContainerRef.current?.contains(target) ||
                colorPaletteRef.current?.contains(target)
            ) {
                return;
            }

            setMenuOpen(false);
            setColorPaletteOpen(false);
        };

        // Use capture phase to catch clicks early
        document.addEventListener('mousedown', handleClickOutside, true);
        return () => document.removeEventListener('mousedown', handleClickOutside, true);
    }, [menuOpen, colorPaletteOpen]);

    return (
        <motion.div
            whileHover={{ y: -2 }}
            className={`${colorMap[note.color].bg} border ${colorMap[note.color].border} rounded-lg p-4 cursor-pointer transition-all group hover:shadow-md relative`}
            onClick={(e) => {
                // Only edit if clicking on content area, not the footer with menu
                if ((e.target as HTMLElement).closest('div.flex.items-center.justify-end')) {
                    return;
                }
                setMenuOpen(false);
                setColorPaletteOpen(false);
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
                            setColorPaletteOpen(false);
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
                                            setColorPaletteOpen(true);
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
                                            setDeleteConfirm(true);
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

            {/* Color Palette Portal */}
            {colorPaletteOpen && typeof document !== 'undefined' &&
                createPortal(
                    <AnimatePresence>
                        {colorPaletteOpen && (
                            <motion.div
                                ref={colorPaletteRef}
                                initial={{ opacity: 0, y: colorPalettePosition.openUp ? 8 : -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: colorPalettePosition.openUp ? 8 : -8 }}
                                style={{
                                    position: 'fixed',
                                    top: `${colorPalettePosition.top}px`,
                                    left: `${colorPalettePosition.left}px`,
                                    zIndex: 60,
                                }}
                                className="bg-white border border-gray-200 rounded-2xl shadow-xl p-2"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="flex items-center gap-2">
                                    {colorOptions.map((c) => (
                                        <button
                                            key={c}
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onChangeColor(note.id, c);
                                                setColorPaletteOpen(false);
                                            }}
                                            title={`Set ${c} color`}
                                            className={`h-8 w-8 rounded-full border transition-transform hover:scale-105 ${note.color === c ? 'ring-2 ring-offset-2 ring-violet-500' : ''} ${
                                                c === 'white'
                                                    ? 'bg-white border-gray-300'
                                                    : c === 'yellow'
                                                        ? 'bg-yellow-300 border-yellow-300'
                                                        : c === 'blue'
                                                            ? 'bg-blue-300 border-blue-300'
                                                            : c === 'green'
                                                                ? 'bg-green-300 border-green-300'
                                                                : c === 'pink'
                                                                    ? 'bg-pink-300 border-pink-300'
                                                                    : 'bg-purple-300 border-purple-300'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>,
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
