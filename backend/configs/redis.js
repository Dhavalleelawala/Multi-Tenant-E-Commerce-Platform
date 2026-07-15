/**
 * Optional Redis cache — skips gracefully when REDIS_URL is unset.
 * Use Upstash / Docker Redis for hot catalog responses under crowd load.
 */
import Redis from "ioredis";

let client = null;
let status = "skipped";

function getClient() {
  const url = String(process.env.REDIS_URL || "").trim();
  if (!url) {
    status = "skipped";
    return null;
  }
  if (client) return client;

  try {
    client = new Redis(url, {
      maxRetriesPerRequest: 1,
      enableReadyCheck: true,
      lazyConnect: false,
      connectTimeout: 4000,
    });
    client.on("connect", () => {
      status = "connected";
    });
    client.on("ready", () => {
      status = "connected";
    });
    client.on("error", (err) => {
      status = "error";
      console.warn("[redis]", err.message);
    });
    client.on("end", () => {
      status = "disconnected";
    });
    return client;
  } catch (err) {
    status = "error";
    console.warn("[redis] init failed:", err.message);
    client = null;
    return null;
  }
}

export function redisStatus() {
  getClient();
  return status;
}

export async function cacheGet(key) {
  const redis = getClient();
  if (!redis) return null;
  try {
    const raw = await redis.get(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.warn("[redis] get failed:", err.message);
    return null;
  }
}

export async function cacheSet(key, value, ttlSeconds = 60) {
  const redis = getClient();
  if (!redis) return false;
  try {
    const payload = JSON.stringify(value);
    if (ttlSeconds > 0) {
      await redis.set(key, payload, "EX", ttlSeconds);
    } else {
      await redis.set(key, payload);
    }
    return true;
  } catch (err) {
    console.warn("[redis] set failed:", err.message);
    return false;
  }
}

export async function cacheDel(...keys) {
  const redis = getClient();
  if (!redis || !keys.length) return 0;
  try {
    return await redis.del(...keys);
  } catch (err) {
    console.warn("[redis] del failed:", err.message);
    return 0;
  }
}

/** Delete keys matching a pattern (SCAN). Avoid KEYS on large DBs. */
export async function cacheDelPattern(pattern) {
  const redis = getClient();
  if (!redis) return 0;
  let deleted = 0;
  try {
    let cursor = "0";
    do {
      const [next, keys] = await redis.scan(cursor, "MATCH", pattern, "COUNT", 100);
      cursor = next;
      if (keys.length) {
        deleted += await redis.del(...keys);
      }
    } while (cursor !== "0");
  } catch (err) {
    console.warn("[redis] delPattern failed:", err.message);
  }
  return deleted;
}

/** Bust catalog list/search/product caches after mutations. */
export async function invalidateCatalogCache(productId) {
  await cacheDelPattern("catalog:list:*");
  await cacheDelPattern("catalog:search:*");
  await cacheDelPattern("categories:*");
  if (productId) {
    await cacheDel(`catalog:product:${productId}`);
  }
}

export default {
  cacheGet,
  cacheSet,
  cacheDel,
  cacheDelPattern,
  invalidateCatalogCache,
  redisStatus,
};
