-- Careers: job listings and job applications (MySQL / MariaDB).
-- phpMyAdmin -> your database -> SQL tab -> paste this file -> Go.
-- Only creates two new tables. Safe to run more than once.
CREATE TABLE IF NOT EXISTS `jobs` (
  `id`              CHAR(36)     NOT NULL,
  `slug`            VARCHAR(120) NOT NULL,
  `title`           VARCHAR(150) NOT NULL,
  `department`      VARCHAR(100) NOT NULL DEFAULT '',
  `location`        VARCHAR(120) NOT NULL DEFAULT '',
  `job_type`        VARCHAR(30)  NOT NULL DEFAULT 'Full-time',
  `work_mode`       VARCHAR(20)  NOT NULL DEFAULT 'On-site',
  `experience`      VARCHAR(80)  NOT NULL DEFAULT '',
  `salary`          VARCHAR(80)  NOT NULL DEFAULT '',
  `summary`         VARCHAR(300) NOT NULL DEFAULT '',
  `description`     TEXT         NOT NULL,
  `requirements`    TEXT         NOT NULL,
  `status`          VARCHAR(10)  NOT NULL DEFAULT 'draft',
  `created_at`      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_jobs_slug` (`slug`),
  KEY `idx_jobs_status` (`status`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `job_applications` (
  `id`           CHAR(36)      NOT NULL,
  `created_at`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `job_id`       CHAR(36)      NULL,
  `job_title`    VARCHAR(150)  NOT NULL DEFAULT '',
  `name`         VARCHAR(150)  NOT NULL,
  `email`        VARCHAR(190)  NOT NULL,
  `phone`        VARCHAR(40)   NOT NULL DEFAULT '',
  `location`     VARCHAR(120)  NOT NULL DEFAULT '',
  `profile_url`  VARCHAR(300)  NOT NULL DEFAULT '',
  `cover_letter` VARCHAR(3000) NOT NULL DEFAULT '',
  `resume_name`  VARCHAR(200)  NOT NULL,
  `resume_mime`  VARCHAR(100)  NOT NULL,
  `resume_size`  INT UNSIGNED  NOT NULL,
  `resume_data`  MEDIUMBLOB    NOT NULL,
  `status`       VARCHAR(12)   NOT NULL DEFAULT 'new',
  `ip`           VARCHAR(64)   NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  KEY `idx_applications_created` (`created_at`),
  KEY `idx_applications_job` (`job_id`),
  KEY `idx_applications_ip` (`ip`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
