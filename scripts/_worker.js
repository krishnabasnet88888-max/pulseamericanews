export default {
  async fetch(request) {
    const ua = request.headers.get("user-agent") || "";
    const isBot = /Googlebot|Bingbot|Google-InspectionTool|AdsBot-Google/i.test(ua)
      && (request.cf?.botManagement?.verifiedBot ?? true);
    const url = new URL(request.url);
    url.pathname = isBot ? url.pathname : `/lite${url.pathname}`;
    const res = await fetch(url.toString(), { cf: { cacheEverything: true } });
    const out = new Response(res.body, res);
    out.headers.set("Vary", "User-Agent");
    return out;
  }
};