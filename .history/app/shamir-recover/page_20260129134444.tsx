"use client";

import { useRef } from "react";
import sss from "shamirs-secret-sharing";
import { base64ToBytes } from "../lib/shamir";

export default function ShamirRecoverPage() {
    const s1Ref = useRef<HTMLInputElement>(null);
    const s2Ref = useRef<HTMLInputElement>(null);

    async function handleRecover() {
        const f1 = s1Ref.current?.files?.[0];
        const f2 = s2Ref.current?.files?.[0];

        if (!f1 || !f2) return alert("Select two shares");

        const share1 = new Uint8Array(await f1.arrayBuffer());
        const share2 = new Uint8Array(await f2.arrayBuffer());

        const combined = sss.combine([share1, share2]);

        // decode base64 text
        const b64 = new TextDecoder().decode(combined);

        // convert back to encrypted bytes
        const encBytes = base64ToBytes(b64);

        // download recovered.enc
        const blob = new Blob([encBytes]);
        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = "recovered.enc";
        a.click();

        URL.revokeObjectURL(url);

        alert("✅ Encrypted file recovered — now decrypt it");
    }

    return (
        <main style={{ maxWidth: 520, margin: "60px auto" }}>
            <h2>Recover Encrypted File</h2>

            <label>Share 1</label><br />
            <input ref={s1Ref} type="file" />
            <br /><br />

            <label>Share 2</label><br />
            <input ref={s2Ref} type="file" />
            <br /><br />

            <button onClick={handleRecover}>
                Recover
            </button>
        </main>
    );
}
