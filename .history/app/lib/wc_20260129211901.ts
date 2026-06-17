import { WebCrypt } from "webcrypt";

declare global {
    var __wc: WebCrypt | undefined;
}

export const wc = globalThis.__wc ?? new WebCrypt();

if (process.env.NODE_ENV !== "production") {
    globalThis.__wc = wc;
}
