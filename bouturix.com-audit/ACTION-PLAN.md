# Action plan: bouturix.com

## Quick wins (days 1-7)

| Priority | Task | Where | Effort | Check it worked |
|---|---|---|---|---|
| High | **Live duplicate of the whole site on the Hostinger preview domain.** 301-redirect the preview hostname to bouturix.com (fixes/01-htaccess-redirect.txt). Back up .htaccess first. | Hosting/DNS | Low | curl -I https://coral-vulture-593670.hostingersite.com/ returns 301 to bouturix.com |
| High | **No privacy policy.** Publish a privacy policy and link it in the footer and forms. Take legal advice on wording. | Codebase/CMS | Low | Footer links to a 200 privacy page |
| High | **Homepage title is "Homepage - Bouturix Fashion".** Set the title in Yoast (fixes/03-titles-and-descriptions.csv). | Codebase/CMS | Low | Title updated in source, then in search results |
| High | **Author markup points to the preview domain.** WordPress > Users > Profile: set the display name to the real author, and the Website field to a real profile or bouturix.com. | Codebase/CMS | Low | Rich Results Test shows the right author name and no hostingersite URL |
| High | **llms.txt sends AI agents to the preview domain.** Regenerate it, or upload the corrected file (fixes/02-llms.txt). | Codebase/CMS | Low | curl https://bouturix.com/llms.txt contains no "hostingersite" |
| Medium | **Homepage and About page preload an image from the preview domain.** WP Rocket > clear cache and clear Priority Elements, then search-and-replace the preview hostname in the database. | Codebase/CMS | Low | View source of / and /about-the-blog/ contains no "hostingersite" |
| Medium | **2021 blog URL still in search results returns 404.** 301 it to /10-best-casual-outfit-ideas-for-men-to-look-effortlessly-stylish/ and check Search Console > Pages > Not found for others with links or impressions. | Codebase/CMS | Low | Old URL returns 301 then 200 |
| Medium | **Author URL and public comments expose a Gmail address.** Change the author slug to bouturix-editors with a 301 from the old one, and edit the name on those comments. | Codebase/CMS | Low | Searching the address on the site returns nothing |
| Medium | **Approved spam comments on 11 of 19 posts.** Delete them along with the replies, enable Akismet or similar, hold all comments with links, and close comments on old posts. | Codebase/CMS | Low | No comment links to tlovertonet.com, gambling or streaming sites |
| Medium | **25 thin tag archives are indexable and in the sitemap.** Set all tags to noindex in Yoast, which also removes them from the sitemap. Cut the 154 tags to about 15. | Codebase/CMS | Low | post_tag-sitemap.xml no longer in the sitemap index |
| Medium | **Affiliate link without rel="sponsored".** Add rel="sponsored" to every affiliate link. | Codebase/CMS | Low | Link markup includes sponsored |
| Medium | **Article LCP is slightly over target on mobile.** Serve a hero near 700 px wide to phones and compress it to under 80 KB. | Codebase/CMS | Low | PageSpeed Insights mobile LCP under 2.5 s |
| Medium | **49 indexable pages have no og:image.** Set a default 1200 x 630 social image in Yoast. | Codebase/CMS | Low | og:image present in homepage source |

## Larger work (weeks 2-8)

| Priority | Task | Where | Effort | Check it worked |
|---|---|---|---|---|
| High | **No new article in over a year.** Rewrite the posts with lasting demand as evergreen or current-season guides on the same URLs. Do not just change the date. | Codebase/CMS | High | Impressions in Search Console rise on refreshed URLs within 4 to 8 weeks; if not, the topic, not the freshness, is the problem |
| High | **No identifiable author or editor.** Name the real people behind the site, with bios, photos and relevant experience, and link bylines to them. Never invent an expert. | Codebase/CMS | Medium | Every post byline resolves to a person page with a bio |
| Medium | **Generic article pattern with little first-hand evidence.** Add cited sources, real outfit photos, price points and tested opinions. Label AI-generated imagery. | Codebase/CMS | High | Each refreshed post has at least 3 linked sources and one original element |
| Medium | **44 of 70 indexable pages have no meta description.** Write 80 to 150 words of intro and a description for each category; drop "Archives" from the Yoast title template. | Codebase/CMS | Medium | Re-crawl shows no category without a description |
| Medium | **Weak brand footprint.** Build mentions: complete the Pinterest and Instagram profiles, and pitch the size converter to resource pages. | Off-Site Accounts | High | Brand search returns bouturix.com first |

## Backlog

| Priority | Task | Where | Effort | Check it worked |
|---|---|---|---|---|
| Low | **HSTS and common security headers are missing.** Add them in .htaccess or hPanel. This is hygiene, not a ranking lever. | Hosting/DNS | Low | curl -I shows the headers |
| Low | **Verify the "20 trends for 2025" post.** Remove it, or mark it sponsored if it was paid for. | Codebase/CMS | Low | Link is gone or has rel="sponsored" |
| Low | **All 19 article titles exceed 60 characters.** Drop the suffix from the post title template. | Codebase/CMS | Low | Titles at or under 60 characters |
| Low | **Three posts have two H1 headings.** Change the H1 in the post body to H2 or delete it. | Codebase/CMS | Low | One H1 per page |
| Low | **Article breadcrumbs skip the category.** Choose the category taxonomy for post breadcrumbs in Yoast. | Codebase/CMS | Low | BreadcrumbList has three levels on posts |
| Low | **HTML does not appear to be edge-cached.** Confirm WP Rocket page caching works and enable Hostinger CDN page caching if available. | Hosting/DNS | Low | Repeat requests are consistently under 0.3 s |
| Low | **Markdown version of the tools is nearly empty.** Include the charts in the Markdown output. | Codebase/CMS | Medium | Markdown response includes the size tables |
| Low | **21 images exceed 200 KB.** Recompress at a lower quality setting. | Codebase/CMS | Low | No upload over 200 KB |
| Low | **Some alt text is stuffed or copied from the filename.** Describe the image in one plain sentence. | Codebase/CMS | Low | Spot check |

Order matters: redirect the preview domain before regenerating llms.txt and clearing caches, so the old hostname is not written back.

## Recheck: 22 January 2027

- Re-crawl and confirm no "hostingersite" string
- Search Console: impressions on refreshed posts
- PageSpeed Insights on the homepage and one article
