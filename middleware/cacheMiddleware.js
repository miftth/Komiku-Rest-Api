const cacheStore = new Map();
const MAX_CACHE_ENTRIES = 500;

function cacheMiddleware(ttlSeconds = 300) {
  const ttlMs = ttlSeconds * 1000;

  return (req, res, next) => {
    if (req.method !== "GET") return next();

    const key = req.originalUrl || req.url;
    const cached = cacheStore.get(key);

    if (cached && cached.expiresAt > Date.now()) {
      res.setHeader("X-Cache", "HIT");
      return res.status(cached.statusCode).json(cached.body);
    }

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        if (cacheStore.size >= MAX_CACHE_ENTRIES) {
          const oldestKey = cacheStore.keys().next().value;
          cacheStore.delete(oldestKey);
        }
        cacheStore.set(key, {
          statusCode: res.statusCode,
          body,
          expiresAt: Date.now() + ttlMs,
        });
      }
      res.setHeader("X-Cache", "MISS");
      return originalJson(body);
    };

    next();
  };
}

module.exports = cacheMiddleware;
