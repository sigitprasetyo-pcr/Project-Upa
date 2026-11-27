const { pool } = require('../config/db');
const { redisClient } = require('../config/redis');

const DEFAULT_HEADER_SUBTITLE =
  'Kampus Bina Widya, Jl. Bangau Sakti KM. 12,5, Simpang Baru, Binawidya, Kota Pekanbaru, Riau 28293';

function normalizeSettingsRow(row) {
  if (!row) return null;
  let visibility = row.widget_visibility;
  if (typeof visibility === 'string') {
    try {
      visibility = JSON.parse(visibility);
    } catch (_) {
      visibility = {};
    }
  }
  return {
    activeMode: row.active_mode,
    activeBranchCode: row.active_branch_code,
    headerTitle: row.header_title,
    headerSubtitle:
      !row.header_subtitle || row.header_subtitle === 'MISSION-CONTROL TELEMETRY'
        ? DEFAULT_HEADER_SUBTITLE
        : row.header_subtitle,
    logoUrl:
      !row.logo_url ||
      row.logo_url === '/default-logo.png' ||
      row.logo_url === '/uploads/logo_1795801574619.png'
        ? '/dashboard-logo.png'
        : row.logo_url,
    slideDurationSec: Number(row.slide_duration_sec || 30),
    tickerSpeed: Number(row.ticker_speed || 1),
    popupEnabled: Boolean(row.popup_enabled),
    terminalNode: row.terminal_node || 'TERMINAL NODE 01',
    contactPhone: row.contact_phone,
    contactEmail: row.contact_email,
    portalUrl: row.portal_url,
    serviceHours: row.service_hours,
    isOpenNow: Boolean(row.is_open_now),
    qrLabel: row.qr_label,
    qrDescription: row.qr_description,
    widgetVisibility: visibility || {},
    updatedAt: row.updated_at
  };
}

async function loadCurrentSettings() {
  const [rows] = await pool.query('SELECT * FROM settings WHERE id = 1 LIMIT 1');
  return normalizeSettingsRow(rows[0]);
}

async function loadBranchSnapshot(branchCode) {
  if (redisClient.isOpen) {
    const cached = await redisClient.get(`slims:snapshot:${branchCode}`);
    if (cached) {
      return JSON.parse(cached);
    }
  }
  const [rows] = await pool.query(
    'SELECT payload, source_status, synced_at FROM snapshots WHERE branch_code = ? LIMIT 1',
    [branchCode]
  );
  if (!rows[0]) return null;
  const payload = typeof rows[0].payload === 'string' ? JSON.parse(rows[0].payload) : rows[0].payload;
  return {
    ...payload,
    sourceStatus: rows[0].source_status,
    syncedAt: rows[0].synced_at
  };
}

async function getHealth(req, res) {
  try {
    await pool.query('SELECT 1');
    const [snapRows] = await pool.query('SELECT MAX(synced_at) AS last_synced_at FROM snapshots');
    return res.json({
      status: 'ok',
      mysql: 'connected',
      redis: redisClient.isOpen ? 'connected' : 'disconnected',
      lastSyncedAt: snapRows[0]?.last_synced_at || null,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', error: err.message });
  }
}

async function getDashboardFallback(req, res) {
  try {
    const config = await loadCurrentSettings();
    const requested = req.params.branchCode;
    const effectiveBranch = !requested || requested === 'active'
      ? (config?.activeBranchCode || 'pusat')
      : requested;

    const snapshot = await loadBranchSnapshot(effectiveBranch);
    const [branchRows] = await pool.query(
      'SELECT branch_code, name, location_label, is_central, last_status, last_ping_ms FROM branches WHERE is_active = 1 ORDER BY is_central DESC, id ASC'
    );

    return res.json({
      config,
      branchCode: effectiveBranch,
      snapshot,
      branches: branchRows
    });
  } catch (err) {
    console.error('[DashboardController] fallback error:', err);
    return res.status(500).json({ error: 'Gagal memuat data dashboard' });
  }
}

module.exports = {
  getHealth,
  getDashboardFallback,
  loadCurrentSettings,
  loadBranchSnapshot,
  normalizeSettingsRow
};
