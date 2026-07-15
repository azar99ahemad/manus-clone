const bucket = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, max = 60, windowMs = 60_000) {
  const now = Date.now();
  const value = bucket.get(key);

  if (!value || value.resetAt < now) {
    bucket.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: max - 1 };
  }

  if (value.count >= max) {
    return { ok: false, remaining: 0, retryAfterMs: value.resetAt - now };
  }

  value.count += 1;
  return { ok: true, remaining: max - value.count };
}
