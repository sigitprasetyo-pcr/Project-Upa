const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { JWT_SECRET } = require('../middlewares/auth.middleware');

async function login(req, res) {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: 'Username dan password wajib diisi' });
    }

    const [rows] = await pool.query(
      'SELECT id, username, password_hash, display_name FROM admins WHERE username = ? LIMIT 1',
      [String(username).trim()]
    );

    const admin = rows[0];
    if (!admin) {
      return res.status(401).json({ error: 'Username atau password salah' });
    }

    const matched = await bcrypt.compare(String(password), admin.password_hash);
    if (!matched) {
      return res.status(401).json({ error: 'Username atau password salah' });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username, displayName: admin.display_name },
      JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.json({
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        displayName: admin.display_name
      }
    });
  } catch (err) {
    console.error('[AuthController] login error:', err);
    return res.status(500).json({ error: 'Gagal memproses login admin' });
  }
}

async function getProfile(req, res) {
  return res.json({ admin: req.admin });
}

async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Password lama dan password baru wajib diisi' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ error: 'Password baru minimal 6 karakter' });
    }

    const [rows] = await pool.query(
      'SELECT id, password_hash FROM admins WHERE id = ? LIMIT 1',
      [req.admin.id]
    );
    const admin = rows[0];
    if (!admin) {
      return res.status(404).json({ error: 'Akun admin tidak ditemukan' });
    }

    const valid = await bcrypt.compare(String(currentPassword), admin.password_hash);
    if (!valid) {
      return res.status(400).json({ error: 'Password saat ini tidak sesuai' });
    }

    const nextHash = await bcrypt.hash(String(newPassword), 10);
    await pool.query('UPDATE admins SET password_hash = ? WHERE id = ?', [nextHash, admin.id]);

    return res.json({ message: 'Password admin berhasil diperbarui' });
  } catch (err) {
    console.error('[AuthController] changePassword error:', err);
    return res.status(500).json({ error: 'Gagal memperbarui password admin' });
  }
}

module.exports = {
  login,
  getProfile,
  changePassword
};
