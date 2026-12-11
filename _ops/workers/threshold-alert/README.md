# threshold-alert

1. `npx wrangler kv namespace create SUBS` — paste the id into wrangler.toml
2. `npx wrangler secret put RESEND_KEY` — Resend API key, verified sending domain
3. `npx wrangler deploy`
4. Test: `curl -X POST https://pulseamericanews.com/api/threshold-alert -H 'content-type: application/json' -d '{"email":"you@example.com","state":"VA","mw":120}'`
5. Purge Cloudflare cache for /api/threshold-alert*

Robots: /api/ is already Disallowed in robots.txt — leave it.