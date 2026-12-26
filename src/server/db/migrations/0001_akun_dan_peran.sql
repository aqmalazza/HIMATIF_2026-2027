-- Akun, sesi, dan peran (MSK, PRN).
-- Dijalankan oleh pemilik tabel. Situs masuk sebagai himatif_app, yang haknya ditulis di bawah.

CREATE TABLE roles (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 60),
  description text NOT NULL DEFAULT '',
  is_admin boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX roles_name_key ON roles (lower(name));
CREATE UNIQUE INDEX roles_one_admin_key ON roles (is_admin) WHERE is_admin;

-- Nomor peran Admin tetap, karena dipakai aturan "satu akun Admin aktif" di tabel users.
INSERT INTO roles (id, name, description, is_admin)
VALUES (
  '00000000-0000-7000-8000-000000000001',
  'Admin',
  'Semua fitur tanpa terkecuali. Dipegang Ketua Himpunan.',
  true
);

-- PRN-01: peran Admin tidak bisa diubah atau dihapus, juga lewat perintah langsung ke database.
CREATE FUNCTION protect_admin_role() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Peran Admin tidak bisa diubah atau dihapus';
END
$$;
CREATE TRIGGER roles_protect_admin BEFORE UPDATE OR DELETE ON roles
  FOR EACH ROW WHEN (OLD.is_admin) EXECUTE FUNCTION protect_admin_role();

-- Hak setiap peran. Admin tidak punya baris di sini, karena haknya selalu semua.
CREATE TABLE role_permissions (
  role_id uuid NOT NULL REFERENCES roles (id) ON DELETE CASCADE,
  feature text NOT NULL,
  permission text NOT NULL,
  PRIMARY KEY (role_id, feature, permission)
);

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  email text NOT NULL UNIQUE CHECK (email = lower(email)),
  email_verified boolean NOT NULL DEFAULT false,
  image text,
  two_factor_enabled boolean NOT NULL DEFAULT false,
  role_id uuid NOT NULL REFERENCES roles (id) ON DELETE RESTRICT,
  active boolean NOT NULL DEFAULT true,
  must_change_password boolean NOT NULL DEFAULT false,
  ends_on date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX users_role_id_idx ON users (role_id);
-- PRN-02: hanya satu akun Admin yang aktif.
CREATE UNIQUE INDEX users_one_admin_key ON users (role_id)
  WHERE active AND role_id = '00000000-0000-7000-8000-000000000001';

-- Cara masuk setiap akun. Kolom token diminta pustaka login, dan selalu kosong selama akun hanya
-- memakai kata sandi.
CREATE TABLE accounts (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  account_id text NOT NULL,
  provider_id text NOT NULL,
  password text,
  access_token text,
  refresh_token text,
  id_token text,
  access_token_expires_at timestamptz,
  refresh_token_expires_at timestamptz,
  scope text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider_id, account_id)
);
CREATE INDEX accounts_user_id_idx ON accounts (user_id);

-- expires_at adalah batas paling lama. Batas tanpa kegiatan dihitung dari last_seen_at (MSK-08).
CREATE TABLE sessions (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  ip_address text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_user_id_idx ON sessions (user_id);
CREATE INDEX sessions_expires_at_idx ON sessions (expires_at);

-- Keterangan sementara, misalnya antara kata sandi benar dan kode dua langkah dimasukkan.
CREATE TABLE verifications (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  identifier text NOT NULL,
  value text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX verifications_identifier_idx ON verifications (identifier);

-- secret dan backup_codes disimpan terkunci. last_code menahan kode yang sama dipakai dua kali.
CREATE TABLE two_factors (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  user_id uuid NOT NULL UNIQUE REFERENCES users (id) ON DELETE CASCADE,
  secret text NOT NULL,
  backup_codes text NOT NULL,
  verified boolean NOT NULL DEFAULT true,
  failed_verification_count integer NOT NULL DEFAULT 0,
  locked_until timestamptz,
  last_code text
);

-- Hitungan salah masuk (MSK-06). key adalah sidik email dan jaringan, bukan tulisan aslinya.
CREATE TABLE login_attempts (
  key text PRIMARY KEY,
  failures integer NOT NULL,
  last_at timestamptz NOT NULL DEFAULT now(),
  blocked_until timestamptz
);
CREATE INDEX login_attempts_last_at_idx ON login_attempts (last_at);

-- AMN-12: situs tidak bisa mengubah tabel, dan akun hanya bisa dinonaktifkan, tidak dihapus.
GRANT SELECT ON roles, role_permissions TO himatif_app;
GRANT SELECT, INSERT, UPDATE ON users TO himatif_app;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON accounts, sessions, verifications, two_factors, login_attempts TO himatif_app;
