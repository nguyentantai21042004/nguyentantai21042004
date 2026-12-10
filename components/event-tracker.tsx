"use client";

import { useEffect } from "react";

const EVENT_ENDPOINT = "/event";
const VISITOR_KEY = "portfolio-visitor-id";
const SESSION_KEY = "portfolio-session-id";
const EVENT_COOLDOWN_PREFIX = "portfolio-event-cooldown";
const PAGE_VIEW_COOLDOWN_MS = 30 * 60 * 1000;
const CTA_CLICK_COOLDOWN_MS = 2500;

function createId(prefix: string) {
  if (window.crypto?.randomUUID) return `${prefix}_${window.crypto.randomUUID()}`;
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

type StorageKind = "localStorage" | "sessionStorage";

// Reading `window.localStorage` itself throws a SecurityError in privacy-restricted browsers,
// so the property access lives inside the try block together with the call.
function storageGet(kind: StorageKind, key: string) {
  try {
    return window[kind].getItem(key);
  } catch {
    return null;
  }
}

function storageSet(kind: StorageKind, key: string, value: string) {
  try {
    window[kind].setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function getStoredId(kind: StorageKind, key: string, prefix: string) {
  const existingId = storageGet(kind, key);
  if (existingId) return existingId;

  const newId = createId(prefix);
  storageSet(kind, key, newId);
  return newId;
}

type EventType = "page_view" | "cta_click";
type EventDetail = { id?: string | null; title?: string; label?: string; href?: string | null };

function buildEventPayload(type: EventType, detail: EventDetail) {
  const visitorId = getStoredId("localStorage", VISITOR_KEY, "visitor");
  const sessionId = getStoredId("sessionStorage", SESSION_KEY, "session");

  return {
    type,
    detail,
    visitorId,
    sessionId,
    path: window.location.pathname,
    search: window.location.search,
    referrer: document.referrer || null,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
    },
    userAgent: window.navigator.userAgent,
    timestamp: new Date().toISOString(),
  };
}

function shouldSendWithCooldown(type: string, key: string, cooldownMs: number) {
  const cooldownKey = `${EVENT_COOLDOWN_PREFIX}:${type}:${key}`;
  const now = Date.now();
  const lastSentAt = Number(storageGet("localStorage", cooldownKey));

  if (Number.isFinite(lastSentAt) && now - lastSentAt < cooldownMs) {
    return false;
  }

  storageSet("localStorage", cooldownKey, String(now));
  return true;
}

function sendEvent(type: EventType, detail: EventDetail) {
  try {
    const payload = JSON.stringify(buildEventPayload(type, detail));

    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon(EVENT_ENDPOINT, blob)) {
        return;
      }
    }

    fetch(EVENT_ENDPOINT, {
      method: "POST",
      body: payload,
      headers: { "content-type": "application/json" },
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Tracking must never break the page.
  }
}

export function EventTracker() {
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const target = event.target instanceof Element ? event.target.closest("[data-track]") : null;
      if (!(target instanceof HTMLElement)) return;

      const trackId = target.getAttribute("data-track");
      if (!shouldSendWithCooldown("cta_click", trackId || target.getAttribute("href") || "", CTA_CLICK_COOLDOWN_MS)) {
        return;
      }

      sendEvent("cta_click", {
        id: trackId,
        label: (target.textContent?.trim().replace(/\s+/g, " ") || "").slice(0, 120),
        href: target.getAttribute("href")?.slice(0, 200) ?? null,
      });
    }

    // Attach the listener before anything else so a failure while sending the page view
    // can never leave clicks untracked.
    document.addEventListener("click", handleClick);

    if (shouldSendWithCooldown("page_view", window.location.pathname, PAGE_VIEW_COOLDOWN_MS)) {
      sendEvent("page_view", {
        title: document.title.slice(0, 120),
      });
    }

    return () => document.removeEventListener("click", handleClick);
  }, []);

  return null;
}
