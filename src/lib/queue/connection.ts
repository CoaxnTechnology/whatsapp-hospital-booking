import { Redis } from "ioredis";

const globalForRedis = globalThis as unknown as { redisConnection?: Redis };

export const redisConnection =
  globalForRedis.redisConnection ??
  new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", {
    maxRetriesPerRequest: null, // required by BullMQ
  });

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redisConnection = redisConnection;
}
