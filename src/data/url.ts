import { has } from "./media";
export { has };
/** Prefixes the base path (for username.github.io/repo) and adds the trailing slash to page links. */
export function u(href: string): string {
  if (!href.startsWith("/")) return href;
  const [, path = "", rest = ""] = /^([^?#]*)(.*)$/.exec(href) ?? [];
  const slash = path.endsWith("/") || /\.\w+$/.test(path) ? path : `${path}/`;
  return import.meta.env.BASE_URL.replace(/\/$/, "") + slash + rest;
}
