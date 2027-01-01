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
- `zillow-rent-zestimate-missing.html`: what to do when the Zillow search or property page has no rent estimate, with a cash flow example at three rent levels.
- `guides.html`: ordered library of twenty articles, from a first cash flow estimate through financing, comparing and exporting a shortlist. Each article has its own static HTML page and URL.
- `robots.txt` and `sitemap.xml`: crawlable site and canonical HTTPS URLs for the homepage, tools and guides.
- `llms.txt`: optional plain-text resource map for AI systems. The HTML pages remain the primary source for search and AI answers.
- `assets/social-preview.png`: 1200×630 social image shared in Open Graph and Twitter metadata.

Canonical and social URLs, schema.org IDs, sitemap and the resource map use `https://deallens.cc/`. Serve the homepage at `/` and the calculator and guides at their existing `.html` paths. After deploying, confirm those URLs work publicly and submit `/sitemap.xml` to Google Search Console and Bing Webmaster Tools. Update both the visible FAQ and its JSON-LD whenever answers change. The calculator's formulas should stay aligned with `../src/lib/model.ts`. Structured data describes the actual site and product; no review or rating data is fabricated.

## Edit the guide series

Edit `../website-src/guides.mjs` in publication order, then run `pnpm --filter ext-deal website:build` from the repository root. Commit the produced HTML, the guide assets, and any sitemap or `llms.txt` changes with the source. `pnpm --filter ext-deal website:check` verifies that the checked-in output matches the source. The generator uses Node.js built-ins and is an editorial tool only; deploy the `website` directory as before. The guide images are copied from the existing product captures and website walkthrough assets, with fictional listings.

## Demo videos

The homepage’s Batch analysis and Single-property analysis tabs and the first guide’s Sample data walkthrough use MP4s hosted on GitHub Releases. Each video shows a local still from its own recording until playback delivers a frame. When autoplay is enabled, an active player can prepare metadata near the viewport without loading the other tab. Playback loops silently in view with native controls, pauses on tab switches, and starts manually for visitors who prefer reduced motion or use data saver. The direct MP4 links and written steps remain available if embedded playback is blocked.

## Chrome Web Store

The homepage links to the published [DealLens listing on the Chrome Web Store](https://chromewebstore.google.com/detail/deallens-zillow-rental-ca/phgdpocmoipobanblckdgeegnehkidok). Users can buy or restore Pro in the installed extension; the website does not collect payments. The free website calculator and walkthrough remain available.
