/**
 * Small in-memory sliding-window rate limiter.
 * On Vercel each serverless instance keeps its own memory, so this is a soft limit that stops
 * bursts from one visitor. For a hard global limit, swap this for Upstash Redis (see README).
 */
const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    return { ok: false as const, retryAfter: Math.ceil((windowMs - (now - list[0])) / 1000) };
  }
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  }
  return { ok: true as const };
}
