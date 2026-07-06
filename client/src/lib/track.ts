// Lightweight first-party funnel analytics: UTM capture, sticky visitor id,
// deterministic A/B variant assignment, and beaconed events to /api/track.
// Demo-grade — no cookies, no third-party pixels, nothing personal.

interface Utm {
  source?: string;
  medium?: string;
  campaign?: string;
  term?: string;
  content?: string;
}

const VISITOR_KEY = 'fc-visitor';
const UTM_KEY = 'fc-utm';

function visitorId(): string {
  let id = localStorage.getItem(VISITOR_KEY);
  if (!id) {
    id = `v_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
    localStorage.setItem(VISITOR_KEY, id);
  }
  return id;
}

export function captureUtm(): Utm {
  const params = new URLSearchParams(window.location.search);
  const fresh: Utm = {};
  (['source', 'medium', 'campaign', 'term', 'content'] as const).forEach((k) => {
    const v = params.get(`utm_${k}`);
    if (v) fresh[k] = v.slice(0, 80);
  });
  if (Object.keys(fresh).length > 0) {
    localStorage.setItem(UTM_KEY, JSON.stringify(fresh));
    return fresh;
  }
  try {
    return JSON.parse(localStorage.getItem(UTM_KEY) ?? '{}') as Utm;
  } catch {
    return {};
  }
}

// Sticky 50/50 headline experiment, derived from the visitor id so the same
// visitor always sees the same copy.
export function headlineVariant(): 'speed' | 'cost' {
  const id = visitorId();
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % 2 === 0 ? 'speed' : 'cost';
}

export function track(event: string, props: Record<string, unknown> = {}) {
  const payload = JSON.stringify({
    event,
    props,
    visitor: visitorId(),
    variant: headlineVariant(),
    utm: captureUtm(),
    path: window.location.pathname,
  });
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/track', new Blob([payload], { type: 'application/json' }));
    } else {
      void fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true });
    }
  } catch {
    /* analytics must never break the app */
  }
}

// Fire an event at most once per session (e.g. exit-intent shown).
export function trackOnce(event: string, props: Record<string, unknown> = {}) {
  const key = `fc-once-${event}`;
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, '1');
  track(event, props);
}
