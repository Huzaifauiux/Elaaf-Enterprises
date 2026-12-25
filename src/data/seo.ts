import { site, categories } from "./site";
import { u } from "./url";
export const paths = ["/", "/about/", "/products/", ...categories.map((c) => `/products/${c.slug}/`), "/oem/", "/design-studio/", "/catalogues/", "/quote/", "/contact/", "/privacy/", "/terms/"];
export const abs = (path: string, base: URL) => new URL(u(path), base).href;
export function graph(base: URL, url: string, title: string, description: string) {
  const home = abs("/", base);
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [
    { "@type": "Organization", "@id": `${home}#org`, name: site.name, url: home, logo: abs(site.logo, base), description: site.description, foundingDate: "2000", email: site.email, telephone: site.phone,
      address: { "@type": "PostalAddress", streetAddress: site.address.split(", Sialkot")[0], addressLocality: "Sialkot", addressRegion: "Punjab", addressCountry: "PK" },
      knowsAbout: categories.map((c) => c.name) },
    { "@type": "WebSite", "@id": `${home}#website`, url: home, name: site.name, publisher: { "@id": `${home}#org` } },
    { "@type": "WebPage", url, name: title, description, isPartOf: { "@id": `${home}#website` }, about: { "@id": `${home}#org` } },
  ] }).replace(/</g, "\\u003c");
}
