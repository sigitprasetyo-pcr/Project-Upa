const mysql = require('mysql2/promise');

const poolRegistry = new Map();

function buildPoolKey(cfg) {
  return `${cfg.db_host}:${cfg.db_port || 3306}:${cfg.db_name}:${cfg.db_user || ''}:${cfg.db_password || ''}`;
}

/**
 * Resolve effective DB config from branch row or fallback env vars.
 */
function resolveSlimsConfig(branch) {
  let host = branch.db_host;
  let port = Number(branch.db_port || 3306);
  let database = branch.db_name;
  let user = branch.db_user;
  let password = branch.db_password;

  if (!host && branch.branch_code === 'pusat' && process.env.SLIMS_PUSAT_HOST) {
    host = process.env.SLIMS_PUSAT_HOST;
    port = Number(process.env.SLIMS_PUSAT_PORT || 3306);
    database = process.env.SLIMS_PUSAT_DATABASE || 'senayan';
    user = process.env.SLIMS_PUSAT_USER || 'slims_readonly';
    password = process.env.SLIMS_PUSAT_PASSWORD || '';
  } else if (!host && branch.branch_code === 'cabang-b' && process.env.SLIMS_CABANG_B_HOST) {
    host = process.env.SLIMS_CABANG_B_HOST;
    port = Number(process.env.SLIMS_CABANG_B_PORT || 3306);
    database = process.env.SLIMS_CABANG_B_DATABASE || 'senayan_cabang_b';
    user = process.env.SLIMS_CABANG_B_USER || 'slims_readonly';
    password = process.env.SLIMS_CABANG_B_PASSWORD || '';
  }

  if (!host || !database || branch.db_type === 'local_only') {
    return null;
  }

  return {
    db_host: host,
    db_port: port,
    db_name: database,
    db_user: user || 'slims_readonly',
    db_password: password || ''
  };
}

function getSlimsPool(branch) {
  const cfg = resolveSlimsConfig(branch);
  if (!cfg) return null;

  const key = buildPoolKey(cfg);
  if (!poolRegistry.has(key)) {
    const pool = mysql.createPool({
      host: cfg.db_host,
      port: cfg.db_port,
      user: cfg.db_user,
      password: cfg.db_password,
      database: cfg.db_name,
      waitForConnections: true,
      connectionLimit: 3,
      queueLimit: 0,
      connectTimeout: 4000,
      enableKeepAlive: true,
      timezone: '+07:00'
    });
    poolRegistry.set(key, pool);
  }
  return poolRegistry.get(key);
}

/**
 * Execute a read-only query against SLiMS without blocking transactions.
 */
async function runReadOnlyQuery(pool, sql, params = []) {
  const conn = await pool.getConnection();
  try {
    try {
      await conn.query('SET SESSION TRANSACTION READ ONLY');
    } catch (_) {
      // Older MySQL/MariaDB versions or restricted accounts may skip session hint
    }
    const [rows] = await conn.query({ sql, timeout: 4000 }, params);
    return rows;
  } finally {
    conn.release();
  }
}

async function pingSlimsBranch(branch) {
  const pool = getSlimsPool(branch);
  if (!pool) {
    return { connected: false, pingMs: null, reason: 'unconfigured' };
  }
  const start = Date.now();
  try {
    await runReadOnlyQuery(pool, 'SELECT 1 AS ok');
    return { connected: true, pingMs: Date.now() - start, pool };
  } catch (err) {
    return { connected: false, pingMs: null, reason: err.message };
  }
}

module.exports = {
  getSlimsPool,
  runReadOnlyQuery,
  pingSlimsBranch,
  resolveSlimsConfig
};
