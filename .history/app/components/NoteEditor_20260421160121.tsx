'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { SecureNote } from '../lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { Button } from '../lib/ui/button';

const colorOptions: SecureNote['color'][] = ['yellow', 'blue', 'green', 'pink', 'purple'];

const colorMap = {
    yellow: { bg: 'bg-yellow-100 dark:bg-yellow-900', border: 'border-yellow-300 dark:border-yellow-700', dot: 'bg-yellow-400' },
    blue: { bg: 'bg-blue-100 dark:bg-blue-900', border: 'border-blue-300 dark:border-blue-700', dot: 'bg-blue-400' },
    green: { bg: 'bg-green-100 dark:bg-green-900', border: 'border-green-300 dark:border-green-700', dot: 'bg-green-400' },
    pink: { bg: 'bg-pink-100 dark:bg-pink-900', border: 'border-pink-300 dark:border-pink-700', dot: 'bg-pink-400' },
    purple: { bg: 'bg-purple-100 dark:bg-purple-900', border: 'border-purple-300 dark:border-purple-700', dot: 'bg-purple-400' },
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

    // Auto-save effect
    useEffect(() => {
        // Clear existing timer
        if (autoSaveTimer) {
            clearTimeout(autoSaveTimer);
        }

        // If editing existing note and content changed, set up auto-save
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
            }, 1500); // Save after 1.5 seconds of inactivity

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
                    className={`${colorMap[color].bg} ${colorMap[color].border} border rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col`}
                >
                    {/* Header */}
                    <div className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                        <div className="flex-1">
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Note title..."
                                className="w-full text-xl font-bold bg-transparent text-gray-900 dark:text-white placeholder-gray-400 outline-none"
                            />
                        </div>

                        {/* Save Status Indicator */}
                        {saveStatus && (
                            <motion.div
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 10 }}
                                className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 ml-4"
                            >
                                {saveStatus === 'saving' ? (
                                    <>
                                        <div className="w-4 h-4 rounded-full border-2 border-blue-400 border-t-blue-600 animate-spin" />
                                        <span>Saving...</span>
                                    </>
                                ) : (
                                    <>
                                        <Check size={16} className="text-green-600" />
                                        <span>Saved</span>
                                    </>
                                )}
                            </motion.div>
                        )}

                        <button
                            onClick={onClose}
                            className="ml-4 p-2 hover:bg-black/10 dark:hover:bg-white/10 rounded-lg transition text-gray-600 dark:text-gray-400"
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
                            className="w-full h-full bg-transparent text-gray-900 dark:text-white placeholder-gray-400 outline-none resize-none text-base"
                        />
                    </div>

                    {/* Footer */}
                    <div className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm p-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                        {/* Color Picker */}
                        <div className="flex gap-2">
                            {colorOptions.map((c) => (
                                <button
                                    key={c}
                                    onClick={() => setColor(c)}
                                    className={`w-6 h-6 rounded-full ${colorMap[c].dot} transition-transform ${
                                        color === c ? 'scale-125 ring-2 ring-offset-2 ring-gray-400' : 'hover:scale-110'
                                    }`}
                                    title={c}
                                />
                            ))}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={onClose}
                                className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="bg-blue-600 hover:bg-blue-700 text-white"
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
