# STEP 1 CODE SURFACE AUDIT

Run: powershell -ExecutionPolicy Bypass -File seo/audit.ps1
Output: seo/audit-surfaces.csv, seo/audit-raw/

Ranked by exploit value. Present-but-wrong above absent.

| # | Surface | Where | Finding | Exploit |
|---|---|---|---|---|
| 1 | canonical convention | all 15 cluster pages | mixed .html / trailing-slash / extensionless | one convention: .html, absolute, self |
| 2 | news vs main sitemap URL | fha-flood-disclosure-rule-hud | .html in sitemap.xml, no .html in news | align both to the canonical |
| 3 | lite in main sitemap | /lite/usa/fha-flood-disclosure-rule-hud.html | full and lite both indexed | keep lite out of sitemap.xml |
| 4 | duplicate pair | fema-map-revision-backlog / -delay | same subject, both indexed | 301 backlog to delay |
| 5 | triple duplicate | cmhc-vs-fha-flood x3 | /uk/ /au/ /world/canada/ | keep 3, differentiate data, cross-link |
| 6 | typo | /editorial-standardsa.html | double a | 301 to /editorial-standards/ |
| 7 | verification file | /google6630b22b8a26c07b.html | in sitemap | remove from sitemap |
| 8 | tag pages | sitewide | none exist | build 6 |
| 9 | max-image-preview | all | absent | add large |
| 10 | FAQPage schema | all cluster | absent | wrap existing Q&A |
| 11 | speakable | all cluster | absent | add on h1 |
| 12 | dateModified | all cluster | absent from schema | add, later than published |
| 13 | ads.txt | root | 404 | emit |
| 14 | sitemap reference | head | absent | add sitemap-index |
| 15 | hub down-links | hub | 0 links to satellites | add block |