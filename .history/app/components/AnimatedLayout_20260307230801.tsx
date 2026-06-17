"use client"

import { motion } from "framer-motion";
import React from "react";

export function AnimatedLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="relative min-h-screen overflow-hidden bg-background">
            <div className="absolute inset-0 z-0 grid-lines" />
            <div className="relative z-10">
                {children}
            </div>
        </div>
    )
}