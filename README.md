# DealLens website

Static English website for [deallens.cc](https://deallens.cc/). Open `index.html` directly, or preview over HTTP from the repository root:

```sh
python3 -m http.server --bind 127.0.0.1 --directory apps/ext-deal/website 4173
```

Open `http://127.0.0.1:4173`. No build step or backend is required. All informational content, definitions, FAQs and worked examples are in the HTML and readable without JavaScript. The calculator in `rental-cash-flow-calculator.html` runs locally with JavaScript; its example and formulas remain available without it. All worked examples use fictional properties.

## Search and resource pages

- `index.html`: Chrome extension, free and Pro features, walkthrough, pricing, sample calculations and FAQ.
- `rental-cash-flow-calculator.html`: interactive calculator and worked formulas for cash flow, cash-on-cash return, cap rate and DSCR.
- `zillow-rental-property-analysis.html`: property screening workflow and due diligence checklist.
- `rental-comps.html`: rent estimation, median calculation and comparable selection rules.
- `robots.txt` and `sitemap.xml`: crawlable site and canonical HTTPS URLs for all four pages.
- `llms.txt`: optional plain-text resource map for AI systems. The HTML pages remain the primary source for search and AI answers.
- `assets/social-preview.png`: 1200×630 social image shared in Open Graph and Twitter metadata.

Canonical and social URLs, schema.org IDs, sitemap and the resource map use `https://deallens.cc/`. Serve the homepage at `/` and the three guides at their `.html` paths. After deploying, confirm those URLs work publicly and submit `/sitemap.xml` to Google Search Console and Bing Webmaster Tools. Update both the visible FAQ and its JSON-LD whenever answers change. The calculator's formulas should stay aligned with `../src/lib/model.ts`. Structured data describes the actual site and product; no review or rating data is fabricated.

## Chrome Web Store launch

The public listing has not launched. The homepage has a real disabled button (no destination and no JavaScript click handler), so users cannot be sent to an unpublished page. The website calculator and walkthrough remain available.

After verifying the public listing URL, replace the disabled `.store-cta` button in `index.html` with an anchor using that URL, keeping the existing button classes. Remove the `store-status` message and update the visible launch language and availability FAQ/JSON-LD, plan descriptions, resource guides and `llms.txt`. When available, buy or restore Pro in the installed extension; the website does not collect payments.
