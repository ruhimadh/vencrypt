'use client';

import React, { useState } from 'react';
import { SecureNote } from '../lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Archive, MoreVertical, Palette, Edit } from 'lucide-react';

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
            whileHover={{ y: -2 }}
            className={`${colorMap[note.color].bg} border ${colorMap[note.color].border} rounded-lg p-4 cursor-pointer transition-all group hover:shadow-md`}
            onClick={() => onEdit(note)}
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
                <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{formatDate(note.updated_at)}</span>

                    {/* Action Buttons */}
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onTogglePin(note.id, !note.is_pinned);
                            }}
                            className={`p-1 rounded hover:bg-opacity-30 transition ${note.is_pinned ? 'text-black' : 'text-gray-400 hover:text-gray-600'
                                }`}
                            title={note.is_pinned ? 'Unpin' : 'Pin'}
                        >
                            <Pin size={14} fill={note.is_pinned ? 'currentColor' : 'none'} />
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onToggleArchive(note.id, !note.is_archived);
                            }}
                            className="p-1 rounded hover:bg-opacity-30 text-gray-400 hover:text-gray-600 transition"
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
                            className="p-1 rounded hover:bg-red-50 text-red-500 hover:text-red-600 transition"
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
