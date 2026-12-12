#!/usr/bin/env node
import fs from 'node:fs';
const BASE = 'https://pulseamericanews.com';
const LT = String.fromCharCode(60);
const GT = '>';
const HERO = BASE + '/images/usa/thanksgiving-gas-record-hero-1600.jpg';
const TITLE = 'Pulse America News: policy, money, water and the courts';
const DESC = 'Independent reporting from Washington on policy, money, water and the courts. Every story carries its documents, its dates and a correction route.';

let h = fs.readFileSync('current-affairs/index.html', 'utf8');
let fails = 0;
const sub = (re, rep, label, required = true) => {
  if (!re.test(h)) { if (required) { console.log('MISS ' + label); fails++; } return; }
  h = h.replace(re, () => rep);
};

// identity
sub(new RegExp(LT + 'title' + GT + '[\\s\\S]*?' + LT + '/title' + GT), LT + 'title' + GT + TITLE + LT + '/title' + GT, 'title');
sub(new RegExp(LT + 'meta name="description" content="[^"]*"' + GT), LT + 'meta name="description" content="' + DESC + '"' + GT, 'description');
sub(new RegExp(LT + 'link rel="canonical" href="[^"]*"' + GT), LT + 'link rel="canonical" href="' + BASE + '/"' + GT, 'canonical');
sub(new RegExp(LT + 'link rel="alternate" hreflang="[^"]*" href="[^"]*"' + GT, 'g'), LT + 'link rel="alternate" hreflang="en-us" href="' + BASE + '/"' + GT, 'hreflang', false);
sub(new RegExp(LT + 'meta property="og:url" content="[^"]*"' + GT), LT + 'meta property="og:url" content="' + BASE + '/"' + GT, 'og:url', false);
sub(new RegExp(LT + 'meta property="og:title" content="[^"]*"' + GT), LT + 'meta property="og:title" content="Pulse America News"' + GT, 'og:title', false);
sub(new RegExp(LT + 'meta property="og:description" content="[^"]*"' + GT), LT + 'meta property="og:description" content="' + DESC + '"' + GT, 'og:description', false);
sub(new RegExp(LT + 'meta property="og:image" content="[^"]*"' + GT), LT + 'meta property="og:image" content="' + HERO + '"' + GT, 'og:image', false);
sub(new RegExp(LT + 'meta name="twitter:title" content="[^"]*"' + GT), LT + 'meta name="twitter:title" content="Pulse America News"' + GT, 'tw:title', false);
sub(new RegExp(LT + 'meta name="twitter:description" content="[^"]*"' + GT), LT + 'meta name="twitter:description" content="' + DESC + '"' + GT, 'tw:desc', false);
sub(new RegExp(LT + 'meta name="twitter:image" content="[^"]*"' + GT), LT + 'meta name="twitter:image" content="' + HERO + '"' + GT, 'tw:image', false);

// chrome
sub(new RegExp(LT + 'nav class="crumb"[\\s\\S]*?' + LT + '/nav' + GT), LT + 'nav class="crumb" aria-label="Breadcrumb"' + GT + LT + 'span aria-current="page"' + GT + 'Home' + LT + '/span' + GT + LT + '/nav' + GT, 'crumb');
sub(new RegExp(LT + 'span class="kicker"' + GT + '[\\s\\S]*?' + LT + '/span' + GT), LT + 'span class="kicker"' + GT + 'Front page' + LT + '/span' + GT, 'kicker');
sub(new RegExp(LT + 'h1' + GT + '[\\s\\S]*?' + LT + '/h1' + GT), LT + 'h1' + GT + 'Pulse America News' + LT + '/h1' + GT, 'h1');
sub(new RegExp(LT + 'p class="dek"' + GT + '[\\s\\S]*?' + LT + '/p' + GT), LT + 'p class="dek"' + GT + 'Reporting on the fights that reach a household bill — water, power, housing, the courts. Every figure traced to a filing, every correction dated.' + LT + '/p' + GT, 'dek');
sub(new RegExp(LT + 'div class="deskl"' + GT + '[\\s\\S]*?' + LT + '/div' + GT), LT + 'div class="deskl"' + GT + LT + 'span' + GT + 'Edited by ' + LT + 'a href="/authors/krishna-basnet/"' + GT + 'Krishna Basnet' + LT + '/a' + GT + LT + '/span' + GT + LT + 'span class="dot" aria-hidden="true"' + GT + LT + '/span' + GT + LT + 'span' + GT + 'Updated daily' + LT + '/span' + GT + LT + '/div' + GT, 'deskl');
sub(new RegExp(LT + 'figure class="hero-fig"' + GT + '[\\s\\S]*?' + LT + '/figure' + GT), LT + 'figure class="hero-fig"' + GT + LT + 'img src="' + HERO + '" width="2016" height="1136" fetchpriority="high" decoding="async" alt="An illuminated roadside fuel price sign at dusk reading $3.64 for regular and $5.64 for diesel"' + GT + LT + 'figcaption' + GT + 'Pump prices set a Thanksgiving record, then fell faster than any week in two years. ' + LT + 'b' + GT + 'Photo: Pulse America News' + LT + '/b' + GT + LT + '/figcaption' + GT + LT + '/figure' + GT, 'hero');
sub(new RegExp(LT + 'div class="intro"' + GT + '[\\s\\S]*?' + LT + '/div' + GT), LT + 'div class="intro"' + GT + LT + 'p' + GT + LT + 'strong' + GT + 'Pulse America News covers the document underneath the announcement.' + LT + '/strong' + GT + LT + '/p' + GT + LT + 'p' + GT + 'A press conference tells you a state is attracting data centres. The tariff docket tells you who pays for the substation and at what threshold the obligation starts. The front page leads with the second thing, and with the water, the courts and the bills underneath it.' + LT + '/p' + GT + LT + '/div' + GT, 'intro');

if (fails) { console.error(fails + ' required anchors missing — file written anyway'); }
fs.writeFileSync('index.html', h, 'utf8');
console.log('homepage cloned from current-affairs: ' + h.split('\n').length + ' lines, title ' + TITLE.length + ', desc ' + DESC.length);