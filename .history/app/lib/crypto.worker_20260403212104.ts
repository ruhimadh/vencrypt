// Web Worker for CPU-intensive crypto operations
import { encryptData, decryptData } from './crypto';

type WorkerMessage =
    | { type: 'encrypt'; data: Uint8Array; key: string; }
    | { type: 'decrypt'; data: Uint8Array; key: string; };

self.onmessage = async (event: MessageEvent<WorkerMessage>) => {
    try {
        const { type, data, key } = event.data;

        // Reconstruct CryptoKey from raw bytes
        const keyBytes = Uint8Array.from(atob(key), c => c.charCodeAt(0));
        const cryptoKey = await crypto.subtle.importKey(
            'raw',
            keyBytes,
            { name: 'AES-GCM' },
            false,
            type === 'encrypt' ? ['encrypt'] : ['decrypt']
        );

        let result: Uint8Array;
        if (type === 'encrypt') {
            result = await encryptData(cryptoKey, data);
        } else {
            result = await decryptData(cryptoKey, data);
        }

        self.postMessage({
            success: true,
            result: result.buffer,
        }, [result.buffer]);

    } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unknown error';
        self.postMessage({ success: false, error: msg });
    }
};
