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
        <>
            <div className="vault-accordion">
                {items.map((item, index) => {
                    const isOpen = openId === item.id;
                    return (
                        <div
                            key={item.id}
                            className={`vault-accordion__item${isOpen ? ' is-open' : ''}`}
                            style={{
                                borderBottom: index < items.length - 1 ? '1px solid #f0f0f0' : 'none',
                            }}
                        >
                            <button
                                onClick={() => setOpenId(isOpen ? null : item.id)}
                                className="vault-accordion__trigger"
                                aria-expanded={isOpen}
                            >
                                <span>{item.title}</span>
                                <span className="vault-accordion__icon" aria-hidden="true">
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <line x1="8" y1="2" x2="8" y2="14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" className="vault-accordion__icon-v" />
                                        <line x1="2" y1="8" x2="14" y2="8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                                    </svg>
                                </span>
                            </button>
                            {/* grid-template-rows 0fr→1fr: animates to exact content height */}
                            <div className="vault-accordion__body">
                                <div className="vault-accordion__inner">
                                    <div className="vault-accordion__content">
                                        {item.content}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <style>{`
                .vault-accordion {
                    border: 1px solid #e8e8e8;
                    border-radius: 3px;
                    overflow: hidden;
                }

                /* ── Trigger ── */
                .vault-accordion__trigger {
                    width: 100%;
                    padding: 1.15rem 1.5rem;
                    text-align: left;
                    font-size: 0.975rem;
                    font-weight: 500;
                    color: #000;
                    text-transform: uppercase;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 1rem;
                    background: transparent;
                    border: none;
                    cursor: pointer;
                    transition: background-color 0.35s ease;
                }
                .vault-accordion__trigger:hover {
                    background: #000;
                    color: #fff;
                }

                /* ── Icon ── */
                .vault-accordion__icon {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    width: 28px;
                    height: 28px;
                    flex-shrink: 0;
                    color: rgba(0,0,0,0.35);
                    transition: color 0.35s ease, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
                }
                .vault-accordion__trigger:hover .vault-accordion__icon {
                    color: rgba(0,0,0,0.7);
                }
                /* Vertical line fades out when open (+ becomes –) */
                .vault-accordion__icon-v {
                    transition: opacity 0.4s ease, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
                }
                .is-open .vault-accordion__icon {
                    transform: rotate(90deg);
                    color: rgba(0,0,0,0.7);
                }
                .is-open .vault-accordion__icon-v {
                    opacity: 0;
                }

                /* ── Body — the magic: grid-template-rows 0fr → 1fr ── */
                .vault-accordion__body {
                    display: grid;
                    grid-template-rows: 0fr;
                    transition: grid-template-rows 0.55s cubic-bezier(0.32, 0.72, 0, 1);
                }
                .is-open .vault-accordion__body {
                    grid-template-rows: 1fr;
                }

                /* Inner wrapper — overflow hidden is required for the grid trick */
                .vault-accordion__inner {
                    overflow: hidden;
                }

                /* Content — opacity for a gentle fade-in that lags behind the height */
                .vault-accordion__content {
                    padding: 0 1.5rem 1.4rem 1.5rem;
                    font-size: 0.875rem;
                    color: rgba(0,0,0,0.50);
                    line-height: 1.85;
                    opacity: 0;
                    transform: translateY(6px);
                    transition: opacity 0.45s ease 0.08s, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.06s;
                }
                .is-open .vault-accordion__content {
                    opacity: 1;
                    transform: translateY(0);
                }
            `}</style>
        </>
    );
}
