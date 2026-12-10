# Deployment Notes

This repository is both the GitHub profile repository and the source for the portfolio site. Keep the root `README.md` profile-focused; put deployment details here.

## Cloudflare Pages

- Framework preset: `Next.js (Static HTML Export)`
- Production branch: `master`
- Build command: `npm run build`
- Build output directory: `out`
- Root directory: leave blank when deploying from the repository root
- Node version: set `NODE_VERSION=22`

The static export is configured in `next.config.mjs` with `output: "export"` and unoptimized images.

## Runtime Functions

Cloudflare Pages serves the event endpoint from `functions/event.js`.

Required production variables:

- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`

Optional:

- `DISCORD_WEBHOOK_URL`

## Limits on `/event`

`functions/event.js` only forwards same-site JSON posts of the two known event types, and it
spends from an hourly budget: 20 events per visitor IP and 60 events in total. Past the budget it
answers `429` and forwards nothing. The counters need two settings in the Cloudflare dashboard to
hold for real; without them the budget is kept per isolate only.

1. Counter store. Workers & Pages > KV > Create a namespace (any name, for example
   `portfolio-event-rate`). Then Workers & Pages > `nguyentantai21042004` > Settings > Bindings >
   Add > KV namespace, variable name `RATE_KV`, pick the namespace, save, and deploy again. Keys are
   a hash of the IP plus the hour and expire after two hours. If the store cannot be written the
   function fails closed and forwards nothing.
2. Burst rule at the edge. `tantai.id.vn` > Security > WAF > Rate limiting rules > Create rule:
   URI Path equals `/event`, 10 requests per 10 seconds per IP, action Block for 10 seconds. The
   Free plan allows one such rule with a 10-second period, which is why the hourly budget lives in
   the function.

Check after deploying: post more than 20 events from one browser within the hour and confirm the
21st returns `429` and no message reaches the chat.

The client sends portfolio analytics events to `/event`. The function enriches each event with Cloudflare request metadata and forwards it to the configured notification targets.

## Deploying

The Pages project `nguyentantai21042004` is a direct-upload project (no Git provider attached), so
a push to GitHub does not deploy. Build, then upload the `out` directory:

```bash
npm run build
npx wrangler pages deploy out --project-name nguyentantai21042004
```

## Local Checks

Run these before shipping changes:

```bash
npm run typecheck
npm run test
npm run build
```

For browser smoke testing, start a static server against `out` and run:

```bash
PORTFOLIO_BASE_URL=http://127.0.0.1:4174 npm run test:e2e
```
