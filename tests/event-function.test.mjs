import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import {
  memoryStore,
  onRequest,
  onRequestGet,
  onRequestPost,
  resetMemoryRateLimit,
} from '../functions/event.js';

const samplePayload = {
  type: 'cta_click',
  detail: {
    id: 'hero_contact',
    label: 'Contact me',
    href: '#contact',
  },
  visitorId: 'visitor-test',
  sessionId: 'session-test',
  path: '/',
  search: '?utm_source=test',
  referrer: 'https://example.com',
  viewport: {
    width: 390,
    height: 844,
  },
  userAgent: 'Playwright Test Browser',
  timestamp: '2026-05-17T09:00:00.000Z',
};

function jsonRequest(body, { headers = {}, cf } = {}) {
  const request = new Request('https://tantai.id.vn/event', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://tantai.id.vn', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

  if (cf) {
    Object.defineProperty(request, 'cf', {
      value: cf,
    });
  }

  return request;
}

describe('Cloudflare Pages notification function', () => {
  beforeEach(() => {
    resetMemoryRateLimit();
  });

  it('responds to health checks', async () => {
    const response = await onRequestGet();

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
  });

  it('rejects invalid JSON payloads', async () => {
    const request = new Request('https://tantai.id.vn/event', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'https://tantai.id.vn' },
      body: 'not json',
    });

    const response = await onRequestPost({ request, env: {} });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: 'Invalid JSON payload' });
  });

  it('accepts valid events without notification secrets', async () => {
    const response = await onRequestPost({
      request: jsonRequest(samplePayload),
      env: {},
    });

    assert.equal(response.status, 204);
  });

  it('sends configured Telegram notifications with portfolio header and visitor metadata', async () => {
    const originalFetch = globalThis.fetch;
    const calls = [];

    globalThis.fetch = async (url, options) => {
      calls.push({
        url: String(url),
        body: JSON.parse(options.body),
      });

      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    };

    try {
      const response = await onRequestPost({
        request: jsonRequest(samplePayload, {
          headers: {
            'cf-connecting-ip': '203.0.113.42',
          },
          cf: {
            city: 'Ho Chi Minh City',
            region: 'Ho Chi Minh',
            country: 'VN',
            latitude: '10.8231',
            longitude: '106.6297',
            timezone: 'Asia/Ho_Chi_Minh',
            colo: 'SGN',
            asn: 64512,
            asOrganization: 'Example ISP',
          },
        }),
        env: {
          TELEGRAM_BOT_TOKEN: 'telegram-token',
          TELEGRAM_CHAT_ID: 'telegram-chat',
        },
      });

      assert.equal(response.status, 204);
      assert.equal(calls.length, 1);
      assert.equal(calls[0].url, 'https://api.telegram.org/bottelegram-token/sendMessage');
      assert.equal(calls[0].body.chat_id, 'telegram-chat');
      assert.match(calls[0].body.text, /Tan Tai portfolio event: cta_click/);
      assert.match(calls[0].body.text, /Source: hero_contact/);
      assert.match(calls[0].body.text, /Visitor: visitor-test/);
      assert.match(calls[0].body.text, /Session: session-test/);
      assert.match(calls[0].body.text, /IP: 203.0.113.42/);
      assert.match(calls[0].body.text, /Location: Ho Chi Minh City, Ho Chi Minh, VN/);
      assert.doesNotMatch(calls[0].body.text, /Coordinates|10\.8231|106\.6297/);
      assert.match(calls[0].body.text, /Network: Example ISP \/ AS64512/);
      assert.match(calls[0].body.text, /Viewport: 390x844/);
      assert.match(calls[0].body.text, /Browser: Playwright Test Browser/);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  async function forwardedTexts(request) {
    const originalFetch = globalThis.fetch;
    const texts = [];
    globalThis.fetch = async (url, options) => {
      texts.push(JSON.parse(options.body).text);
      return new Response('{}', { status: 200 });
    };
    try {
      const response = await onRequestPost({
        request,
        env: { TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: 'c' },
      });
      return { response, texts };
    } finally {
      globalThis.fetch = originalFetch;
    }
  }

  it('rejects cross-origin requests without forwarding', async () => {
    const { response, texts } = await forwardedTexts(
      jsonRequest(samplePayload, { headers: { origin: 'https://evil.example' } }),
    );

    assert.equal(response.status, 403);
    assert.equal(texts.length, 0);
  });

  it('rejects requests with neither Origin nor Referer', async () => {
    const request = new Request('https://tantai.id.vn/event', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(samplePayload),
    });
    const { response, texts } = await forwardedTexts(request);

    assert.equal(response.status, 403);
    assert.equal(texts.length, 0);
  });

  it('accepts a same-host Referer when Origin is absent and rejects a foreign one', async () => {
    const make = (referer) =>
      new Request('https://tantai.id.vn/event', {
        method: 'POST',
        headers: { 'content-type': 'application/json', referer },
        body: JSON.stringify(samplePayload),
      });

    assert.equal((await forwardedTexts(make('https://tantai.id.vn/'))).response.status, 204);
    assert.equal((await forwardedTexts(make('https://evil.example/'))).response.status, 403);
  });

  it('rejects an http:// origin of the same host', async () => {
    const { response, texts } = await forwardedTexts(
      jsonRequest(samplePayload, { headers: { origin: 'http://tantai.id.vn' } }),
    );

    assert.equal(response.status, 403);
    assert.equal(texts.length, 0);
  });

  it('drops unknown event types', async () => {
    const { response, texts } = await forwardedTexts(jsonRequest({ ...samplePayload, type: 'spam' }));

    assert.equal(response.status, 422);
    assert.equal(texts.length, 0);
  });

  it('rejects oversize bodies', async () => {
    const big = { ...samplePayload, userAgent: 'x'.repeat(10000) };
    const { response, texts } = await forwardedTexts(jsonRequest(big));

    assert.equal(response.status, 413);
    assert.equal(texts.length, 0);
  });

  it('rejects non-JSON content types', async () => {
    const request = new Request('https://tantai.id.vn/event', {
      method: 'POST',
      headers: { 'content-type': 'text/plain', origin: 'https://tantai.id.vn' },
      body: JSON.stringify(samplePayload),
    });
    const { response } = await forwardedTexts(request);

    assert.equal(response.status, 415);
  });

  it('rejects a content type that only mentions application/json after a parameter separator', async () => {
    const request = new Request('https://tantai.id.vn/event', {
      method: 'POST',
      headers: { 'content-type': 'text/plain; application/json', origin: 'https://tantai.id.vn' },
      body: JSON.stringify(samplePayload),
    });
    const { response, texts } = await forwardedTexts(request);

    assert.equal(response.status, 415);
    assert.equal(texts.length, 0);
  });

  it('accepts application/json with a charset parameter in any case', async () => {
    const request = new Request('https://tantai.id.vn/event', {
      method: 'POST',
      headers: { 'content-type': ' Application/JSON ; charset=utf-8', origin: 'https://tantai.id.vn' },
      body: JSON.stringify(samplePayload),
    });
    const { response } = await forwardedTexts(request);

    assert.equal(response.status, 204);
  });

  it('answers 502 and keeps the token and webhook URL out of the log when fetch throws', async () => {
    const originalFetch = globalThis.fetch;
    const originalError = console.error;
    const logged = [];
    globalThis.fetch = async (url) => {
      throw new TypeError(`fetch failed for ${String(url)}`);
    };
    console.error = (...args) => logged.push(args.map(String).join(' '));

    try {
      const response = await onRequestPost({
        request: jsonRequest(samplePayload),
        env: {
          TELEGRAM_BOT_TOKEN: 'secret-bot-token',
          TELEGRAM_CHAT_ID: 'telegram-chat',
          DISCORD_WEBHOOK_URL: 'https://discord.example/api/webhooks/secret-webhook-id',
        },
      });

      assert.equal(response.status, 502);
      assert.ok(logged.length > 0);
      const output = logged.join('\n');
      assert.ok(!output.includes('secret-bot-token'));
      assert.ok(!output.includes('secret-webhook-id'));
      assert.ok(!output.includes('api.telegram.org'));
    } finally {
      globalThis.fetch = originalFetch;
      console.error = originalError;
    }
  });

  it('sends Discord notifications with embeds suppressed and mentions disabled', async () => {
    const originalFetch = globalThis.fetch;
    const calls = [];
    globalThis.fetch = async (url, options) => {
      calls.push({ url: String(url), body: JSON.parse(options.body) });
      return new Response('{}', { status: 200 });
    };

    try {
      const response = await onRequestPost({
        request: jsonRequest(samplePayload),
        env: { DISCORD_WEBHOOK_URL: 'https://discord.example/api/webhooks/test' },
      });

      assert.equal(response.status, 204);
      assert.equal(calls.length, 1);
      assert.equal(calls[0].url, 'https://discord.example/api/webhooks/test');
      assert.equal(calls[0].body.flags, 4);
      assert.deepEqual(calls[0].body.allowed_mentions, { parse: [] });
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('strips markup characters from an IP taken from a fallback header', async () => {
    const { response, texts } = await forwardedTexts(
      jsonRequest(samplePayload, { headers: { 'x-forwarded-for': '[203.0.113.5](http://e)*@everyone' } }),
    );

    assert.equal(response.status, 204);
    assert.doesNotMatch(texts[0], /IP: .*[[\]*@<>`]/);
  });

  it('strips markup, control characters and caps field length', async () => {
    const { response, texts } = await forwardedTexts(
      jsonRequest({
        ...samplePayload,
        detail: { id: 'a<b>*bold*`c`[x](http://e)@everyone\u0007\nInjected: yes', label: 'y'.repeat(500) },
        visitorId: 'bad id\nIP: 1.1.1.1',
      }),
    );

    assert.equal(response.status, 204);
    const text = texts[0];
    assert.match(text, /Source: abboldcx\(http:\/\/e\)everyone Injected: yes/);
    assert.doesNotMatch(text, /[<>*`[\]@\u0007]/);
    assert.equal(text.split('\n').filter((line) => line.startsWith('IP:')).length, 1);
    assert.match(text, /Visitor: unknown/);
    assert.ok(!text.includes('y'.repeat(121)));
  });

  it('rejects non-POST methods with 405', async () => {
    const response = await onRequest();

    assert.equal(response.status, 405);
  });
});

function fakeKv({ failPut = false } = {}) {
  const data = new Map();
  return {
    data,
    async get(key) {
      return data.has(key) ? data.get(key) : null;
    },
    async put(key, value) {
      if (failPut) throw new Error('KV write quota exceeded');
      data.set(key, value);
    },
  };
}

async function withCountedFetch(run) {
  const originalFetch = globalThis.fetch;
  let forwarded = 0;
  globalThis.fetch = async () => {
    forwarded += 1;
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  };
  try {
    await run();
  } finally {
    globalThis.fetch = originalFetch;
  }
  return forwarded;
}

const notifyEnv = { TELEGRAM_BOT_TOKEN: 'telegram-token', TELEGRAM_CHAT_ID: 'telegram-chat' };

describe('event forwarding budget', () => {
  beforeEach(() => {
    resetMemoryRateLimit();
  });

  it('stops forwarding one IP after 20 events in the hour and answers 429', async () => {
    const env = { ...notifyEnv, RATE_KV: fakeKv() };
    const statuses = [];

    const forwarded = await withCountedFetch(async () => {
      for (let i = 0; i < 22; i += 1) {
        const response = await onRequestPost({
          request: jsonRequest(samplePayload, { headers: { 'cf-connecting-ip': '203.0.113.7' } }),
          env,
        });
        statuses.push(response.status);
      }
    });

    assert.equal(forwarded, 20);
    assert.deepEqual(statuses.slice(0, 20), Array(20).fill(204));
    assert.deepEqual(statuses.slice(20), [429, 429]);
  });

  it('caps all visitors together at 60 forwarded events in the hour', async () => {
    const env = { ...notifyEnv, RATE_KV: fakeKv() };
    let last;

    const forwarded = await withCountedFetch(async () => {
      for (let i = 0; i < 65; i += 1) {
        last = await onRequestPost({
          request: jsonRequest(samplePayload, { headers: { 'cf-connecting-ip': `198.51.100.${i}` } }),
          env,
        });
      }
    });

    assert.equal(forwarded, 60);
    assert.equal(last.status, 429);
    assert.equal(last.headers.get('retry-after'), '3600');
  });

  it('keeps raw IP addresses out of the counter keys', async () => {
    const kv = fakeKv();

    await withCountedFetch(async () => {
      await onRequestPost({
        request: jsonRequest(samplePayload, { headers: { 'cf-connecting-ip': '203.0.113.99' } }),
        env: { ...notifyEnv, RATE_KV: kv },
      });
    });

    assert.equal(kv.data.size, 2);
    for (const key of kv.data.keys()) {
      assert.ok(!key.includes('203.0.113.99'));
    }
  });

  it('forwards nothing when the counter store cannot be written', async () => {
    let response;

    const forwarded = await withCountedFetch(async () => {
      response = await onRequestPost({
        request: jsonRequest(samplePayload),
        env: { ...notifyEnv, RATE_KV: fakeKv({ failPut: true }) },
      });
    });

    assert.equal(forwarded, 0);
    assert.equal(response.status, 429);
  });

  it('keeps the hourly total in memory after a flood of distinct IPs fills the store', async () => {
    const bucket = Math.floor(Date.now() / (60 * 60 * 1000));
    const allKey = `all:${bucket}`;
    const options = { expirationTtl: 2 * 60 * 60 };

    await withCountedFetch(async () => {
      const response = await onRequestPost({
        request: jsonRequest(samplePayload, { headers: { 'cf-connecting-ip': '203.0.113.9' } }),
        env: notifyEnv,
      });
      assert.equal(response.status, 204);
    });
    assert.equal(await memoryStore.get(allKey), '1');

    for (let i = 0; i < 5100; i += 1) {
      await memoryStore.put(`ip:flood-${i}:${bucket}`, '1', options);
    }

    assert.equal(await memoryStore.get(allKey), '1');
  });

  it('applies the same per-IP budget in memory when no KV namespace is bound', async () => {
    const statuses = [];

    const forwarded = await withCountedFetch(async () => {
      for (let i = 0; i < 21; i += 1) {
        const response = await onRequestPost({
          request: jsonRequest(samplePayload, { headers: { 'cf-connecting-ip': '203.0.113.8' } }),
          env: notifyEnv,
        });
        statuses.push(response.status);
      }
    });

    assert.equal(forwarded, 20);
    assert.equal(statuses.at(-1), 429);
  });
});
