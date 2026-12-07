-- ---------------------------------------------------------------------------
-- Ezhilarasi P — portfolio database schema (MySQL 8+ / MariaDB 10.5+ / TiDB)
--
-- The server creates these tables automatically on first boot (see
-- server/src/db.js). Run this file manually if you prefer to provision the
-- database yourself, e.g. on a managed MySQL host.
--
--   mysql -h HOST -u USER -p DATABASE < db/schema.sql
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS site_content (
  content_key   VARCHAR(64)  NOT NULL PRIMARY KEY,
  content_value JSON         NOT NULL,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS projects (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug        VARCHAR(160) NOT NULL UNIQUE,
  title       VARCHAR(200) NOT NULL,
  kicker      VARCHAR(160) NOT NULL DEFAULT '',
  summary     VARCHAR(600) NOT NULL,
  description TEXT         NOT NULL,
  tech        JSON         NOT NULL,
  features    JSON         NOT NULL,
  repo_url    VARCHAR(500) NULL,
  demo_url    VARCHAR(500) NULL,
  sort_order  INT          NOT NULL DEFAULT 0,
  featured    TINYINT(1)   NOT NULL DEFAULT 0,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS messages (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(120) NOT NULL,
  email      VARCHAR(190) NOT NULL,
  message    TEXT         NOT NULL,
  status     ENUM('new','read') NOT NULL DEFAULT 'new',
  ip_hash    VARCHAR(64)  NULL,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_messages_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admins (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(120) NOT NULL,
  name          VARCHAR(120) NOT NULL DEFAULT 'Admin',
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- The site content and the first admin account are inserted by the server on
-- first boot so that password hashing happens in Node (bcrypt), never in SQL.
