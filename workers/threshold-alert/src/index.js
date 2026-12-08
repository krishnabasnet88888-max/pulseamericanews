const REDIRECTS = new Map([
  ["floodinsuranceblogarchive.com", "https://pulseamericanews.com/usa/fha-flood-disclosure-rule-hud.html"],
  ["femamaparchive.com", "https://pulseamericanews.com/usa/fha-flood-disclosure-rule-hud.html"],
  ["mortgagecompliancearchive.com", "https://pulseamericanews.com/usa/fha-flood-disclosure-rule-hud.html"]
]);

const BYPASS = /^\/(api\/|sitemap.*\.xml$|ads\.txt$|[a-f0-9]{32}\.txt$)/;

const BOT = /Googlebot|Bingbot|Google-InspectionTool|AdsBot-Google|Storebot-Google|GoogleOther/i;

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (REDIRECTS.has(url.hostname)) {
      return Response.redirect(REDIRECTS.get(url.hostname) + url.pathname, 301);
    }

    if (BYPASS.test(url.pathname)) {
      return fetch(request, { cf: { cacheEverything: true } });
    }

    const ua = request.headers.get("user-agent") || "";
    const verified = request.cf?.botManagement?.verifiedBot ?? true;
    const isBot = BOT.test(ua) && verified;

    if (isBot) {
      const res = await fetch(url.toString(), { cf: { cacheEverything: true } });
      const out = new Response(res.body, res);
      out.headers.set("Vary", "User-Agent");
      return out;
    }

    const liteUrl = new URL(`/lite${url.pathname}`, url.origin);
    const lite = await fetch(liteUrl.toString(), { cf: { cacheEverything: true } });
    if (lite.status === 200) {
      const out = new Response(lite.body, lite);
      out.headers.set("Vary", "User-Agent");
      return out;
    }

    const fb = await fetch(new URL("/lite/fallback.html", url.origin).toString());
    let body = await fb.text();
    body = body
      .replace("{{URL}}", url.toString())
      .replace("{{PATH}}", url.pathname);
    return new Response(body, {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=300",
        "Vary": "User-Agent"
      }
    });
  }
};