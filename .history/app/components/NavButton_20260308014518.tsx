'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '../lib/utils';

interface NavButtonProps {
    href: string;
    isActive: boolean;
    children: React.ReactNode;
}

export const NavButton: React.FC<NavButtonProps> = ({ href, isActive, children }) => {
    const [isHovered, setIsHovered] = React.useState(false);

    const baseStyle: React.CSSProperties = {
        fontSize: '0.66rem',
        fontWeight: 700,
        letterSpacing: '0.24em',
        textTransform: 'uppercase',
        border: '1px solid #000',
        borderRadius: '2px',
        padding: '0.55rem 1.7rem',
        cursor: 'pointer',
        transition: 'background 0.2s, color 0.2s',
        width: '100%',
        textAlign: 'left',
    };

    const activeStyle: React.CSSProperties = {
        color: '#000',
        background: '#fff',
    };

    const inactiveStyle: React.CSSProperties = {
        color: '#fff',
        background: '#000',
    };

    const hoverStyle: React.CSSProperties = {
        color: '#000',
        background: '#fff',
    };

    const style = {
        ...baseStyle,
        ...(isActive ? activeStyle : inactiveStyle),
        ...(isHovered ? hoverStyle : {}),
    };

    return (
        <Link href={href} passHref>
            <button
                style={style}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="flex items-center gap-3"
            >
                {children}
            </button>
        </Link>
    );
};
