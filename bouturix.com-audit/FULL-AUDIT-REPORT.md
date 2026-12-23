# SEO audit: bouturix.com

23 December 2026

## Verdict

**Health score: 63.9/100.** Bouturix is a fashion blog with three style tools. The technical base is good, but nothing new has been published for a year, no named person stands behind the content, and leftovers from the Hostinger preview domain still point crawlers at a duplicate site. **Biggest lever:** refresh the content with real authorship. **Do first:** clean up the preview domain, since it is quick.

## Coverage and limits

199 pages crawled (70 indexable, 129 noindexed tags); 67 sitemap URLs.

- The bundled crawler could not run here (no local DNS), so an equivalent polite crawl was done through the network proxy. All URLs found were fetched.
- No Search Console, GA4, PageSpeed or CrUX access: no traffic, ranking, indexing or real-user speed data.
- Backlinks not assessed: Common Crawl was unreachable and no Bing key is set.
- Lab speed test only, with fonts, Gravatar and the newsletter script blocked. INP not measured.
- Category scores are the auditor's judgement from the evidence, not a Google metric.
- Keyword checks cover four queries in one search tool; other rows are unverified ideas. The HTTP-to-HTTPS redirect could not be tested.

## Scores

| Category | Weight | Score |
|---|---|---|
| Technical SEO | 22% | 65 |
| Content Quality | 23% | 48 |
| On-Page SEO | 20% | 66 |
| Schema / Structured Data | 10% | 74 |
| Performance (CWV) | 10% | 82 |
| AI Search Readiness | 10% | 58 |
| Images | 5% | 80 |

## Findings

### Technical SEO (65/100)

Working well: 199 internal URLs crawled, all returned 200; www redirects to non-www in one 301; unknown URLs return a real 404; Self-referencing canonicals on every indexable page; Sitemap index is valid and matches the indexable pages; 129 of 154 tag archives are already noindexed.

**[High] Live duplicate of the whole site on the Hostinger preview domain**  
https://coral-vulture-593670.hostingersite.com/ returns 200 for the homepage, posts and categories, with "index, follow" and canonicals pointing to itself, plus its own sitemap. Its robots.txt blocks Googlebot only; Bing and AI crawlers are allowed. Post IDs and modified dates match, so it looks like the same WordPress install answering on two hostnames.  
*Fix:* 301-redirect the preview hostname to bouturix.com (fixes/01-htaccess-redirect.txt). Back up .htaccess first.

**[Medium] Homepage and About page preload an image from the preview domain**  
A WP Rocket preload tag requests an old logo JPEG from the preview host on each homepage load. The image is not the page's LCP image, so the preload wastes a high-priority request.  
*Fix:* WP Rocket > clear cache and clear Priority Elements, then search-and-replace the preview hostname in the database.

**[Medium] 2021 blog URL still in search results returns 404**  
/summer-casual-outfit-ideas-for-men/ still surfaced in search but ends in a 404 after the www redirect. More old URLs may exist; Search Console will show them.  
*Fix:* 301 it to /10-best-casual-outfit-ideas-for-men-to-look-effortlessly-stylish/ and check Search Console > Pages > Not found for others with links or impressions.

**[Medium] Author URL and public comments expose a Gmail address**  
The author archive slug is built from an email address, and 18 public comment replies display the address itself as the commenter name.  
*Fix:* Change the author slug to bouturix-editors with a 301 from the old one, and edit the name on those comments.

**[Low] HSTS and common security headers are missing**  
Only "upgrade-insecure-requests" is sent. No Strict-Transport-Security, X-Content-Type-Options or Referrer-Policy.  
*Fix:* Add them in .htaccess or hPanel. This is hygiene, not a ranking lever.


### Content Quality (48/100)

Working well: 19 substantial guides (about 1,450 to 3,400 words); Body copy names real brands and links out to them; Affiliate disclosure box on the three commercial articles checked by text match; Three original style tools with useful supporting text.

**[High] No new article in over a year**  
The newest article is dated 13 December 2025; the audit date is 23 December 2026. 11 of 19 posts carry "2025" in the title. For a site positioned as "The Latest Fashion Journal", most of the library now reads as out of date.  
*Fix:* Rewrite the posts with lasting demand as evergreen or current-season guides on the same URLs. Do not just change the date.

**[High] No identifiable author or editor**  
Every post is by "Bouturix Editors"; the structured data says only "Author". The author page has no bio, and About names nobody. It promises "honest reviews" without saying how products are assessed.  
*Fix:* Name the real people behind the site, with bios, photos and relevant experience, and link bylines to them. Never invent an expert.

**[High] No privacy policy**  
No privacy page is linked anywhere and /privacy-policy/ is a 404, although the contact form, comments and newsletter collect personal data and the site targets UK and EU readers.  
*Fix:* Publish a privacy policy and link it in the footer and forms. Take legal advice on wording.

**[Medium] Approved spam comments on 11 of 19 posts**  
31 third-party comments are published; the ones sampled are templated praise posted under gambling, sports-streaming and SEO-tool names. tlovertonet.com alone is linked 17 times. Links are nofollow/ugc, which limits the link risk, but they damage trust, and most have a friendly reply from the site.  
*Fix:* Delete them along with the replies, enable Akismet or similar, hold all comments with links, and close comments on old posts.

**[Medium] Generic article pattern with little first-hand evidence**  
Posts share a formula ("15 trends + 10 pro tips"). The sampled trend posts make broad claims without a linked source: the burgundy post quotes "experts" on the Princess of Wales with no citation. At least one image filename shows AI generation (Flux_Dev_Only_...).  
*Fix:* Add cited sources, real outfit photos, price points and tested opinions. Label AI-generated imagery.

**[Low] Verify the "20 trends for 2025" post**  
It includes an off-topic body link (verdiuvo.com "green living tips") that reads like a placed link.  
*Fix:* Remove it, or mark it sponsored if it was paid for.


### On-Page SEO (66/100)

Working well: Unique titles and one clear topic per URL; Every post and tool has a meta description; Related-post links on every article; no orphaned posts.

**[High] Homepage title is "Homepage - Bouturix Fashion"**  
The most important title on the site contains no topic; the og:title is just "Homepage".  
*Fix:* Set the title in Yoast (fixes/03-titles-and-descriptions.csv).

**[Medium] 44 of 70 indexable pages have no meta description**  
All categories and indexed tags, plus Contact, Terms and the author pages. Category pages also have no intro copy (about 50 words of text each) and titles such as "Trends Archives".  
*Fix:* Write 80 to 150 words of intro and a description for each category; drop "Archives" from the Yoast title template.

**[Medium] 25 thin tag archives are indexable and in the sitemap**  
They list 1 to 6 posts each and overlap heavily: y2k-fashion, y2k-fashion-2025, y2k-aesthetic, y2k-revival, y2kstyle.  
*Fix:* Set all tags to noindex in Yoast, which also removes them from the sitemap. Cut the 154 tags to about 15.

**[Low] All 19 article titles exceed 60 characters**  
The " - Bouturix Fashion" suffix adds 19 characters. Likely truncation only; not a ranking problem.  
*Fix:* Drop the suffix from the post title template.

**[Low] Three posts have two H1 headings**  
2025-y2k-essentials-butterfly-tops-denim, mini-skirts-y2k-style-2025-hottest-pairings and 10-best-casual-outfit-ideas-for-men...  
*Fix:* Change the H1 in the post body to H2 or delete it.

**[Medium] Affiliate link without rel="sponsored"**  
The Sandro link in the leather jacket guide goes through Rakuten (utm_medium=affiliate) with only rel="noopener". No link on any post uses rel="sponsored".  
*Fix:* Add rel="sponsored" to every affiliate link.


### Schema / Structured Data (74/100)

Working well: Valid JSON-LD on all 199 pages: Article, BreadcrumbList, Organization, WebSite; WebApplication markup on the three tools; Organization links to Instagram and Pinterest.

**[High] Author markup points to the preview domain**  
21 pages publish a Person named "Author" whose sameAs is https://coral-vulture-593670.hostingersite.com.  
*Fix:* WordPress > Users > Profile: set the display name to the real author, and the Website field to a real profile or bouturix.com.

**[Low] Article breadcrumbs skip the category**  
Post breadcrumbs go Home > Post, with no category level.  
*Fix:* Choose the category taxonomy for post breadcrumbs in Yoast.

**[Info] FAQPage markup on the tools gives no Google rich result**  
Google retired FAQ rich results on 7 May 2026. The markup is harmless.  
*Fix:* Leave it.


### Performance (CWV) (82/100)

Working well: Lab mobile LCP 2.3 s on the homepage; No layout shift (CLS 0) on any page tested; Server response 0.1 to 0.6 s in the browser runs; Every upload checked (334) is served as WebP.

**[Medium] Article LCP is slightly over target on mobile**  
Simulated slow 4G with 4x CPU slowdown: burgundy article LCP 2.8 s and 3.2 s in two runs (target 2.5 s). The cause is a 176 KB hero image. Lab data with fonts, Gravatar and the newsletter script blocked, so real figures may be higher. INP was not measured.  
*Fix:* Serve a hero near 700 px wide to phones and compress it to under 80 KB.

**[Low] HTML does not appear to be edge-cached**  
The CDN returned x-hcdn-cache-status: DYNAMIC on the pages checked, and server response varied from 0.1 to 1.5 s across the crawl.  
*Fix:* Confirm WP Rocket page caching works and enable Hostinger CDN page caching if available.


### AI Search Readiness (58/100)

Working well: robots.txt allows search and AI answers and declines AI training (Content-Signal); llms.txt present and pages available as Markdown; Clear question-and-answer sections on posts and tools.

**[High] llms.txt sends AI agents to the preview domain**  
All page links in llms.txt (32 lines) use coral-vulture-593670.hostingersite.com instead of bouturix.com. Google Search ignores llms.txt, but any agent that reads it is sent to the duplicate.  
*Fix:* Regenerate it, or upload the corrected file (fixes/02-llms.txt).

**[Low] Markdown version of the tools is nearly empty**  
The size converter page has about 1,400 words and full charts in HTML, but its Markdown version is 430 bytes and leaves the charts out.  
*Fix:* Include the charts in the Markdown output.

**[Medium] Weak brand footprint**  
A general web search for "Bouturix" found no page about the brand; only a search restricted to the domain returned results.  
*Fix:* Build mentions: complete the Pinterest and Instagram profiles, and pitch the size converter to resource pages.


### Images (80/100)

Working well: Descriptive alt text on content images; Width and height set; below-the-fold images lazy-loaded; 334 of 334 uploads load successfully.

**[Medium] 49 indexable pages have no og:image**  
This includes the homepage, categories and tags, so shared links show no preview. It matters more on a Pinterest-led topic.  
*Fix:* Set a default 1200 x 630 social image in Yoast.

**[Low] 21 images exceed 200 KB**  
The largest is 375 KB; none exceeds 1 MB.  
*Fix:* Recompress at a lower quality setting.

**[Low] Some alt text is stuffed or copied from the filename**  
For example "y2k-mens-fashion-2025-retro-sportswear-bold-outfits".  
*Fix:* Describe the image in one plain sentence.

## Keyword opportunities

| Keyword | Opportunity | Observed | Action |
|---|---|---|---|
| colour season quiz free | High | Not in top results (WebSearch) | Optimise existing tool; results are mostly small tool sites |
| men's dungarees style guide | High | Not in top results (WebSearch) | Refresh for 2026/27 with real outfits |
| blokecore outfits style guide | Medium | Not in top results (WebSearch) | Drop 2025 from the title, add original looks |
| burgundy trend 2026 how to wear | Low | Not in top results (WebSearch) | Reposition as evergreen "what colours go with burgundy" |
| international clothing size converter | High | Not checked | Optimise existing tool |
| italian to uk shoe size | High | Not checked | Add a dedicated section or page |
| body shape calculator | Medium | Not checked | Link to it from outfit guides |
| worn in leather jacket outfit | Medium | Not checked | Refresh existing post |
| long quilted puffer coat women | Medium | Not checked | Refresh with current products and prices |
| plus size denim outfits | Medium | Not checked | Refresh; link from body shape calculator |
| low rise jeans outfits | Medium | Not checked | Make this the Y2K hub page |

In the four searches, big publishers and retailers (Who What Wear, Marie Claire, Levi's, ASOS, Highsnobiety) held the trend queries. The colour quiz results were mainly small tool sites, so the tools look like the easier way in.
