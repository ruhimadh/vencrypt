
// 1. DERIVE MASTER KEY (based on Username)
export async function deriveMasterKey(username: string, password: string): Promise<CryptoKey> {
    const enc = new TextEncoder();

    // A. Generate Deterministic Salt (SHA-256 of username)
    // for jabir(username) its gets same salt every time, but different for different usernames
    const userBytes = enc.encode(username);
    const hashBuffer = await crypto.subtle.digest("SHA-256", userBytes);
    const salt = new Uint8Array(hashBuffer).slice(0, 16); // Use first 16 bytes as salt

    // B. takes Password
    const keyMaterial = await crypto.subtle.importKey(
        "raw", enc.encode(password), { name: "PBKDF2" }, false, ["deriveKey"]
    );

    // C. take the salt (username hash) and password to derive a strong key using PBKDF2
    return crypto.subtle.deriveKey(
        { name: "PBKDF2", salt: salt, iterations: 100_000, hash: "SHA-256" },
        keyMaterial,
        { name: "AES-GCM", length: 256 },
        true, // exportable so we can persist to sessionStorage
        ["encrypt", "decrypt"]
    );
}

// 1b. EXPORT key to base64 string (for sessionStorage)
export async function exportMasterKey(key: CryptoKey): Promise<string> {
    const raw = await crypto.subtle.exportKey("raw", key);
    return btoa(String.fromCharCode(...new Uint8Array(raw)));
}

// 1c. IMPORT key from base64 string (for session restore)
export async function importMasterKey(b64: string): Promise<CryptoKey> {
    const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    return crypto.subtle.importKey(
        "raw", raw, { name: "AES-GCM" }, true, ["encrypt", "decrypt"]
    );
}

// 2. ENCRYPT DATA (Used for both Files and Catalog)
export async function encryptData(key: CryptoKey, data: Uint8Array): Promise<Uint8Array> {
    const iv = crypto.getRandomValues(new Uint8Array(12)); // Always random IV

    const cipherBuffer = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        data as any as ArrayBuffer
    );

    // Combine IV + Ciphertext (we need IV to decrypt later)
    const combined = new Uint8Array(iv.length + cipherBuffer.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(cipherBuffer), iv.length);

    return combined;
}

// 3. DECRYPT DATA
export async function decryptData(key: CryptoKey, data: Uint8Array): Promise<Uint8Array> {
    // Extract IV (first 12 bytes)
    const iv = data.slice(0, 12);
    const ciphertext = data.slice(12);

    return new Uint8Array(await crypto.subtle.decrypt(
        { name: "AES-GCM", iv },
        key,
        ciphertext
    ));
}

// 4 Helper: Hash password for Login only (Destroys the original)
export async function hashPasswordForNet(password: string) {
    const enc = new TextEncoder();
    const hash = await crypto.subtle.digest("SHA-256", enc.encode(password));

    // 👇 MAKE SURE THIS 'return' IS HERE
    return Array.from(new Uint8Array(hash))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}