const { createClient } = require('redis');

const redisHost = process.env.REDIS_HOST || 'redis';
const redisPort = Number(process.env.REDIS_PORT || 6379);
const redisUrl = `redis://${redisHost}:${redisPort}`;

const redisClient = createClient({ url: redisUrl });
const redisSubscriber = createClient({ url: redisUrl });

redisClient.on('error', (err) => {
  console.error('[Backend Redis Client] Error:', err.message);
});

redisSubscriber.on('error', (err) => {
  console.error('[Backend Redis Subscriber] Error:', err.message);
});

async function connectRedis() {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
  if (!redisSubscriber.isOpen) {
    await redisSubscriber.connect();
  }
}

module.exports = {
  redisClient,
  redisSubscriber,
  connectRedis
};
