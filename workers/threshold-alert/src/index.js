/**
 * POST /api/threshold-alert            subscribe (email + state + MW)
 * GET  /api/threshold-alert            current thresholds, cacheable JSON
 * GET  /api/threshold-alert/confirm?t= double opt-in confirmation
 * GET  /api/threshold-alert/unsubscribe?t=
 */

const ORIGIN = "https://pulseamericanews.com";
const FEDERAL_MW = 100;

/* Sync this object with /usa/state-data-center-tariff-tracker.html.
   mw = the state's large-load tariff threshold, null = no instrument. */
const THRESHOLDS = {
  VA: { mw: 25, note: "GS-5 tariff", updated: "2026-07-01" },
  PA: { mw: 25, note: "PUC framework order", updated: "2026-06-18" },
  OH: { mw: 25, note: "PUCO large-load tariff", updated: "2026-07-14" },
  MD: { mw: 20, note: "capacity pass-through", updated: "2026-05-30" },
  ME: { mw: 20, note: "large-load class", updated: "2026-04-02" },
  RI: { mw: 20, note: "large-load class", updated: "2026-04-02" },
  TX: { mw: null, note: "no instrument", updated: "2026-01-01" },
  GA: { mw: 25, note: "PSC rule", updated: "2026-03-11" },
  IN: { mw: 25, note: "IURC order", updated: "2026-02-20" },
  NC: { mw: 25, note: "commission rule", updated: "2026-03-05" }
};
const STATES = new Set(Object.keys(THRESHOLDS));

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": ORIGIN,
      "vary": "Origin",
      "x-content-type-options": "nosniff",
      ...extra
    }
  });

const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const page = (title, body, status = 200) =>
  new Response(
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)}</title>
<style>
body{margin:0;background:#0A0A0F;color:#F0EEE8;font:16px/1.6 system-ui,sans-serif;
display:grid;place-items:center;min-height:100vh;padding:24px}
main{max-width:34rem;border:1px solid #2A2A38;border-radius:10px;padding:28px;background:#12121A}
h1{font-size:1.35rem;margin:0 0 10px}
a{color:#C8102E}
p{color:#9896A4;margin:0 0 14px}
</style></head><body><main><h1>${esc(title)}</h1>${body}</main></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "x-content-type-options": "nosniff" } }
  );

async function send(env, to, subject, html) {
  if (!env.RESEND_KEY) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_KEY}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      from: "Pulse America News <alerts@pulseamericanews.com>",
      to: [to], subject, html
    })
  });
}

async function limited(env, ip) {
  const key = `rl:${ip}`;
  const n = parseInt((await env.SUBS.get(key)) || "0", 10);
  if (n >= 5) return true;
  await env.SUBS.put(key, String(n + 1), { expirationTtl: 60 });
  return false;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "");

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": ORIGIN,
          "access-control-allow-methods": "GET,POST,OPTIONS",
          "access-control-allow-headers": "content-type",
          "access-control-max-age": "86400"
        }
      });
    }

    /* --- GET: public threshold data --- */
    if (path === "/api/threshold-alert" && request.method === "GET") {
      const data = Object.entries(THRESHOLDS).map(([state, v]) => ({
        state, federal_mw: FEDERAL_MW, state_mw: v.mw, note: v.note, updated: v.updated
      }));
      return json(
        { federal_floor_mw: FEDERAL_MW, states: data, generated: new Date().toISOString() },
        200,
        { "cache-control": "public, max-age=300, s-maxage=600" }
      );
    }

    /* --- POST: subscribe --- */
    if (path === "/api/threshold-alert" && request.method === "POST") {
      const ip = request.headers.get("cf-connecting-ip") || "0.0.0.0";
      if (await limited(env, ip)) {
        return json({ ok: false, error: "Too many attempts. Try again in a minute." }, 429, { "retry-after": "60" });
      }

      let body;
      try {
        const ct = request.headers.get("content-type") || "";
        body = ct.includes("application/json")
          ? await request.json()
          : Object.fromEntries(await request.formData());
      } catch {
        return json({ ok: false, error: "Unreadable body." }, 400);
      }

      if (body.company) return json({ ok: true, note: "honeypot" });

      const email = String(body.email || "").trim().toLowerCase();
      const state = String(body.state || "").trim().toUpperCase();
      const mw = Number(body.mw);

      if (!/^[^@\s]+@[^@\s.]+\.[^@\s]{2,}$/.test(email) || email.length > 254)
        return json({ ok: false, error: "That email does not look right." }, 400);
      if (!STATES.has(state))
        return json({ ok: false, error: "Unknown state." }, 400);
      if (!Number.isFinite(mw) || mw < 1 || mw > 5000)
        return json({ ok: false, error: "Project size must be between 1 and 5000 MW." }, 400);

      const token = crypto.randomUUID();
      await env.SUBS.put(`sub:${token}`, JSON.stringify({
        email, state, mw, ip, created: new Date().toISOString(), confirmed: false
      }));

      const listKey = `state:${state}`;
      const list = JSON.parse((await env.SUBS.get(listKey)) || "[]");
      if (!list.includes(token) && list.length < 5000) {
        list.push(token);
        await env.SUBS.put(listKey, JSON.stringify(list));
      }

      await send(env, email, "Confirm your threshold alert",
        `<p>Confirm this address and we will email you when ${esc(state)} changes its large-load threshold or opens a docket.</p>
         <p><a href="${ORIGIN}/api/threshold-alert/confirm?t=${token}">Confirm</a></p>
         <p>You asked about a ${mw} MW project. The state threshold is ${THRESHOLDS[state].mw ?? "none"} MW; the federal floor is ${FEDERAL_MW} MW.</p>`);

      return json({ ok: true, state, state_mw: THRESHOLDS[state].mw, federal_mw: FEDERAL_MW });
    }

    /* --- confirm / unsubscribe --- */
    const m = path.match(/^\/api\/threshold-alert\/(confirm|unsubscribe)$/);
    if (m && request.method === "GET") {
      const token = url.searchParams.get("t") || "";
      const raw = await env.SUBS.get(`sub:${token}`);
      if (!raw) return page("Link expired", "<p>We could not find that subscription. Sign up again from the calculator.</p>", 404);

      const rec = JSON.parse(raw);
      if (m[1] === "confirm") {
        rec.confirmed = true;
        await env.SUBS.put(`sub:${token}`, JSON.stringify(rec));
        return page("Confirmed", `<p>Done. We will email you about ${esc(rec.state)} thresholds. Nothing else.</p>
          <p><a href="${ORIGIN}/usa/data-center-threshold-calculator.html">Back to the calculator</a></p>`);
      }
      await env.SUBS.delete(`sub:${token}`);
      const listKey = `state:${rec.state}`;
      const list = JSON.parse((await env.SUBS.get(listKey)) || "[]");
      await env.SUBS.put(listKey, JSON.stringify(list.filter((t) => t !== token)));
      return page("Unsubscribed", "<p>Removed. You will get nothing further.</p>");
    }

    return json({ ok: false, error: "Not found." }, 404);
  }
};