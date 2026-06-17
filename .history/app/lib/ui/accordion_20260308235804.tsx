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
    const [hoverId, setHoverId] = useState<string | null>(null);

    return (
        <div className="space-y-0 border border-gray-200 rounded-sm" style={{ overflow: 'hidden' }}>
            {items.map((item, index) => (
                <div
                    key={item.id}
                    style={{
                        borderBottom: index < items.length - 1 ? '1px solid #f0f0f0' : 'none',
                    }}
                >
                    <button
                        onClick={() => setOpenId(openId === item.id ? null : item.id)}
                        className="w-full px-6 py-4 text-left"
                        style={{
                            fontSize: '0.975rem',
                            fontWeight: 500,
                            color: '#000',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '1rem',
                            background: hoverId === item.id ? 'rgba(0,0,0,0.04)' : 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            transition: 'background-color 0.25s ease',
                        }}
                        onMouseEnter={() => setHoverId(item.id)}
                        onMouseLeave={() => setHoverId(null)}
                    >
                        <span>{item.title}</span>
                        <span
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '32px',
                                height: '32px',
                                transform: openId === item.id ? 'rotate(45deg)' : 'rotate(0deg)',
                                transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.25s ease, scale 0.25s ease',
                                color: hoverId === item.id ? '#000' : 'rgba(0,0,0,0.6)',
                                fontSize: '28px',
                                fontWeight: 200,
                                flexShrink: 0,
                                scale: hoverId === item.id ? '1.15' : '1',
                            }}
                        >
                            +
                        </span>
                    </button>
                    <div
                        style={{
                            maxHeight: openId === item.id ? '2000px' : '0px',
                            overflow: 'hidden',
                            transition: 'max-height 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                            opacity: openId === item.id ? 1 : 0,
                            willChange: 'max-height, opacity',
                        }}
                    >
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
                    </div>
                </div>
            ))}
        </div>
    );
}
