"use client";

import { useRef } from "react";
import { shamirCombine2of3 } from "../lib/shamir";

export default function ShamirRecoverPage() {
    const s1Ref = useRef<HTMLInputElement>(null);
    const s2Ref = useRef<HTMLInputElement>(null);

    function parseShareIndex(name: string) {
        const m = name.match(/share_(\d)/);
        if (!m) throw new Error("Filename must be share_X.bin");
        return Number(m[1]);
    }

    async function handleRecover() {
        const f1 = s1Ref.current?.files?.[0];
        const f2 = s2Ref.current?.files?.[0];

        if (!f1 || !f2) return alert("Select two share files");

        const b1 = new Uint8Array(await f1.arrayBuffer());
        const b2 = new Uint8Array(await f2.arrayBuffer());

        const x1 = parseShareIndex(f1.name);
        const x2 = parseShareIndex(f2.name);

        const recovered = shamirCombine2of3(
            { x: x1, y: b1 },
            { x: x2, y: b2 }
        );

        const blob = new Blob([recovered]);
        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = "recovered.enc";
        a.click();

        URL.revokeObjectURL(url);

        alert("✅ Encrypted file reconstructed — now decrypt it");
    }

    return (
        <main style={{ maxWidth: 520, margin: "60px auto" }}>
            <h2>Recover Encrypted File from Shares</h2>

            <label>Share file 1</label><br />
            <input ref={s1Ref} type="file" accept=".bin" />
            <br /><br />

            <label>Share file 2</label><br />
            <input ref={s2Ref} type="file" accept=".bin" />
            <br /><br />

            <button onClick={handleRecover}>
                Recover Encrypted File
            </button>
        </main>
    );
}
