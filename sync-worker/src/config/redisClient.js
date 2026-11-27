const { createClient } = require('redis');

const redisHost = process.env.REDIS_HOST || 'redis';
const redisPort = Number(process.env.REDIS_PORT || 6379);
const redisUrl = `redis://${redisHost}:${redisPort}`;

const redisPublisher = createClient({ url: redisUrl });
const redisSubscriber = createClient({ url: redisUrl });

redisPublisher.on('error', (err) => {
  console.error('[Redis Publisher] Error:', err.message);
});

redisSubscriber.on('error', (err) => {
  console.error('[Redis Subscriber] Error:', err.message);
});

async function connectRedis() {
  if (!redisPublisher.isOpen) {
    await redisPublisher.connect();
  }
  if (!redisSubscriber.isOpen) {
    await redisSubscriber.connect();
  }
}

module.exports = {
  redisPublisher,
  redisSubscriber,
  connectRedis
};
