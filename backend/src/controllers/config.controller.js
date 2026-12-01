const path = require('path');
const fs = require('fs');
const mysql = require('mysql2/promise');
const { pool } = require('../config/db');
const { redisClient } = require('../config/redis');
const { loadCurrentSettings } = require('./dashboard.controller');
const { getConnectedClientCount } = require('./sse.controller');

const BRANCH_SELECT_SQL = `SELECT id, branch_code, name, location_label, is_central, db_type,
  db_host, db_port, db_name, db_user, (db_password IS NOT NULL AND db_password <> '') AS has_password,
  is_active, last_ping_ms, last_status, last_checked_at
  FROM branches ORDER BY is_central DESC, id ASC`;

async function fetchBranches() {
  const [rows] = await pool.query(BRANCH_SELECT_SQL);
  return rows;
}

async function fetchLocalOverrides() {
  const [rows] = await pool.query('SELECT * FROM local_overrides ORDER BY updated_at DESC, id DESC');
  return rows;
}

async function publishSyncCommand(reason) {
  if (redisClient.isOpen) {
    await redisClient.publish('slims:command:sync', reason);
  }
}

async function publishConfigUpdate() {
  const updated = await loadCurrentSettings();
  if (redisClient.isOpen && updated) {
    await redisClient.publish('slims:config:updated', JSON.stringify(updated));
  }
  return updated;
}

async function getAdminConfig(req, res) {
  try {
    const [settings, branches, localOverrides, [snapMeta]] = await Promise.all([
      loadCurrentSettings(),
      fetchBranches(),
      fetchLocalOverrides(),
      pool.query('SELECT MAX(synced_at) AS last_synced_at FROM snapshots')
    ]);

    return res.json({
      settings,
      branches,
      localOverrides,
      systemStatus: {
        redisConnected: redisClient.isOpen,
        lastSyncedAt: snapMeta[0]?.last_synced_at || null,
        connectedTvClients: getConnectedClientCount()
      }
    });
  } catch (err) {
    console.error('[ConfigController] getAdminConfig error:', err);
    return res.status(500).json({ error: 'Gagal memuat konfigurasi admin' });
  }
}

async function updateAdminConfig(req, res) {
  try {
    const body = req.body || {};
    const current = await loadCurrentSettings();

    const activeMode = body.activeMode === 'cabang' ? 'cabang' : (body.activeMode === 'pusat' ? 'pusat' : current.activeMode);
    let activeBranchCode = body.activeBranchCode || current.activeBranchCode;
    if (activeMode === 'pusat' && !body.activeBranchCode) {
      activeBranchCode = 'pusat';
    }

    const slideDurationSec = Number(body.slideDurationSec) === 20 ? 20 : 30;
    const rawTicker = Number(body.tickerSpeed ?? current.tickerSpeed);
    const tickerSpeed = [1, 2, 3].includes(rawTicker) ? rawTicker : 1;

    const mergedVisibility = {
      ...(current.widgetVisibility || {}),
      ...(body.widgetVisibility || {})
    };

    await pool.query(
      `UPDATE settings SET
        active_mode = ?,
        active_branch_code = ?,
        header_title = ?,
        header_subtitle = ?,
        logo_url = ?,
        slide_duration_sec = ?,
        ticker_speed = ?,
        popup_enabled = ?,
        terminal_node = ?,
        contact_phone = ?,
        contact_email = ?,
        portal_url = ?,
        service_hours = ?,
        is_open_now = ?,
        qr_label = ?,
        qr_description = ?,
        widget_visibility = ?
       WHERE id = 1`,
      [
        activeMode,
        activeBranchCode,
        body.headerTitle ?? current.headerTitle,
        body.headerSubtitle ?? current.headerSubtitle,
        body.logoUrl !== undefined ? body.logoUrl : current.logoUrl,
        slideDurationSec,
        tickerSpeed,
        body.popupEnabled !== undefined ? (body.popupEnabled ? 1 : 0) : (current.popupEnabled ? 1 : 0),
        body.terminalNode ?? current.terminalNode,
        body.contactPhone ?? current.contactPhone,
        body.contactEmail ?? current.contactEmail,
        body.portalUrl ?? current.portalUrl,
        body.serviceHours ?? current.serviceHours,
        body.isOpenNow !== undefined ? (body.isOpenNow ? 1 : 0) : (current.isOpenNow ? 1 : 0),
        body.qrLabel ?? current.qrLabel,
        body.qrDescription ?? current.qrDescription,
        JSON.stringify(mergedVisibility)
      ]
    );

    const updated = await publishConfigUpdate();
    return res.json({ message: 'Konfigurasi berhasil disimpan & disinkronkan ke layar TV', settings: updated });
  } catch (err) {
    console.error('[ConfigController] updateAdminConfig error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan konfigurasi' });
  }
}

async function uploadLogo(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'File logo tidak ditemukan' });
    }
    const current = await loadCurrentSettings();
    const nextLogoUrl = `/uploads/${req.file.filename}`;

    // Clean up old custom logo file if present
    if (current?.logoUrl && current.logoUrl.startsWith('/uploads/')) {
      const oldName = path.basename(current.logoUrl);
      const oldPath = path.join(__dirname, '..', 'uploads', oldName);
      if (oldName !== req.file.filename && fs.existsSync(oldPath)) {
        fs.unlink(oldPath, () => {});
      }
    }

    await pool.query('UPDATE settings SET logo_url = ? WHERE id = 1', [nextLogoUrl]);
    const updated = await publishConfigUpdate();

    return res.json({
      message: 'Logo header berhasil diperbarui',
      logoUrl: nextLogoUrl,
      settings: updated
    });
  } catch (err) {
    console.error('[ConfigController] uploadLogo error:', err);
    return res.status(500).json({ error: 'Gagal mengunggah logo' });
  }
}

async function testSingleBranch(branch) {
  if (!branch.db_host || !branch.db_name || branch.db_type === 'local_only') {
    await pool.query(
      "UPDATE branches SET last_ping_ms = NULL, last_status = 'demo', last_checked_at = NOW() WHERE id = ?",
      [branch.id]
    );
    return { branchCode: branch.branch_code, status: 'demo', pingMs: null };
  }

  const start = Date.now();
  let conn;
  try {
    conn = await mysql.createConnection({
      host: branch.db_host,
      port: Number(branch.db_port || 3306),
      user: branch.db_user || 'slims_readonly',
      password: branch.db_password || '',
      database: branch.db_name,
      connectTimeout: 3500
    });
    await conn.query('SELECT 1');
    const pingMs = Date.now() - start;
    await pool.query(
      "UPDATE branches SET last_ping_ms = ?, last_status = 'online', last_checked_at = NOW() WHERE id = ?",
      [pingMs, branch.id]
    );
    return { branchCode: branch.branch_code, status: 'online', pingMs };
  } catch (err) {
    await pool.query(
      "UPDATE branches SET last_ping_ms = NULL, last_status = 'offline', last_checked_at = NOW() WHERE id = ?",
      [branch.id]
    );
    return { branchCode: branch.branch_code, status: 'offline', pingMs: null, error: err.message };
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}

async function upsertBranch(req, res) {
  try {
    const {
      id,
      branch_code,
      name,
      location_label = '',
      is_central = 0,
      db_type = 'mysql',
      db_host = null,
      db_port = 3306,
      db_name = null,
      db_user = null,
      db_password,
      clear_password = false,
      is_active = 1
    } = req.body || {};

    if (!branch_code || !name) {
      return res.status(400).json({ error: 'Kode cabang dan nama cabang wajib diisi' });
    }

    if (id) {
      if (clear_password) {
        await pool.query(
          `UPDATE branches SET branch_code=?, name=?, location_label=?, is_central=?, db_type=?,
           db_host=?, db_port=?, db_name=?, db_user=?, db_password=NULL, is_active=? WHERE id=?`,
          [branch_code, name, location_label, is_central ? 1 : 0, db_type, db_host || null, Number(db_port || 3306), db_name || null, db_user || null, is_active ? 1 : 0, id]
        );
      } else if (db_password !== undefined && db_password !== '') {
        await pool.query(
          `UPDATE branches SET branch_code=?, name=?, location_label=?, is_central=?, db_type=?,
           db_host=?, db_port=?, db_name=?, db_user=?, db_password=?, is_active=? WHERE id=?`,
          [branch_code, name, location_label, is_central ? 1 : 0, db_type, db_host || null, Number(db_port || 3306), db_name || null, db_user || null, db_password, is_active ? 1 : 0, id]
        );
      } else {
        await pool.query(
          `UPDATE branches SET branch_code=?, name=?, location_label=?, is_central=?, db_type=?,
           db_host=?, db_port=?, db_name=?, db_user=?, is_active=? WHERE id=?`,
          [branch_code, name, location_label, is_central ? 1 : 0, db_type, db_host || null, Number(db_port || 3306), db_name || null, db_user || null, is_active ? 1 : 0, id]
        );
      }
    } else {
      await pool.query(
        `INSERT INTO branches (branch_code, name, location_label, is_central, db_type, db_host, db_port, db_name, db_user, db_password, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name), location_label=VALUES(location_label), db_type=VALUES(db_type),
         db_host=VALUES(db_host), db_port=VALUES(db_port), db_name=VALUES(db_name), db_user=VALUES(db_user), is_active=VALUES(is_active)`,
        [branch_code, name, location_label, is_central ? 1 : 0, db_type, db_host || null, Number(db_port || 3306), db_name || null, db_user || null, clear_password ? null : (db_password || null), is_active ? 1 : 0]
      );
    }

    const [[savedBranch]] = await pool.query('SELECT * FROM branches WHERE branch_code = ? LIMIT 1', [branch_code]);
    if (savedBranch) {
      await testSingleBranch(savedBranch);
    }

    await publishSyncCommand('branch_updated');
    return res.json({ message: 'Konfigurasi koneksi SLiMS disimpan', branches: await fetchBranches() });
  } catch (err) {
    console.error('[ConfigController] upsertBranch error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan konfigurasi koneksi SLiMS' });
  }
}

async function testAllBranchConnections(req, res) {
  try {
    const [branches] = await pool.query('SELECT * FROM branches WHERE is_active = 1');
    const results = [];

    for (const branch of branches) {
      results.push(await testSingleBranch(branch));
    }

    return res.json({ results });
  } catch (err) {
    console.error('[ConfigController] testAllBranchConnections error:', err);
    return res.status(500).json({ error: 'Gagal menguji koneksi database' });
  }
}

async function createLocalOverride(req, res) {
  try {
    const { branch_code = 'pusat', category = 'pengumuman', title, metric_value = '', subtitle = '', is_active = 1 } = req.body || {};
    if (!title) {
      return res.status(400).json({ error: 'Judul data lokal wajib diisi' });
    }

    await pool.query(
      `INSERT INTO local_overrides (branch_code, category, title, metric_value, subtitle, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [branch_code, category, title, String(metric_value), subtitle, is_active ? 1 : 0]
    );

    await publishSyncCommand('local_override_created');
    return res.status(201).json({ message: 'Data lokal berhasil ditambahkan', localOverrides: await fetchLocalOverrides() });
  } catch (err) {
    console.error('[ConfigController] createLocalOverride error:', err);
    return res.status(500).json({ error: 'Gagal menambahkan data lokal' });
  }
}

async function updateLocalOverride(req, res) {
  try {
    const { id } = req.params;
    const { branch_code, category, title, metric_value, subtitle, is_active } = req.body || {};

    await pool.query(
      `UPDATE local_overrides SET
        branch_code = COALESCE(?, branch_code),
        category = COALESCE(?, category),
        title = COALESCE(?, title),
        metric_value = COALESCE(?, metric_value),
        subtitle = COALESCE(?, subtitle),
        is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [branch_code ?? null, category ?? null, title ?? null, metric_value ?? null, subtitle ?? null, is_active !== undefined ? (is_active ? 1 : 0) : null, id]
    );

    await publishSyncCommand('local_override_updated');
    return res.json({ message: 'Data lokal berhasil diperbarui', localOverrides: await fetchLocalOverrides() });
  } catch (err) {
    console.error('[ConfigController] updateLocalOverride error:', err);
    return res.status(500).json({ error: 'Gagal memperbarui data lokal' });
  }
}

async function deleteLocalOverride(req, res) {
  try {
    await pool.query('DELETE FROM local_overrides WHERE id = ?', [req.params.id]);
    await publishSyncCommand('local_override_deleted');
    return res.json({ message: 'Data lokal dihapus', localOverrides: await fetchLocalOverrides() });
  } catch (err) {
    console.error('[ConfigController] deleteLocalOverride error:', err);
    return res.status(500).json({ error: 'Gagal menghapus data lokal' });
  }
}

async function triggerManualSync(req, res) {
  try {
    if (!redisClient.isOpen) {
      return res.status(503).json({ error: 'Redis belum terhubung' });
    }
    await redisClient.publish('slims:command:sync', 'manual_admin_trigger');
    return res.json({ message: 'Sinkronisasi manual dipicu ke Sync Worker' });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal memicu sinkronisasi manual' });
  }
}

module.exports = {
  getAdminConfig,
  updateAdminConfig,
  uploadLogo,
  upsertBranch,
  testAllBranchConnections,
  createLocalOverride,
  updateLocalOverride,
  deleteLocalOverride,
  triggerManualSync
};
