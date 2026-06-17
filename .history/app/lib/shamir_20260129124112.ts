// ===== GF(256) arithmetic =====
function gfAdd(a: number, b: number) {
    return a ^ b;
}

function gfMul(a: number, b: number) {
    let p = 0;
    for (let i = 0; i < 8; i++) {
        if (b & 1) p ^= a;
        const hi = a & 0x80;
        a = (a << 1) & 0xff;
        if (hi) a ^= 0x1b;
        b >>= 1;
    }
    return p & 0xff;
}

function gfPow(a: number, n: number) {
    let r = 1;
    for (let i = 0; i < n; i++) r = gfMul(r, a);
    return r;
}

function gfInv(a: number) {
    if (a === 0) throw new Error("GF inverse of 0");
    return gfPow(a, 254);
}

function gfDiv(a: number, b: number) {
    return gfMul(a, gfInv(b));
}

// ===== secure random fill (handles >64k) =====
function fillRandom(buf: Uint8Array) {
    const MAX = 65536;
    for (let i = 0; i < buf.length; i += MAX) {
        crypto.getRandomValues(buf.subarray(i, i + MAX));
    }
}

// ===== Split k=2, n=3 =====
export function shamirSplit2of3(secret: Uint8Array) {
    const a1 = new Uint8Array(secret.length);
    fillRandom(a1);

    const xs = [1, 2, 3];

    return xs.map((x) => {
        const y = new Uint8Array(secret.length);
        for (let i = 0; i < secret.length; i++) {
            y[i] = gfAdd(secret[i], gfMul(a1[i], x));
        }
        return { x, y };
    });
}

// ===== Combine any 2 shares =====
export function shamirCombine2of3(
    s1: { x: number; y: Uint8Array },
    s2: { x: number; y: Uint8Array }
) {
    if (s1.y.length !== s2.y.length) throw new Error("Share size mismatch");

    const out = new Uint8Array(s1.y.length);

    const denom = gfAdd(s1.x, s2.x);
    if (denom === 0) throw new Error("Invalid shares");

    const l1 = gfDiv(s2.x, denom);
    const l2 = gfDiv(s1.x, denom);

    for (let i = 0; i < out.length; i++) {
        out[i] = gfAdd(
            gfMul(s1.y[i], l1),
            gfMul(s2.y[i], l2)
        );
    }

    return out;
}
