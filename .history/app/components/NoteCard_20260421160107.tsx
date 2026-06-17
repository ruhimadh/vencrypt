'use client';

import React from 'react';
import { SecureNote } from '../lib/types';
import { motion } from 'framer-motion';
import { Trash2, Pin, Archive } from 'lucide-react';

const colorMap = {
    yellow: 'bg-yellow-100 dark:bg-yellow-900 border-yellow-300 dark:border-yellow-700',
    blue: 'bg-blue-100 dark:bg-blue-900 border-blue-300 dark:border-blue-700',
    green: 'bg-green-100 dark:bg-green-900 border-green-300 dark:border-green-700',
    pink: 'bg-pink-100 dark:bg-pink-900 border-pink-300 dark:border-pink-700',
    purple: 'bg-purple-100 dark:bg-purple-900 border-purple-300 dark:border-purple-700',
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
    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString();
    };

    return (
        <motion.div
            whileHover={{ y: -4 }}
            className={`${colorMap[note.color]} border-l-4 rounded-lg p-4 cursor-pointer transition-all group relative`}
            onClick={() => onEdit(note)}
        >
            {/* Gradient overlay on hover */}
            <div className="absolute inset-0 rounded-lg bg-black/0 group-hover:bg-black/5 transition-all" />

            <div className="relative z-10 flex flex-col h-full">
                {/* Title */}
                <h3 className="font-semibold text-gray-900 dark:text-white truncate pr-8 mb-2 text-sm">
                    {note.title || 'Untitled'}
                </h3>

                {/* Content Preview */}
                <p className="text-gray-700 dark:text-gray-300 text-xs line-clamp-3 mb-3 flex-grow">
                    {note.content || 'No content'}
                </p>

                {/* Footer */}
                <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
                    <span>{formatDate(note.updated_at)}</span>

                    {/* Action Buttons */}
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onTogglePin(note.id, note.is_pinned);
                            }}
                            className={`p-1 rounded hover:bg-black/10 transition ${
                                note.is_pinned ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
                            }`}
                            title={note.is_pinned ? 'Unpin' : 'Pin'}
                        >
                            <Pin size={14} />
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onToggleArchive(note.id, note.is_archived);
                            }}
                            className="p-1 rounded hover:bg-black/10 text-gray-500 dark:text-gray-400 transition"
                            title="Archive"
                        >
                            <Archive size={14} />
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                if (window.confirm('Delete this note?')) {
                                    onDelete(note.id);
                                }
                            }}
                            className="p-1 rounded hover:bg-red-200 dark:hover:bg-red-900 text-red-600 dark:text-red-400 transition"
                            title="Delete"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
