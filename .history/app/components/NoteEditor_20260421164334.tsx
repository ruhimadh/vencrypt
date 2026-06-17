'use client';

import React, { useState, useEffect } from 'react';
import { SecureNote } from '../lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { Button } from '../lib/ui/button';

const colorOptions: SecureNote['color'][] = ['yellow', 'blue', 'green', 'pink', 'purple'];

const colorMap = {
    yellow: { bg: 'bg-yellow-50', border: 'border-yellow-200', dot: 'bg-yellow-300', accent: 'bg-yellow-100' },
    blue: { bg: 'bg-blue-50', border: 'border-blue-200', dot: 'bg-blue-300', accent: 'bg-blue-100' },
    green: { bg: 'bg-green-50', border: 'border-green-200', dot: 'bg-green-300', accent: 'bg-green-100' },
    pink: { bg: 'bg-pink-50', border: 'border-pink-200', dot: 'bg-pink-300', accent: 'bg-pink-100' },
    purple: { bg: 'bg-purple-50', border: 'border-purple-200', dot: 'bg-purple-300', accent: 'bg-purple-100' },
};

interface NoteEditorProps {
    note?: SecureNote | null;
    onSave: (title: string, content: string, color: SecureNote['color']) => Promise<void>;
    onClose: () => void;
}

export default function NoteEditor({ note, onSave, onClose }: NoteEditorProps) {
    const [title, setTitle] = useState(note?.title || '');
    const [content, setContent] = useState(note?.content || '');
    const [color, setColor] = useState<SecureNote['color']>(note?.color || 'yellow');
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

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            >
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                    className={`${colorMap[color].bg} border-2 ${colorMap[color].border} rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col`}
                >
                    {/* Header */}
                    <div className={`flex items-center justify-between p-4 border-b ${colorMap[color].border} ${colorMap[color].accent}`}>
                        <div className="flex-1">
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Note title..."
                                className="w-full text-lg font-semibold bg-transparent text-gray-900 placeholder-gray-400 outline-none"
                            />
                        </div>

                        {/* Save Status Indicator */}
                        {saveStatus && (
                            <motion.div
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 10 }}
                                className="flex items-center gap-2 text-xs text-gray-600 ml-4"
                            >
                                {saveStatus === 'saving' ? (
                                    <>
                                        <div className="w-3 h-3 rounded-full border-2 border-gray-300 border-t-gray-600 animate-spin" />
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

                        <button
                            onClick={onClose}
                            className="ml-4 p-2 hover:bg-gray-200 rounded transition text-gray-600"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 overflow-auto p-4">
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Start typing..."
                            className="w-full h-full bg-transparent text-gray-900 placeholder-gray-400 outline-none resize-none text-sm"
                        />
                    </div>

                    {/* Footer */}
                    <div className={`p-4 border-t ${colorMap[color].border} ${colorMap[color].accent} flex items-center justify-between gap-2`}>
                        {/* Color Picker */}
                        <div className="flex gap-2">
                            {colorOptions.map((c) => (
                                <button
                                    key={c}
                                    onClick={() => setColor(c)}
                                    className={`w-5 h-5 rounded-full transition-all ${color === c
                                        ? 'ring-2 ring-offset-2 ring-gray-400 scale-110'
                                        : 'opacity-60 hover:opacity-100'
                                        }`}
                                    style={{
                                        backgroundColor: colorBorderMap[c]
                                            .replace('border-l-4 border-', '')
                                            .replace('gray-600', '#4B5563')
                                            .replace('gray-400', '#9CA3AF')
                                            .replace('black', '#000000')
                                            .replace('gray-500', '#6B7280')
                                            .replace('gray-300', '#D1D5DB'),
                                    }}
                                    title={c}
                                />
                            ))}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={onClose}
                                className="border-gray-300 text-gray-700"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="bg-black hover:bg-gray-800 text-white"
                            >
                                {isSaving ? 'Saving...' : note ? 'Update' : 'Create'}
                            </Button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
