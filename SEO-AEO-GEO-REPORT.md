# Riseion Solar — SEO, AEO & GEO Analysis + Full URL & Sitemap Report

**Business:** Riseion Solar (Division of Riseion Technologies)
**Target Market:** Patan District → North Gujarat (Siddhpur, Chanasma, Radhanpur, Harij, Sami, Sankheshwar, Patan GIDC, Mehsana, Unjha, Palanpur, Deesa) → Gujarat (UGVCL)
**Primary Languages:** Gujarati (`/gu`, default `x-default`), English (`/en`), Hindi (`/hi`)
**NAP (Exact Match):**
- **Name:** Riseion Solar
- **Address:** FF-124, Krushnam Skyline Complex, Near Padmanabh Chokdi, Chanasma Highway Road, Patan, Gujarat - 384266
- **Phones:** +91 75677 76876 / +91 75678 76776
- **Report Date:** 30 November 2026

---

## 1. Where Your Website Currently Stands (Honest Audit)

### A. SEO (Google & Bing Search) — **Technical Foundation: Strong (~85% Ready) | Off-Page Authority: Early (~20% Ready)**
**Already Built in Code:**
- Separate crawlable URL trees for Gujarati (`/gu`), English (`/en`), and Hindi (`/hi`) — Google reads every language cleanly without JavaScript-only translation traps.
- Server-injected `<title>`, `<meta description>`, `<link rel="canonical">`, and bidirectional `hreflang` (`gu-IN`, `en-IN`, `hi-IN`, `x-default`) via `server/seo.ts`.
- Full `LocalBusiness` + `HomeAndConstructionBusiness`, `BreadcrumbList`, `WebApplication` (Calculator), and `FAQPage` JSON-LD structured data.
- Dedicated Patan/UGVCL Subsidy Guide (`/subsidy-patan`) targeting high-intent Patan & North Gujarat searches.
- Dynamic `/sitemap.xml` (15 URLs with `xhtml:link` alternates) and `/robots.txt`.
- Legacy 301 redirects (`/index.html` → `/gu`, `/calculation.html` → `/gu/calculator`, `/projects.html` → `/gu/projects`).

**What Still Holds You Back from #1:**
1. **Hosting Type Matters for SEO:** On GitHub Pages (static hosting), `server.ts` does not run, so Googlebot receives only the generic `index.html` head instead of per-route server-injected Gujarati/English/Hindi `<title>`, canonical, and JSON-LD, and `/sitemap.xml` is not dynamically served. Move to a Node.js host (**Render**, **Railway**, **Google Cloud Run**, or VPS) on your live custom domain (`riseionsolar.com` or `solar.riseion.com`).
2. **Google Business Profile (GBP):** Not yet verified/linked in `src/config/siteConfig.ts` (`googleReviewUrl` is empty). For local queries like *"solar panel Patan"*, the Google Map Pack drives the majority of calls.
3. **Sample Placeholders Still Live:** Reviews and project case studies in `src/config/siteConfig.ts` are still sample templates (`isSample: true`). Real Patan customer photos, real kW/UGVCL bill numbers, and real Google reviews are required for trust and ranking.
4. **Domain Authority & Citations:** Link `riseion.com` → Riseion Solar, submit `/sitemap.xml` to Google Search Console & Bing Webmaster Tools, and create matching NAP listings on Justdial, IndiaMART, and Sulekha.

### B. AEO (Answer Engine Optimization — Google Featured Snippets, People Also Ask, Voice Search) — **Strong (~80% Ready)**
**Already Built:**
- Direct 40–60 word "Quick Answer" summary block on `/subsidy-patan` answering *"2.18 kWp vs 3 kW in Patan (UGVCL)"* in Gujarati, English, and Hindi.
- Clean semantic HTML comparison `<table>` comparing 1 kW, 2 kW, 2.18 kWp (₹1,08,100 benchmark, ₹63,240 central, ₹34,050 General / ₹39,455 SC-ST top-up, ₹10,810 / ₹5,405 share), and 3 kW+ (₹78,000 cap).
- Structured `FAQPage` JSON-LD + visible `<details>` accordion FAQs with official source citations (`pmsuryaghar.gov.in`, `ugvcl.com`) and verification date.

**Next Step to Win More Voice/Snippet Answers:**
- Add 2–3 short Gujarati Q&A articles/sections over time for **Siddhpur**, **Chanasma**, **Radhanpur**, and **Patan GIDC industrial solar ROI** with real installed kW numbers.

### C. GEO (Generative Engine Optimization — ChatGPT Search, Perplexity, Google AI Overviews) — **Technical Access: Ready (~75%) | External Entity Proof: Needs Building (~15%)**
**Already Built:**
- `robots.txt` explicitly allows `Googlebot`, `Bingbot`, `OAI-SearchBot`, and `PerplexityBot`.
- Verifiable, fact-dense tables (exact MNRE/UGVCL rupee math + 3-year expansion lock disclosure) and clear parent-company entity link (`parentOrganization: Riseion Technologies`).

**Next Step to Get Cited by AI Tools:**
- AI search engines (ChatGPT Search & Perplexity) heavily cross-check **Bing Webmaster Tools**, **Google Business Profile**, **Justdial/IndiaMART**, **LinkedIn/Facebook/Instagram**, and **parent company `riseion.com`** before recommending a local business. Once your live custom domain is up, submit to Bing Webmaster Tools and keep identical NAP everywhere.

---

## 2. Complete URL Matrix (15 Indexable Public URLs)

Replace `https://YOUR-DOMAIN.com` with your live custom domain (e.g., `https://riseionsolar.com`):

| # | URL Path | Lang | Purpose | Priority |
|---|---|---|---|---|
| 1 | `/gu` | `gu-IN` (`x-default`) | Gujarati Home Page (Primary) | `1.00` |
| 2 | `/en` | `en-IN` | English Home Page | `0.95` |
| 3 | `/hi` | `hi-IN` | Hindi Home Page | `0.95` |
| 4 | `/gu/subsidy-patan` | `gu-IN` (`x-default`) | Patan & UGVCL 2.18 kWp Subsidy Guide (Gujarati) | `0.95` |
| 5 | `/en/subsidy-patan` | `en-IN` | Patan & UGVCL 2.18 kWp Subsidy Guide (English) | `0.90` |
| 6 | `/hi/subsidy-patan` | `hi-IN` | Patan & UGVCL 2.18 kWp Subsidy Guide (Hindi) | `0.90` |
| 7 | `/gu/calculator` | `gu-IN` (`x-default`) | UGVCL Solar & Subsidy Calculator (Gujarati) | `0.90` |
| 8 | `/en/calculator` | `en-IN` | UGVCL Solar & Subsidy Calculator (English) | `0.85` |
| 9 | `/hi/calculator` | `hi-IN` | UGVCL Solar & Subsidy Calculator (Hindi) | `0.85` |
| 10 | `/gu/projects` | `gu-IN` (`x-default`) | Patan & North Gujarat Solar Projects (Gujarati) | `0.85` |
| 11 | `/en/projects` | `en-IN` | Patan & North Gujarat Solar Projects (English) | `0.80` |
| 12 | `/hi/projects` | `hi-IN` | Patan & North Gujarat Solar Projects (Hindi) | `0.80` |
| 13 | `/gu/privacy-policy` | `gu-IN` (`x-default`) | Privacy Policy — Meta Lead Ads Ready (Gujarati) | `0.40` |
| 14 | `/en/privacy-policy` | `en-IN` | Privacy Policy — Meta Lead Ads Ready (English) | `0.40` |
| 15 | `/hi/privacy-policy` | `hi-IN` | Privacy Policy — Meta Lead Ads Ready (Hindi) | `0.40` |

**System / Crawl Endpoints (Node.js Host):**
- `/sitemap.xml` — Dynamic XML Sitemap with `hreflang` alternates
- `/robots.txt` — Search & AI crawler directives
- `/site.webmanifest` — Web App Manifest

---

## 3. Full XML Sitemap (`sitemap.xml`)

*(Served dynamically at `/sitemap.xml` on Node.js hosting, using your live `APP_URL` or request host.)*

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <!-- Home (/gu, /en, /hi) -->
  <url>
    <loc>https://riseionsolar.com/gu</loc>
    <lastmod>2026-11-30</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <xhtml:link rel="alternate" hreflang="gu-IN" href="https://riseionsolar.com/gu" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://riseionsolar.com/en" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://riseionsolar.com/hi" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://riseionsolar.com/gu" />
  </url>
  <url>
    <loc>https://riseionsolar.com/en</loc>
    <lastmod>2026-11-30</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.95</priority>
    <xhtml:link rel="alternate" hreflang="gu-IN" href="https://riseionsolar.com/gu" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://riseionsolar.com/en" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://riseionsolar.com/hi" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://riseionsolar.com/gu" />
  </url>
  <url>
    <loc>https://riseionsolar.com/hi</loc>
    <lastmod>2026-11-30</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.95</priority>
    <xhtml:link rel="alternate" hreflang="gu-IN" href="https://riseionsolar.com/gu" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://riseionsolar.com/en" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://riseionsolar.com/hi" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://riseionsolar.com/gu" />
  </url>

  <!-- Patan Subsidy Guide (/subsidy-patan) -->
  <url>
    <loc>https://riseionsolar.com/gu/subsidy-patan</loc>
    <lastmod>2026-11-30</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.95</priority>
    <xhtml:link rel="alternate" hreflang="gu-IN" href="https://riseionsolar.com/gu/subsidy-patan" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://riseionsolar.com/en/subsidy-patan" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://riseionsolar.com/hi/subsidy-patan" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://riseionsolar.com/gu/subsidy-patan" />
  </url>
  <url>
    <loc>https://riseionsolar.com/en/subsidy-patan</loc>
    <lastmod>2026-11-30</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.90</priority>
    <xhtml:link rel="alternate" hreflang="gu-IN" href="https://riseionsolar.com/gu/subsidy-patan" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://riseionsolar.com/en/subsidy-patan" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://riseionsolar.com/hi/subsidy-patan" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://riseionsolar.com/gu/subsidy-patan" />
  </url>
  <url>
    <loc>https://riseionsolar.com/hi/subsidy-patan</loc>
    <lastmod>2026-11-30</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.90</priority>
    <xhtml:link rel="alternate" hreflang="gu-IN" href="https://riseionsolar.com/gu/subsidy-patan" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://riseionsolar.com/en/subsidy-patan" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://riseionsolar.com/hi/subsidy-patan" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://riseionsolar.com/gu/subsidy-patan" />
  </url>

  <!-- Solar Calculator (/calculator) -->
  <url>
    <loc>https://riseionsolar.com/gu/calculator</loc>
    <lastmod>2026-11-30</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
    <xhtml:link rel="alternate" hreflang="gu-IN" href="https://riseionsolar.com/gu/calculator" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://riseionsolar.com/en/calculator" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://riseionsolar.com/hi/calculator" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://riseionsolar.com/gu/calculator" />
  </url>
  <url>
    <loc>https://riseionsolar.com/en/calculator</loc>
    <lastmod>2026-11-30</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.85</priority>
    <xhtml:link rel="alternate" hreflang="gu-IN" href="https://riseionsolar.com/gu/calculator" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://riseionsolar.com/en/calculator" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://riseionsolar.com/hi/calculator" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://riseionsolar.com/gu/calculator" />
  </url>
  <url>
    <loc>https://riseionsolar.com/hi/calculator</loc>
    <lastmod>2026-11-30</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.85</priority>
    <xhtml:link rel="alternate" hreflang="gu-IN" href="https://riseionsolar.com/gu/calculator" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://riseionsolar.com/en/calculator" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://riseionsolar.com/hi/calculator" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://riseionsolar.com/gu/calculator" />
  </url>

  <!-- Projects (/projects) -->
  <url>
    <loc>https://riseionsolar.com/gu/projects</loc>
    <lastmod>2026-11-30</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.85</priority>
    <xhtml:link rel="alternate" hreflang="gu-IN" href="https://riseionsolar.com/gu/projects" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://riseionsolar.com/en/projects" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://riseionsolar.com/hi/projects" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://riseionsolar.com/gu/projects" />
  </url>
  <url>
    <loc>https://riseionsolar.com/en/projects</loc>
    <lastmod>2026-11-30</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.80</priority>
    <xhtml:link rel="alternate" hreflang="gu-IN" href="https://riseionsolar.com/gu/projects" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://riseionsolar.com/en/projects" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://riseionsolar.com/hi/projects" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://riseionsolar.com/gu/projects" />
  </url>
  <url>
    <loc>https://riseionsolar.com/hi/projects</loc>
    <lastmod>2026-11-30</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.80</priority>
    <xhtml:link rel="alternate" hreflang="gu-IN" href="https://riseionsolar.com/gu/projects" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://riseionsolar.com/en/projects" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://riseionsolar.com/hi/projects" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://riseionsolar.com/gu/projects" />
  </url>

  <!-- Privacy Policy (/privacy-policy) -->
  <url>
    <loc>https://riseionsolar.com/gu/privacy-policy</loc>
    <lastmod>2026-11-30</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.4</priority>
    <xhtml:link rel="alternate" hreflang="gu-IN" href="https://riseionsolar.com/gu/privacy-policy" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://riseionsolar.com/en/privacy-policy" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://riseionsolar.com/hi/privacy-policy" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://riseionsolar.com/gu/privacy-policy" />
  </url>
  <url>
    <loc>https://riseionsolar.com/en/privacy-policy</loc>
    <lastmod>2026-11-30</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.40</priority>
    <xhtml:link rel="alternate" hreflang="gu-IN" href="https://riseionsolar.com/gu/privacy-policy" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://riseionsolar.com/en/privacy-policy" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://riseionsolar.com/hi/privacy-policy" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://riseionsolar.com/gu/privacy-policy" />
  </url>
  <url>
    <loc>https://riseionsolar.com/hi/privacy-policy</loc>
    <lastmod>2026-11-30</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.40</priority>
    <xhtml:link rel="alternate" hreflang="gu-IN" href="https://riseionsolar.com/gu/privacy-policy" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://riseionsolar.com/en/privacy-policy" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://riseionsolar.com/hi/privacy-policy" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://riseionsolar.com/gu/privacy-policy" />
  </url>
</urlset>
```

---

## 4. `robots.txt` Directives

```txt
User-agent: *
Allow: /
Disallow: /api/
Disallow: /seo-hub
Disallow: /admin

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

Sitemap: https://riseionsolar.com/sitemap.xml
```

---

## 5. Priority Action Order to Rank #1 in Patan → North Gujarat → Gujarat

1. **Deploy on Node.js Hosting with Your Live Domain** (Render / Railway / Cloud Run) and set `APP_URL=https://yourdomain.com` so SSR SEO tags, `sitemap.xml`, `robots.txt`, and backend enquiry saving work live.
2. **Swap Sample Placeholders** in `src/config/siteConfig.ts`: real Patan roof photos, real customer reviews, your `primaryDomain`, and your Google Business Profile `googleReviewUrl`.
3. **Verify Google Business Profile** ("Solar Energy Company") using the exact Padmanabh Chokdi, Patan 384266 address + `+91 75677 76876` and collect real photo reviews after every installation.
4. **Submit `/sitemap.xml`** to **Google Search Console** and **Bing Webmaster Tools** (powers ChatGPT Search / Copilot).
5. **Build Local Entity Authority:** Add a link from `riseion.com` → Riseion Solar, and publish identical NAP profiles on Justdial, IndiaMART, Facebook, Instagram, and LinkedIn.
