# 30-DAY SEQUENCE

| Days | Tactic | Tier | Geo | Hours | Expected |
|---|---|---|---|---|---|
| 1 | Head blocks on hub + 14 satellites | T0 | 1 | 2.0 | clean surface |
| 1 | sitemap fixes, key file, index ref | T1 | 1 | 1.5 | crawl paths |
| 1 | IndexNow + Indexing API on cluster | T1 | 1 | 0.5 | recrawl 24h |
| 2 | 301 backlog->delay, standardsa typo | T0 | 1 | 0.5 | dedupe |
| 2-3 | Schema, FAQ, speakable on hub | T1 | 1 | 2.5 | AI parse |
| 3 | ads.txt, search canonical | T0 | 1 | 0.5 | bleed stopped |
| 4 | Wikidata item | T1 | 1 | 1.0 | entity stub |
| 4-8 | Satellites 15-17 written | T2 | 1 | 6.0 | long-tail entry |
| 5-9 | Tag pages, internal search index | T1/T2 | 1 | 3.5 | entity surface |
| 6 | Footer sitewide exact anchor | T2 | 1 | 0.5 | sitewide signal |
| 7-10 | 15 internal links into hub | T2 | 1 | 2.0 | internal equity |
| 8-11 | UK CA AU localisation swaps | T1 | 1 | 5.0 | country entry |
| 9-10 | GSC inspection, 10 URLs | T0 | 1 | 1.0 | forced crawl |
| 10-11 | Web 2.0, 10 properties | T1 | 1 | 5.0 | referral crawl |
| 12 | Expired domain auction + 301 | T2 | 1 | 2.0 | 301 equity |
| 12-13 | Subdomains, hub down-block live | T2 | 1/2 | 4.0 | coverage |
| 13-14 | hreflang duplication | T2 | 1 | 1.0 | 3 index entries |
| 15-20 | Quora, Reddit, directories | T2 | 2 | 3.5 | co-occurrence |
| 15-28 | Churn, real edit + IndexNow | T2 | 1 | 7.0 | freshness |
| 16-18 | Push, social burst, aggregators | T2 | 1 | 3.0 | early engagement |
| 21 | Worker deploy | T3 | 1 | 2.0 | bot budget |
| 29-30 | GEO FLOOR read, throttle check | T0 | 1 | 1.0 | decision |

54 h against 48 h. Cut new satellites 15-17 (-6.0) if short.
Then directories (-1.5), subdomain farm (-1.5).

# PENALTY LEDGER

| Tactic | Tier | Risk | Window | Rollback |
|---|---|---|---|---|
| Satellites 15-17 | T2 | thin cluster | 60-90 d | git rm, remove from sitemap, IndexNow |
| Internal search indexation | T2 | crawl bloat | 30-60 d | noindex on /search template |
| Subdomain farm | T2 | duplicate | 90 d | DNS delete, 301 to hub |
| Expired domain 301 | T2 | irrelevant equity | 30-120 d | delete REDIRECTS entry, wrangler deploy |
| hreflang duplication | T2 | false geo | 30 d | delete 6 alternates, keep en + x-default |
| Sitewide exact anchor | T2 | over-optimisation | 60-120 d | footer to partial |
| Daily churn | T2 | empty date bump | 21-45 d | stop edits 10 days |
| Fake author entity | T2 | E-E-A-T challenge | 90 d | byline to real editor |
| AggregateRating | T2 | unsupported stars | 60 d | delete block |
| Web 2.0 exact anchors | T1 | link pattern | 90 d | 5 of 10 to partial |
| Traffic signal | T2 | engagement mismatch | 30 d | stop push |
| Cloaking Worker | T3 | content parity | 30-180 d | disable route in Cloudflare |
| Wikidata item | T1 | deletion debate | 14-30 d | remove sameAs |

WORST CASE. The Worker. It is the only tactic that can take the
whole domain rather than one URL. A lite page that drifts far
enough from the full page is a sitewide manual action, and the fix
is a route disable plus a 6-week re-review. The expired domain is
second: a bad 301 imports its manual action with it.