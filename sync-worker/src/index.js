require('dotenv').config();
const localDbPool = require('./config/localDbPool');
const { connectRedis, redisSubscriber } = require('./config/redisClient');
const { runSyncCycle } = require('./services/aggregator.service');

const rawInterval = Number(process.env.SYNC_INTERVAL_SECONDS || 20);
const intervalSec = Math.min(30, Math.max(15, Number.isNaN(rawInterval) ? 20 : rawInterval));

let isSyncing = false;

async function executeSafeSync(trigger = 'scheduler') {
  if (isSyncing) return;
  isSyncing = true;
  const startedAt = Date.now();
  try {
    const syncedBranches = await runSyncCycle();
    const duration = Date.now() - startedAt;
    console.log(`[SyncWorker] (${trigger}) Synced [${syncedBranches.join(', ')}] in ${duration}ms`);
  } catch (err) {
    console.error(`[SyncWorker] (${trigger}) Cycle error:`, err.message);
  } finally {
    isSyncing = false;
  }
}

async function waitForDependencies(maxRetries = 15) {
  for (let i = 1; i <= maxRetries; i += 1) {
    try {
      await localDbPool.query('SELECT 1');
      await connectRedis();
      return;
    } catch (err) {
      console.log(`[SyncWorker] Waiting for MySQL/Redis (${i}/${maxRetries}): ${err.message}`);
      await new Promise((resolve) => setTimeout(resolve, 2500));
    }
  }
  throw new Error('Could not connect to MySQL Local or Redis after retries');
}

async function bootstrap() {
  await waitForDependencies();

  // Listen for manual sync requests from Admin Dashboard
  await redisSubscriber.subscribe('slims:command:sync', async () => {
    await executeSafeSync('manual');
  });

  // Initial sync immediately
  await executeSafeSync('startup');

  // Schedule periodic sync every 15 - 30 seconds
  setInterval(() => {
    executeSafeSync('interval');
  }, intervalSec * 1000);

  console.log(`[SyncWorker] Running every ${intervalSec}s`);
}

bootstrap().catch((err) => {
  console.error('[SyncWorker] Fatal startup error:', err);
  process.exit(1);
});
