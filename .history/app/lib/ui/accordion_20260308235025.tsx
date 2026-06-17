'use client';

import { useState } from 'react';

interface AccordionItem {
    id: string;
    title: string;
    content: string;
}

interface AccordionProps {
    items: AccordionItem[];
}

export function Accordion({ items }: AccordionProps) {
    const [openId, setOpenId] = useState<string | null>(null);

    return (
        <div className="space-y-0 border border-gray-200 rounded-sm">
            {items.map((item, index) => (
                <div
                    key={item.id}
                    style={{
                        borderBottom: index < items.length - 1 ? '1px solid #f0f0f0' : 'none',
                    }}
                >
                    <button
                        onClick={() => setOpenId(openId === item.id ? null : item.id)}
                        className="w-full px-6 py-4 text-left hover:bg-gray-50 transition-colors"
                        style={{
                            fontSize: '0.975rem',
                            fontWeight: 500,
                            color: '#000',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '1rem',
                        }}
                    >
                        <span>{item.title}</span>
                        <span
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '20px',
                                height: '20px',
                                transform: openId === item.id ? 'rotate(180deg)' : 'rotate(0deg)',
                                transition: 'transform 0.2s ease',
                                color: 'rgba(0,0,0,0.5)',
                                fontSize: '16px',
                                flexShrink: 0,
                            }}
                        >
                            ▼
                        </span>
                    </button>
                    {openId === item.id && (
                        <div
                            style={{
                                padding: '0 1.5rem 1.5rem 1.5rem',
                                fontSize: '0.875rem',
                                color: 'rgba(0,0,0,0.55)',
                                lineHeight: 1.8,
                                backgroundColor: '#fafafa',
                            }}
                        >
                            {item.content}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
