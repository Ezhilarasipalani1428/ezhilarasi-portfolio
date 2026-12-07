import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { SITE_CONTENT, SEED_PROJECTS, adminSeed } from './seed.js';

export function hasMysqlConfig() {
  return Boolean(process.env.MYSQL_URL || process.env.DB_HOST);
}

function optionsFromEnv() {
  if (process.env.MYSQL_URL) {
    const url = new URL(process.env.MYSQL_URL);
    return {
      host: url.hostname,
      port: Number(url.port || 3306),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: url.pathname.replace(/^\//, ''),
    };
  }
  return {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  };
}

export function createPool() {
  const base = optionsFromEnv();
  const ssl = process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2' } : undefined;
  const pool = mysql.createPool({
    ...base,
    ssl,
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_POOL || 8),
    enableKeepAlive: true,
    charset: 'utf8mb4_unicode_ci',
  });
  return pool;
}

const DDL = [
  `CREATE TABLE IF NOT EXISTS site_content (
     content_key VARCHAR(64) NOT NULL PRIMARY KEY,
     content_value JSON NOT NULL,
     updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS projects (
     id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
     slug VARCHAR(160) NOT NULL UNIQUE,
     title VARCHAR(200) NOT NULL,
     kicker VARCHAR(160) NOT NULL DEFAULT '',
     summary VARCHAR(600) NOT NULL,
     description TEXT NOT NULL,
     tech JSON NOT NULL,
     features JSON NOT NULL,
     repo_url VARCHAR(500) NULL,
     demo_url VARCHAR(500) NULL,
     sort_order INT NOT NULL DEFAULT 0,
     featured TINYINT(1) NOT NULL DEFAULT 0,
     created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS messages (
     id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
     name VARCHAR(120) NOT NULL,
     email VARCHAR(190) NOT NULL,
     message TEXT NOT NULL,
     status ENUM('new','read') NOT NULL DEFAULT 'new',
     ip_hash VARCHAR(64) NULL,
     created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
     INDEX idx_messages_created (created_at)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS admins (
     id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
     email VARCHAR(190) NOT NULL UNIQUE,
     password_hash VARCHAR(120) NOT NULL,
     name VARCHAR(120) NOT NULL DEFAULT 'Admin',
     created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

export async function ensureSchema(pool) {
  for (const statement of DDL) {
    // eslint-disable-next-line no-await-in-loop
    await pool.query(statement);
  }
}

export async function seedMysql(pool) {
  for (const [key, value] of Object.entries(SITE_CONTENT)) {
    // eslint-disable-next-line no-await-in-loop
    await pool.query(
      'INSERT INTO site_content (content_key, content_value) VALUES (?, CAST(? AS JSON)) ' +
        'ON DUPLICATE KEY UPDATE content_value = VALUES(content_value)',
      [key, JSON.stringify(value)]
    );
  }

  const [[{ projectCount }]] = await pool.query('SELECT COUNT(*) AS projectCount FROM projects');
  if (!projectCount) {
    for (const project of SEED_PROJECTS) {
      // eslint-disable-next-line no-await-in-loop
      await pool.query(
        `INSERT INTO projects
           (slug, title, kicker, summary, description, tech, features, repo_url, demo_url, sort_order, featured)
         VALUES (?, ?, ?, ?, ?, CAST(? AS JSON), CAST(? AS JSON), ?, ?, ?, ?)`,
        [
          project.slug,
          project.title,
          project.kicker,
          project.summary,
          project.description,
          JSON.stringify(project.tech),
          JSON.stringify(project.features),
          project.repoUrl,
          project.demoUrl,
          project.sortOrder,
          project.featured ? 1 : 0,
        ]
      );
    }
  }

  const seed = adminSeed();
  const [existing] = await pool.query('SELECT id FROM admins WHERE email = ? LIMIT 1', [seed.email]);
  if (!existing.length) {
    const hash = await bcrypt.hash(seed.password, 10);
    await pool.query('INSERT INTO admins (email, password_hash, name) VALUES (?, ?, ?)', [
      seed.email,
      hash,
      seed.name,
    ]);
  }
}

export async function connectMysql() {
  const pool = createPool();
  // fail fast if the MySQL connection is unavailable
  const connection = await pool.getConnection();
  connection.release();
  await ensureSchema(pool);
  await seedMysql(pool);
  return pool;
}
