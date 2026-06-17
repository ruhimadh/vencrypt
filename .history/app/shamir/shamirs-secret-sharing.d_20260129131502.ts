declare module "shamirs-secret-sharing" {
    interface SplitOptions {
        shares: number;
        threshold: number;
    }

    function split(
        secret: Uint8Array,
        options: SplitOptions
    ): Uint8Array[];

    function combine(shares: Uint8Array[]): Uint8Array;

    export { split, combine };
}