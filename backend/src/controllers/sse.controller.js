const { redisSubscriber } = require('../config/redis');
const { loadCurrentSettings, loadBranchSnapshot } = require('./dashboard.controller');

// Active SSE clients: Set<{ res, requestedBranch, effectiveBranch }>
const sseClients = new Set();
let isSubscriberBound = false;

function writeSseEvent(res, eventName, data) {
  res.write(`event: ${eventName}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

async function initSseRedisFanout() {
  if (isSubscriberBound) return;
  isSubscriberBound = true;

  await redisSubscriber.pSubscribe('slims:telemetry:*', (message, channel) => {
    const branchCode = channel.replace('slims:telemetry:', '');
    if (!branchCode || branchCode === 'updates') return;

    let parsed;
    try {
      parsed = JSON.parse(message);
    } catch (_) {
      return;
    }

    for (const client of sseClients) {
      if (client.effectiveBranch === branchCode) {
        try {
          writeSseEvent(client.res, 'telemetry', parsed);
        } catch (_) {
          sseClients.delete(client);
        }
      }
    }
  });

  await redisSubscriber.subscribe('slims:config:updated', async (message) => {
    let nextConfig;
    try {
      nextConfig = JSON.parse(message);
    } catch (_) {
      return;
    }

    for (const client of sseClients) {
      try {
        const previousEffective = client.effectiveBranch;
        if (client.requestedBranch === 'active' && nextConfig?.activeBranchCode) {
          client.effectiveBranch = nextConfig.activeBranchCode;
        }
        writeSseEvent(client.res, 'config', nextConfig);

        // If active branch changed, immediately push the new branch snapshot
        if (client.effectiveBranch !== previousEffective) {
          const snap = await loadBranchSnapshot(client.effectiveBranch);
          if (snap) {
            writeSseEvent(client.res, 'telemetry', snap);
          }
        }
      } catch (_) {
        sseClients.delete(client);
      }
    }
  });
}

async function streamBranch(req, res) {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  const requestedBranch = req.params.branchCode || 'active';

  try {
    const config = await loadCurrentSettings();
    const effectiveBranch = requestedBranch === 'active'
      ? (config?.activeBranchCode || 'pusat')
      : requestedBranch;

    const snapshot = await loadBranchSnapshot(effectiveBranch);

    const client = { res, requestedBranch, effectiveBranch };
    sseClients.add(client);

    writeSseEvent(res, 'init', {
      config,
      branchCode: effectiveBranch,
      snapshot
    });

    const heartbeat = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch (_) {
        clearInterval(heartbeat);
        sseClients.delete(client);
      }
    }, 15000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(client);
    });
  } catch (err) {
    console.error('[SseController] stream error:', err);
    writeSseEvent(res, 'error', { message: 'Gagal menginisialisasi stream telemetri' });
    res.end();
  }
}

module.exports = {
  streamBranch,
  initSseRedisFanout,
  getConnectedClientCount: () => sseClients.size
};
