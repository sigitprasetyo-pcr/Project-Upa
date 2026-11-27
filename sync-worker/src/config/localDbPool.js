const mysql = require('mysql2/promise');

const localDbPool = mysql.createPool({
  host: process.env.MYSQL_LOCAL_HOST || 'mysql-local',
  port: Number(process.env.MYSQL_LOCAL_PORT || 3306),
  user: process.env.MYSQL_LOCAL_USER || 'slims_tv',
  password: process.env.MYSQL_LOCAL_PASSWORD || 'slims_tv_secret_2026',
  database: process.env.MYSQL_LOCAL_DATABASE || 'slims_tv_dashboard',
  waitForConnections: true,
  connectionLimit: 6,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: '+07:00'
});

module.exports = localDbPool;
