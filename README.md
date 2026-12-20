# SEO · AEO · GEO: next steps for Elaaf Enterprises & Admire Sports

The two `-SEO.zip` packages contain everything that can be fixed in the exported HTML. This file covers what **can't** be fixed there, what to verify, and what moves rankings most.

## 1. Deploy and verify (15 minutes)
1. Copy the zip contents into each GitHub repo (same folder structure), commit to `main`.
2. Open `view-source:` on `/about` and confirm the new title and canonical.
3. Open `/robots.txt`, `/sitemap.xml`, `/llms.txt` on each domain.
4. Test one URL per site in Google's Rich Results Test and validator.schema.org.
5. Add both domains to **Google Search Console** and **Bing Webmaster Tools** (DNS TXT verification), then submit `sitemap.xml`.
6. Click **Share** on each homepage in WhatsApp/LinkedIn to confirm the new share image appears (you may need to re-scrape with Facebook's Sharing Debugger).

> **Warning:** if you ever re-export from Framer, these edits are overwritten. Put the titles/descriptions below into each Framer page's *Page Settings*, and the JSON-LD from the HTML into *Site Settings > Custom Code > End of `<head>`*.

## 2. Fix inside Framer (cannot be done in exported HTML)
| # | Issue | Where |
|---|---|---|
| 1 | **Wrong address on About page, mobile footer (both sites):** shows "68 Jay Street, Brooklyn, NY" and hours "05:30 - 24:00" | Footer › Phone variant |
| 2 | Weekend hours read "00:00 AM - 00:00 PM" in every footer: change to "Closed" | Footer, all variants |
| 3 | **FAQ has questions but no answers.** My injected FAQ is a stopgap; add real answers in Framer's FAQ component, then delete the injected block | FAQ section |
| 4 | **Testimonials look like template placeholders** (same names/photos on both sites). Replace with real reviews or remove. I deliberately added *no* Review markup: fake reviews risk a Google penalty | Stories section |
| 5 | Stats "90+ brands / 57+ stores / 40+ shops / 94+ clubs" are identical on both sites: confirm or remove | About |
| 6 | About page still has gym-template copy ("every workout", "sculpt your strength", "members") | About |
| 7 | Typos: "manufacturig", "Weather you are just starting", layer name "Pograms" | FAQ / About |
| 8 | Hero headline is split into **three separate `<h1>` tags**: make it one H1 | Hero |
| 9 | **Admire contact page:** the phone number shown is 308-6356945 but the tap-to-WhatsApp link opens **0333-1485699**. I kept the destination unchanged and only fixed the number format. Confirm which is right | Contact |
| 10 | **Admire LinkedIn link goes to "jafa-international"** (a different company name). I left it out of the structured data. Point it to your own page or confirm it's the same entity | Footer |
| 11 | Both sites share the same copy, testimonials and images (duplicate content). Rewrite each site's copy so they differ | All pages |

## 3. Facts I used: please confirm
- **Established 2000 / 25+ years** (taken from your own site copy).
- **Hours Mon-Fri 9-5 PKT** (from your footer).
- Product descriptions are deliberately generic (I can't see your fabrics, printing methods or certifications).
- FAQ answers for **MOQ, price and shipping time are intentionally non-committal.** Real numbers (e.g. "MOQ 50 pcs per design, 21-30 day lead time") are what AI assistants and Google actually quote: replace them when you can.

## 4. Titles and descriptions (for Framer Page Settings)
**Elaaf Enterprises**

| Page | Title | Meta description |
|---|---|---|
| Home | Elaaf Enterprises | Custom Sportswear Manufacturer, Sialkot | Elaaf Enterprises makes and exports custom sportswear, casualwear, fitnesswear, workwear, martial arts wear, gloves and football kits from Sialkot, Pakistan. |
| About | About Elaaf Enterprises | Clothing Manufacturer Since 2000 | Learn about Elaaf Enterprises, a Sialkot-based clothing manufacturer and exporter with 25+ years of experience in custom apparel for brands, clubs and teams. |
| Products | Sportswear, Workwear & Gloves Manufacturer | Elaaf Enterprises | Explore Elaaf Enterprises' range: custom sportswear, casualwear, fitnesswear, workwear, martial arts wear, gloves and football kits made to your specs. |
| Contact | Contact Elaaf Enterprises | Request a Quote, Sialkot Pakistan | Request a quote from Elaaf Enterprises. Call or WhatsApp +92 308 6087873 or email sales@elaafenterprises.com. Daska Road, Miani Dakwala, Sialkot, Pakistan. |

**Admire Sports**

| Page | Title | Meta description |
|---|---|---|
| Home | Admire Sports | Custom Sportswear Manufacturer, Sialkot | Admire Sports makes and exports custom sportswear, casualwear, fitnesswear, workwear and martial arts apparel for brands and teams from Sialkot, Pakistan. |
| About | About Admire Sports | Clothing Manufacturer Since 2000 | Learn about Admire Sports, a Sialkot-based clothing manufacturer and exporter with 25+ years of experience in custom apparel for brands, clubs and teams. |
| Products | Custom Sportswear & Martial Arts Wear | Admire Sports | Explore Admire Sports' range: custom sportswear, casualwear, fitnesswear, workwear and martial arts apparel, made to your brand's specifications. |
| Contact | Contact Admire Sports | Request a Quote, Sialkot Pakistan | Request a quote from Admire Sports. Call or WhatsApp +92 308 6356945 or email info@admiresports.com. Shahabpura Road, Muzaffarpur, Sialkot, Pakistan. |

## 5. Off-site: biggest ranking lever
- **Google Business Profile** for each brand (Sialkot address; use "service area" if you don't receive visitors), plus Bing Places and Apple Business Connect.
- Keep name, address and phone **identical** everywhere (site, Facebook, Instagram, LinkedIn, directories).
- Collect **real Google reviews** from existing buyers.
- List on B2B directories: Alibaba, Global Sources, Europages, Kompass, Sialkot Chamber of Commerce, TDAP.
- Add GA4 / Google Tag Manager (sportsgearswag uses GTM) so you can measure results.

## 6. Where sportsgearswag.com is ahead
They have hundreds of indexable category pages (e.g. "red basketball jerseys"); you have four pages. To rank for "custom football kits manufacturer" or "private label sportswear Pakistan" you need **dedicated landing pages** per product and market, each with its own FAQ. That's the next big step, and I can build them if you'd like.

## 7. Honest notes on AEO / GEO
- **FAQ schema:** Google limits FAQ rich results to government and health sites, so this markup is for machine readability (AI answers, voice), not for stars in search.
- **llms.txt:** AI-platform support is unconfirmed; it's free and harmless, but the real drivers are crawlable text answers, schema, consistent facts and third-party mentions.
- **robots.txt** explicitly allows search *and* training crawlers (GPTBot, ClaudeBot, CCBot, Google-Extended…). If you don't want to be used for model training, disallow those individually; answer/search bots (OAI-SearchBot, Claude-SearchBot, PerplexityBot) can stay allowed.
- The logo in the structured data is hosted on Framer's CDN; upload a 512x512 PNG to your repo and update the URL for long-term stability.
- I verified HTML structure, JSON-LD and that nothing inside Framer's `#main` changed except alt/href attributes. I could **not** load Framer's live JavaScript bundle here, so do a quick visual check on a test branch before publishing.
