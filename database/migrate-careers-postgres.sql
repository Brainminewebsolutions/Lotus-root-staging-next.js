-- Careers: job listings and job applications (PostgreSQL / Supabase).
-- Only creates two new tables. Safe to run more than once.
CREATE TABLE IF NOT EXISTS jobs (
  id           VARCHAR(36)  NOT NULL PRIMARY KEY,
  slug         VARCHAR(120) NOT NULL UNIQUE,
  title        VARCHAR(150) NOT NULL,
  department   VARCHAR(100) NOT NULL DEFAULT '',
  location     VARCHAR(120) NOT NULL DEFAULT '',
  job_type     VARCHAR(30)  NOT NULL DEFAULT 'Full-time',
  work_mode    VARCHAR(20)  NOT NULL DEFAULT 'On-site',
  experience   VARCHAR(80)  NOT NULL DEFAULT '',
  salary       VARCHAR(80)  NOT NULL DEFAULT '',
  summary      VARCHAR(300) NOT NULL DEFAULT '',
  description  TEXT         NOT NULL,
  requirements TEXT         NOT NULL,
  status       VARCHAR(10)  NOT NULL DEFAULT 'draft',
  created_at   TIMESTAMP    NOT NULL DEFAULT (now() AT TIME ZONE 'utc'),
  updated_at   TIMESTAMP    NOT NULL DEFAULT (now() AT TIME ZONE 'utc')
);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs (status, created_at);

CREATE TABLE IF NOT EXISTS job_applications (
  id           VARCHAR(36)   NOT NULL PRIMARY KEY,
  created_at   TIMESTAMP     NOT NULL DEFAULT (now() AT TIME ZONE 'utc'),
  job_id       VARCHAR(36)   NULL,
  job_title    VARCHAR(150)  NOT NULL DEFAULT '',
  name         VARCHAR(150)  NOT NULL,
  email        VARCHAR(190)  NOT NULL,
  phone        VARCHAR(40)   NOT NULL DEFAULT '',
  location     VARCHAR(120)  NOT NULL DEFAULT '',
  profile_url  VARCHAR(300)  NOT NULL DEFAULT '',
  cover_letter VARCHAR(3000) NOT NULL DEFAULT '',
  resume_name  VARCHAR(200)  NOT NULL,
  resume_mime  VARCHAR(100)  NOT NULL,
  resume_size  INTEGER       NOT NULL,
  resume_data  BYTEA         NOT NULL,
  status       VARCHAR(12)   NOT NULL DEFAULT 'new',
  ip           VARCHAR(64)   NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_applications_created ON job_applications (created_at);
CREATE INDEX IF NOT EXISTS idx_applications_job ON job_applications (job_id);
CREATE INDEX IF NOT EXISTS idx_applications_ip ON job_applications (ip, created_at);

-- Block Supabase's public REST API (see database/postgres.sql).
ALTER TABLE jobs             ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;
