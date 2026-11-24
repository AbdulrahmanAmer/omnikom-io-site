# PEWP build gate: the checks left red on purpose, and why

Gate run by the main session 2026-11-23 19:01, saved to `.pewp/gate/2026-11-23.txt`
(`node build-site.mjs <repo> --go --builder-done --site site/dist --site-build "npm run build" --site-build-cwd site`, exit 1).
After the 19:03 fixes, re-run with `gate.mjs .pewp <deploy copy> --only GT-004,GT-008`: GT-004 and GT-008 each down to one item.
Result: 14 checks, 9 PASS, 5 FAIL before fixes. What is left, and the decision on each:

| Check | What it says | Decision | Why (evidence) | What turns it green |
|---|---|---|---|---|
| GT-003 | "cold callers for real estate" is planned for /cold-calling/, but /, /contact/, /pricing/, /wholesalers/ and two /vs/ pages carry its head term in the title or H1 | KEEP, known red | The four core titles are the CEO's own titles (doc-conflicts row 7). The two /vs/ titles are the comparison queries themselves; a comparison article serves a different intent from a service page. The gate matches on words, not intent. | The owner rewrites a CEO title, or Search Console data later shows two pages competing for one query |
| GT-004 | /cold-calling/: the first paragraph lacks the head term | KEEP, known red | The first paragraph is the CEO's display line (v2 L371): "More Seller Conversations. Without Building a Call Center." The H1 ("Real Estate Cold Calling Services"), the title and the meta description all carry the term. Fixed 19:03: the meta description had been held back because of unapproved claims, so a verbatim fallback with the term now stands in (v1 L188). | The owner reorders the hero copy |
| GT-005 | Home has 519 words against a brief minimum of 830; /cold-calling/ 306 against 370 | KEEP, known red: depends on claims | The same gate passes on the preview build, where unapproved claims render: `PASS GT-005 6 page(s) cover their briefs` (main session 19:04). The words are written; they are held back until the owner approves the claims. | The owner approves the claims in doc/claims-register.md |
| GT-006 | The home link to /cold-calling/ reads "Explore What's Included" | KEEP, known red | The anchor is CEO copy. The header nav links to /cold-calling/ as "Cold Calling" on every page. | The owner changes the button wording |
| GT-008 | / lacks LocalBusiness | KEEP, known red | PEWP plan-site.mjs line 78 gives every business kind other than a real-estate agent the LocalBusiness type. Omnikom is a remote B2B service with no public address (business.json address null). LocalBusiness without an address is invalid structured data. / carries Organization, WebSite and Service instead. Fixed 19:03: Article datePublished on the 4 new pages. | Fix the skill (plan-site.mjs: professional-service with no address should get Organization + Service) |
