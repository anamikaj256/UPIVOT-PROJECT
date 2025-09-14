
 function createCacheMiddleware({ ttlSeconds = 60 } = {}) {
  const cache = new Map();

  return (req, res, next) => {
    if (req.method !== 'GET') return next();

    const key = req.originalUrl || req.url;
    const entry = cache.get(key);
    const now = Date.now();

    if (entry && entry.expiresAt > now) {
      // serve cached response
      res.set('x-cache', 'HIT');
      return res.json(entry.data);
    }

    // hijack res.json to store the response in cache
    const origJson = res.json.bind(res);
    res.json = (body) => {
      cache.set(key, {
        data: body,
        expiresAt: now + ttlSeconds * 1000
      });
      res.set('x-cache', 'MISS');
      return origJson(body);
    };

    next();
  };
}

module.exports = { createCacheMiddleware };
