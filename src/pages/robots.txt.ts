import type { APIRoute } from "astro";
import { abs } from "@/data/seo";
export const GET: APIRoute = ({ site }) => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${abs("/sitemap.xml", site!)}\n`);
