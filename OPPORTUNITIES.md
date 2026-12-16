# Marketplace decision

Snapshot 2026-12-16 per workspace clock. Recheck before launch. Public [Apify Store API](https://api.apify.com/v2/store?search=csv&limit=20), first 20 search results per term. Figures below are totalUsers7Days / totalUsers30Days and review counts when applicable. Search results overlap and contain irrelevant matches. No evidence of competitor net earnings. Ratings for each factor are judgment calls, scores are deterministic sums. Unknown payout routes stay ineligible for launch. Unlicensed extraction excluded.

|Candidate|Demand /25|Speed /20|Automation /20|Competition /10|Startup /10|Margin /10|Maintenance /5|Total|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|SKU conflict report on Apify|15|19|19|6|10|9|5|83|
|Generic CSV merge|17|17|19|1|10|9|4|77|
|RSS reader|14|15|19|3|10|8|3|72|
|ATS aggregation|20|10|18|2|9|7|2|68|
|PDF extraction|18|10|18|3|9|6|2|66|
|TED procurement alerts|9|13|18|5|9|8|3|65|
|RapidAPI inventory audit|8|11|17|5|9|8|4|62|
|Downloadable inventory sheet|6|10|16|4|10|7|4|57|

## Commercial evidence

- [Shopify sync](https://apps.shopify.com/duplicate-sku-sync) review dated March 29, 2025 reports $120 paid and five months of missed syncs. This is one customer statement about a related subscription. [Duplicate Finder](https://apps.shopify.com/duplicate-finder) has an August 2026 barcode scan completion complaint and October praise for time savings. [Ablebits](https://workspace.google.com/marketplace/app/remove_duplicates/347814268012) advertises $33.60 yearly or $59.90 lifetime. No direct proof these buyers want a standalone Apify audit. The pilot tests that gap without OAuth, write access or recurring sync obligations.
- [Saliga](https://apify.com/saliga/dataset-merge-dedupe) 7/63, zero reviews, $0.50/1,000 output rows, documents first/last retention. [Dataset Transform](https://apify.com/humble-echidna/dataset-transform) 15/125, zero reviews. Free lukaskrivka/dedup-datasets-limited-permissions 111/680. Retain conflicting rows with field names and original positions. Our price bills all records, so heavily duplicated files may cost more. No exclusivity claim.
- [Greenhouse](https://api.apify.com/v2/store?search=greenhouse&limit=20), Lever and Ashby share leaders factpipe 83/260 and yugenox 85/218 ($0.002 event), both zero reviews. Bovi already covers all three. SmartRecruiters specialist jobo.world 1/2. [Public GET access](https://developers.greenhouse.io/job-board.html) alone cannot establish commercial redistribution rights. Multiple adapters, permission checks and evolving schemas delay first sale.
- [RSS](https://apify.com/santamaria-automations/rss-feed-reader) 45/78, zero reviews, $0.001 start plus feed event. Next candidate if authorized feed processing demand strengthens. [PDF](https://apify.com/memo23/pdf-text-extractor) 25/123, two reviews, $0.005 start, OCR and hostile file risk. [TED](https://apify.com/memo23/ted-tenders-scraper) 10/23, two reviews. SEC EDGAR constructive_calm 9/16, one review. Verify official API reuse and rate limits before either. Sitemap extractor by Apify 14/56, eight reviews. Website change monitor ryanclinton 9/13, Shopify products usefulapi 7/12, directory plowdata/gelbe-seiten 5/18. Site permissions, state and upkeep outweigh these signals. No evidence of abandonment established.
- [RapidAPI](https://docs.rapidapi.com/docs/payouts-and-finance) takes 25% plus PayPal costs, requires service hosting and usage controls. Threshold unverified. [Gumroad](https://gumroad.com/pricing) direct 10% + $0.50, Discover 30%, [India INR and $100 payout floor](https://gumroad.com/help/article/13-getting-paid). [Discover eligibility](https://gumroad.com/help/article/79-gumroad-discover) requires $100 genuine sales balance before discovery. Poor fit for templates, downloadable datasets and reports with no audience.
- [Chrome](https://developer.chrome.com/docs/webstore/register) requires a registration payment. [n8n](https://n8n.io/creators/) has prolific template suppliers without verified native paid demand here. [MCP](https://api.apify.com/v2/store?search=mcp&limit=20) ESPN server 73/107 but content licensing unresolved. [itch.io](https://itch.io/docs/creators/payments) supports configurable revenue share and processing costs, but no game demand evidence or verified Indian onboarding for this account. Hold these channels. See REVENUE.md for Apify costs and payout gates.

## Pilot price decision

Test $0.80 per 1,000 audited records, no minimum. [Apify CSV listings](https://api.apify.com/v2/store?search=csv&limit=40) show Dataset Transform at $0.70–0.90 per 1,000 paid-plan output rows and Saliga at $0.50 plus small start fees. [WTE](https://apps.shopify.com/duplicate-finder) includes free duplicate browsing and lists export plus deletion at an estimated ₹474.75/month. Our conflict details may justify a premium over basic deduplication. Billing every input row weakens that advantage for duplicate-heavy files. Two daily paid audits are a sensitivity test only. Do not forecast sales from listing usage.
