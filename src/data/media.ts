/** Files present in public/, listed at build time (see astro.config.mjs). */
declare const __PUBLIC_FILES__: string[];
export const has = (path: string) => __PUBLIC_FILES__.includes(path);
