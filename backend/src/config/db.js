const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const pool = mysql.createPool({
  host: process.env.MYSQL_LOCAL_HOST || 'mysql-local',
  port: Number(process.env.MYSQL_LOCAL_PORT || 3306),
  user: process.env.MYSQL_LOCAL_USER || 'slims_tv',
  password: process.env.MYSQL_LOCAL_PASSWORD || 'slims_tv_secret_2026',
  database: process.env.MYSQL_LOCAL_DATABASE || 'slims_tv_dashboard',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: '+07:00'
});

async function ensureDefaultAdmin() {
  const [rows] = await pool.query('SELECT COUNT(*) AS cnt FROM admins');
  if (Number(rows[0]?.cnt || 0) === 0) {
    const username = process.env.ADMIN_DEFAULT_USERNAME || 'admin';
    const plainPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'admin123';
    const passwordHash = await bcrypt.hash(plainPassword, 10);
    await pool.query(
      'INSERT INTO admins (username, password_hash, display_name) VALUES (?, ?, ?)',
      [username, passwordHash, 'Admin Utama']
    );
    console.log(`[Backend] Default admin created (${username})`);
  }
}

module.exports = {
  pool,
  ensureDefaultAdmin
};
