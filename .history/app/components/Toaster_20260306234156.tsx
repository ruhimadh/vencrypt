'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';
import { subscribeToasts, dismiss, ToastItem } from '../lib/toast-store';

function ToastCard({ item }: { item: ToastItem }) {
    const isError   = item.type === 'error';
    const isSuccess = item.type === 'success';

    return (
        <div
            className="animate-in slide-in-from-right-4 fade-in-0 duration-200"
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.7rem 0.8rem 0.7rem 1rem',
                background: isError ? '#dc2626' : '#111',
                color: '#fff',
                fontSize: '0.68rem',
                fontWeight: 700,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                borderRadius: '2px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.22)',
                minWidth: '220px',
                maxWidth: '360px',
                pointerEvents: 'auto',
                userSelect: 'none',
            }}
        >
            {isSuccess && <CheckCircle2 style={{ width: 14, height: 14, flexShrink: 0, opacity: 0.9 }} />}
            {isError   && <XCircle      style={{ width: 14, height: 14, flexShrink: 0, opacity: 0.9 }} />}
            {!isSuccess && !isError && <Info style={{ width: 14, height: 14, flexShrink: 0, opacity: 0.9 }} />}
            <span style={{ flex: 1 }}>{item.message}</span>
            <button
                onClick={() => dismiss(item.id)}
                style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'rgba(255,255,255,0.65)', padding: '0 0 0 0.3rem',
                    lineHeight: 1, display: 'flex', alignItems: 'center',
                }}
            >
                <X style={{ width: 12, height: 12 }} />
            </button>
        </div>
    );
}

export function Toaster() {
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return subscribeToasts(setToasts);
    }, []);

    if (!mounted || toasts.length === 0) return null;

    return createPortal(
        <div
            style={{
                position: 'fixed',
                bottom: '1.5rem',
                right: '1.5rem',
                zIndex: 99999,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem',
                alignItems: 'flex-end',
                pointerEvents: 'none',
            }}
        >
            {toasts.map(t => <ToastCard key={t.id} item={t} />)}
        </div>,
        document.body
    );
}
