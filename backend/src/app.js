require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const { pool, ensureDefaultAdmin } = require('./config/db');
const { connectRedis } = require('./config/redis');
const { initSseRedisFanout } = require('./controllers/sse.controller');
const apiRoutes = require('./routes/api.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();
const PORT = Number(process.env.PORT || 4000);

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(uploadsDir));

app.use('/api', apiRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, req, res, next) => {
  if (err && err.message) {
    return res.status(400).json({ error: err.message });
  }
  return next(err);
});

async function waitForServices(maxRetries = 15) {
  for (let i = 1; i <= maxRetries; i += 1) {
    try {
      await pool.query('SELECT 1');
      await connectRedis();
      return;
    } catch (err) {
      console.log(`[Backend] Waiting for MySQL/Redis (${i}/${maxRetries}): ${err.message}`);
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
  throw new Error('Backend failed to connect to MySQL Local or Redis');
}

async function start() {
  await waitForServices();
  await ensureDefaultAdmin();
  await initSseRedisFanout();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Backend] SLiMS TV API & SSE listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('[Backend] Fatal error:', err);
  process.exit(1);
});
