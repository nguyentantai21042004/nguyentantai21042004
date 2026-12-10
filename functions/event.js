const TELEGRAM_API = 'https://api.telegram.org/bot';

// Telegram is sent without parse_mode (plain text); Discord renders markdown,
// so markup characters are stripped from every client-controlled string.
const MAX_BODY_BYTES = 4096;
const EVENT_TYPES = new Set(['page_view', 'cta_click']);
const ID_PATTERN = /^[A-Za-z0-9_-]{1,80}$/;
// eslint-disable-next-line no-control-regex -- strip control and bidi characters on purpose
const CONTROL_CHARS = /[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g;
const MARKUP_CHARS = /[<>*`~|[\]\\@]/g;

// Forwarding budget per clock hour. A Workers KV namespace bound as RATE_KV makes the
// counts hold across isolates and locations; without it they hold per isolate only.
// The edge rule (WAF rate limiting on /event) stops bursts; this stops a slow flood.
const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_PER_IP = 20;
const RATE_GLOBAL = 60;
const RATE_TTL_SECONDS = 2 * 60 * 60;
const MEMORY_MAX_ENTRIES = 5000;
const memoryCounts = new Map();

// Keeps the map bounded. Expired entries go first; if it is still over the cap, per-IP
// counters go. The `all:` totals are never dropped here, so a flood of distinct IPs cannot
// reset the global hourly budget.
function trimMemoryCounts(now) {
  for (const [key, entry] of memoryCounts) {
    if (entry.expiresAt <= now) memoryCounts.delete(key);
  }
  if (memoryCounts.size <= MEMORY_MAX_ENTRIES) return;

  for (const key of memoryCounts.keys()) {
    if (key.startsWith('ip:')) memoryCounts.delete(key);
  }
}

export const memoryStore = {
  async get(key) {
    const entry = memoryCounts.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= Date.now()) {
      memoryCounts.delete(key);
      return null;
    }
    return entry.value;
  },
  async put(key, value, options) {
    const now = Date.now();
    if (memoryCounts.size > MEMORY_MAX_ENTRIES) trimMemoryCounts(now);
    memoryCounts.set(key, { value, expiresAt: now + options.expirationTtl * 1000 });
  },
};

export function resetMemoryRateLimit() {
  memoryCounts.clear();
}

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function cleanText(value, max = 200, fallback = '-') {
  if (typeof value !== 'string' && typeof value !== 'number') return fallback;
  const text = String(value)
    .replace(CONTROL_CHARS, ' ')
    .replace(MARKUP_CHARS, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
  return text || fallback;
}

// Cloudflare-provided metadata is trusted, so only control characters and length are handled.
function cleanMeta(value, max = 120) {
  if (value === null || value === undefined || value === '') return '';
  return String(value).replace(CONTROL_CHARS, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function cleanId(value) {
  return typeof value === 'string' && ID_PATTERN.test(value) ? value : 'unknown';
}

function cleanDimension(value) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(Math.max(Math.trunc(n), 0), 20000) : 0;
}

function cleanTimestamp(value) {
  if (typeof value === 'string' && value.length <= 40) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date.toISOString();
  }
  return new Date().toISOString();
}

// The IP can come from a client-controlled header, so markup is stripped like any other text.
function cleanHeader(value) {
  if (!value) return null;
  return cleanMeta(String(value).split(',')[0], 64).replace(MARKUP_CHARS, '') || null;
}

function joinPresent(values, separator = ', ') {
  return values.map((value) => cleanMeta(value)).filter(Boolean).join(separator);
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizePayload(raw) {
  if (!isPlainObject(raw) || typeof raw.type !== 'string' || !EVENT_TYPES.has(raw.type)) return null;

  const detail = isPlainObject(raw.detail) ? raw.detail : {};
  const viewport = isPlainObject(raw.viewport) ? raw.viewport : {};

  return {
    type: raw.type,
    detail: {
      id: cleanText(detail.id, 80, ''),
      title: cleanText(detail.title, 120, ''),
      label: cleanText(detail.label, 120, ''),
      href: cleanText(detail.href, 200, ''),
    },
    visitorId: cleanId(raw.visitorId),
    sessionId: cleanId(raw.sessionId),
    path: cleanText(raw.path, 200, '/'),
    search: cleanText(raw.search, 200, ''),
    referrer: cleanText(raw.referrer, 200, 'direct'),
    viewport: `${cleanDimension(viewport.width)}x${cleanDimension(viewport.height)}`,
    userAgent: cleanText(raw.userAgent, 200, 'unknown'),
    timestamp: cleanTimestamp(raw.timestamp),
  };
}

function getVisitorMeta(request) {
  const cf = request.cf || {};
  const ip =
    cleanHeader(request.headers.get('cf-connecting-ip')) ||
    cleanHeader(request.headers.get('x-forwarded-for')) ||
    cleanHeader(request.headers.get('x-real-ip'));

  return {
    ip,
    location: joinPresent([cf.city, cf.region, cf.country]),
    timezone: cleanMeta(cf.timezone),
    colo: cleanMeta(cf.colo),
    network: joinPresent([cf.asOrganization, cf.asn ? `AS${cf.asn}` : null], ' / '),
  };
}

function formatMessage(event, request) {
  const visitor = getVisitorMeta(request);

  return [
    `Tan Tai portfolio event: ${event.type}`,
    `Source: ${event.detail.id || event.detail.title || 'portfolio'}`,
    `Label: ${event.detail.label || '-'}`,
    `Link: ${event.detail.href || '-'}`,
    `Path: ${event.path}${event.search}`,
    `Referrer: ${event.referrer}`,
    `Viewport: ${event.viewport}`,
    `Visitor: ${event.visitorId}`,
    `Session: ${event.sessionId}`,
    `IP: ${visitor.ip || '-'}`,
    `Location: ${visitor.location || 'unknown'}`,
    `Timezone: ${visitor.timezone || 'unknown'}`,
    `Network: ${visitor.network || 'unknown'}`,
    `Cloudflare colo: ${visitor.colo || 'unknown'}`,
    `Browser: ${event.userAgent}`,
    `Time: ${event.timestamp}`,
  ].join('\n');
}

async function hashForKey(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest).slice(0, 12), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function readCount(store, key) {
  const count = Number(await store.get(key));
  return Number.isFinite(count) && count > 0 ? count : 0;
}

// True when this event may be forwarded. Fails closed: a limiter that cannot read or
// write its counters must not let traffic through to the owner's chat.
async function takeRateSlot(env, ip, now = Date.now()) {
  const store = env.RATE_KV || memoryStore;
  const bucket = Math.floor(now / RATE_WINDOW_MS);

  try {
    const ipKey = `ip:${await hashForKey(ip || 'unknown')}:${bucket}`;
    const globalKey = `all:${bucket}`;
    const [ipCount, globalCount] = await Promise.all([readCount(store, ipKey), readCount(store, globalKey)]);
    if (ipCount >= RATE_PER_IP || globalCount >= RATE_GLOBAL) return false;

    const options = { expirationTtl: RATE_TTL_SECONDS };
    await Promise.all([
      store.put(ipKey, String(ipCount + 1), options),
      store.put(globalKey, String(globalCount + 1), options),
    ]);
    return true;
  } catch (error) {
    console.error(error instanceof Error ? `rate limiter failed: ${error.message}` : 'rate limiter failed');
    return false;
  }
}

// Scheme, host and port. Opaque origins serialize to 'null' and never match.
function originOf(value) {
  try {
    const { origin } = new URL(value);
    return origin === 'null' ? null : origin;
  } catch {
    return null;
  }
}

function isSameSite(request) {
  const own = originOf(request.url);
  if (!own) return false;

  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');

  if (origin) return originOf(origin) === own;
  if (referer) return originOf(referer) === own;
  return false;
}

function isJsonContentType(request) {
  const mediaType = (request.headers.get('content-type') || '').split(';')[0] ?? '';
  return mediaType.trim().toLowerCase() === 'application/json';
}

async function readBoundedText(request) {
  const declared = Number(request.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return null;

  const text = await request.text();
  return new TextEncoder().encode(text).length > MAX_BODY_BYTES ? null : text;
}

// A thrown fetch error can carry the request URL, which holds the bot token or webhook secret.
// The original error is dropped on purpose so it can never reach a log.
async function postNotification(name, url, payload) {
  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(`${name} notification request failed`);
  }

  if (!response.ok) {
    throw new Error(`${name} notification failed: ${response.status}`);
  }

  return response;
}

async function notifyTelegram(env, message) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return null;

  return postNotification('Telegram', `${TELEGRAM_API}${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    chat_id: env.TELEGRAM_CHAT_ID,
    text: message,
    disable_web_page_preview: true,
  });
}

// flags 4 is SUPPRESS_EMBEDS: a link in the message must not unfurl in the channel.
async function notifyDiscord(env, message) {
  if (!env.DISCORD_WEBHOOK_URL) return null;

  return postNotification('Discord', env.DISCORD_WEBHOOK_URL, {
    content: message,
    allowed_mentions: { parse: [] },
    flags: 4,
  });
}

export async function onRequestPost({ request, env }) {
  if (!isSameSite(request)) {
    return jsonResponse(403, { error: 'Forbidden origin' });
  }

  if (!isJsonContentType(request)) {
    return jsonResponse(415, { error: 'JSON body required' });
  }

  const text = await readBoundedText(request);
  if (text === null) {
    return jsonResponse(413, { error: 'Payload too large' });
  }

  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON payload' });
  }

  const event = sanitizePayload(raw);
  if (!event) {
    return jsonResponse(422, { error: 'Unsupported event' });
  }

  if (!(await takeRateSlot(env, getVisitorMeta(request).ip))) {
    return new Response(JSON.stringify({ error: 'Too many events' }), {
      status: 429,
      headers: { 'content-type': 'application/json', 'retry-after': '3600' },
    });
  }

  const message = formatMessage(event, request);

  try {
    await Promise.all([notifyTelegram(env, message), notifyDiscord(env, message)]);
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'notification failed');
    return jsonResponse(502, { error: 'Notification failed' });
  }

  return new Response(null, { status: 204 });
}

export async function onRequestGet() {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
}

export async function onRequest() {
  return new Response(null, { status: 405, headers: { allow: 'GET, POST' } });
}
