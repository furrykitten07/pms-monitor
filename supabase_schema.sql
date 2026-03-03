-- =========================================================
-- BARUNA MARITIME PMS & POB - DATABASE SCHEMA
-- =========================================================

-- 1. DROP TABLES (Hapus jika sudah ada)
DROP TABLE IF EXISTS note_comments CASCADE;
DROP TABLE IF EXISTS notes CASCADE;
DROP TABLE IF EXISTS permits CASCADE;
DROP TABLE IF EXISTS request_orders CASCADE;
DROP TABLE IF EXISTS monitoring_records CASCADE;
DROP TABLE IF EXISTS maintenance_tasks CASCADE;
DROP TABLE IF EXISTS crew_data CASCADE;
DROP TABLE IF EXISTS accounts CASCADE;
DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS vessels CASCADE;
DROP TABLE IF EXISTS links CASCADE;
DROP TABLE IF EXISTS team_pms CASCADE;

-- 2. CREATE TABLES WITH AUTOMATIC UUID
CREATE TABLE IF NOT EXISTS vessels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  imo_no TEXT,
  flag TEXT,
  status TEXT DEFAULT 'Active',
  location TEXT,
  last_inspection TEXT
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id BIGSERIAL PRIMARY KEY,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  "user" TEXT,
  action TEXT,
  module TEXT,
  details TEXT
);

CREATE TABLE IF NOT EXISTS accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL, -- 'PIC' or 'Superintendent'
  assigned_ships TEXT[] DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS crew_data (
  id BIGSERIAL PRIMARY KEY,
  ship_id TEXT UNIQUE NOT NULL,
  captain JSONB DEFAULT '{}',
  chief_officer JSONB DEFAULT '{}',
  chief_engineer JSONB DEFAULT '{}',
  pic TEXT,
  superintendent TEXT
);

CREATE TABLE IF NOT EXISTS maintenance_tasks (
  id BIGSERIAL PRIMARY KEY,
  ship_id TEXT NOT NULL,
  task_name TEXT NOT NULL,
  type TEXT, -- 'Preventive' or 'Corrective'
  due_date TEXT,
  status TEXT DEFAULT 'Pending',
  priority TEXT DEFAULT 'Medium',
  pic TEXT
);

CREATE TABLE IF NOT EXISTS monitoring_records (
  id BIGSERIAL PRIMARY KEY,
  ship_id TEXT NOT NULL,
  date TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  prev_ongoing INTEGER DEFAULT 0,
  prev_done INTEGER DEFAULT 0,
  corr_ongoing INTEGER DEFAULT 0,
  corr_done INTEGER DEFAULT 0,
  request_order_ids TEXT[] DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS request_orders (
  id BIGSERIAL PRIMARY KEY,
  ship_id TEXT NOT NULL,
  order_no TEXT NOT NULL,
  order_date TEXT,
  maintenance_date TEXT,
  status TEXT DEFAULT 'On Progress',
  pdf_file_name TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS permits (
  id BIGSERIAL PRIMARY KEY,
  ship_id TEXT NOT NULL,
  permit_no TEXT NOT NULL,
  purpose TEXT,
  date TEXT,
  pic_approval TEXT,
  current_location TEXT,
  status TEXT DEFAULT 'Pending',
  visitors JSONB DEFAULT '[]',
  pob_office_file TEXT
);

CREATE TABLE IF NOT EXISTS links (
  id BIGSERIAL PRIMARY KEY,
  url TEXT NOT NULL,
  category TEXT NOT NULL, -- 'Urgent' or 'Normal'
  notes TEXT,
  tags TEXT[] DEFAULT '{}',
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS team_pms (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  nik TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notes (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  priority TEXT DEFAULT 'Medium',
  tags TEXT[] DEFAULT '{}',
  deadline TEXT,
  created_by TEXT NOT NULL,
  created_by_name TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS note_comments (
  id BIGSERIAL PRIMARY KEY,
  note_id BIGINT REFERENCES notes(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  content TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  reply_to_id BIGINT
);

-- 3. DISABLE RLS (Agar aplikasi bisa simpan data tanpa Supabase Auth)
ALTER TABLE vessels DISABLE ROW LEVEL SECURITY;
ALTER TABLE accounts DISABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs DISABLE ROW LEVEL SECURITY;
ALTER TABLE crew_data DISABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_tasks DISABLE ROW LEVEL SECURITY;
ALTER TABLE monitoring_records DISABLE ROW LEVEL SECURITY;
ALTER TABLE request_orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE permits DISABLE ROW LEVEL SECURITY;
ALTER TABLE links DISABLE ROW LEVEL SECURITY;
ALTER TABLE team_pms DISABLE ROW LEVEL SECURITY;
ALTER TABLE notes DISABLE ROW LEVEL SECURITY;
ALTER TABLE note_comments DISABLE ROW LEVEL SECURITY;

-- 4. STORAGE POLICIES (Untuk bucket 'pdfs')
-- Pastikan bucket 'pdfs' sudah dibuat di Dashboard Storage
DO $$
BEGIN
    -- Policy for Select
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access') THEN
        CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING ( bucket_id = 'pdfs' );
    END IF;

    -- Policy for Insert
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can upload') THEN
        CREATE POLICY "Anyone can upload" ON storage.objects FOR INSERT WITH CHECK ( bucket_id = 'pdfs' );
    END IF;

    -- Policy for Update
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can update') THEN
        CREATE POLICY "Anyone can update" ON storage.objects FOR UPDATE WITH CHECK ( bucket_id = 'pdfs' );
    END IF;

    -- Policy for Delete
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can delete') THEN
        CREATE POLICY "Anyone can delete" ON storage.objects FOR DELETE USING ( bucket_id = 'pdfs' );
    END IF;
END $$;
