import type { APIRoute } from "astro";
import { site, categories, faqs } from "@/data/site";
import { abs } from "@/data/seo";
export const GET: APIRoute = ({ site: base }) => new Response([
  `# ${site.name}`, `> ${site.description}`,
  "## Products", categories.map((c) => `- [${c.name}](${abs(`/products/${c.slug}/`, base!)}): ${c.body}`).join("\n"),
  "## Key pages", [["About", "/about/"], ["Custom orders / OEM", "/oem/"], ["Catalogues", "/catalogues/"], ["Request a quote", "/quote/"]].map(([n, p]) => `- [${n}](${abs(p, base!)})`).join("\n"),
  "## Questions", faqs.map(([q, a]) => `### ${q}\n${a}`).join("\n\n"),
  "## Contact", `- Email: ${site.email}\n- Sales: ${site.salesEmail}\n- Phone / WhatsApp: ${site.phone}\n- Factory: ${site.address}`,
].join("\n\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
