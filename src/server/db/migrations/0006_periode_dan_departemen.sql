-- PGT-02: periode kepengurusan dan departemen. Dipakai program kerja, anggota, dan rapat.

CREATE TABLE periods (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 60),
  starts_on date NOT NULL,
  ends_on date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT periods_dates_check CHECK (ends_on > starts_on),
  -- Satu hari hanya milik satu periode, jadi periode yang sedang berjalan selalu pasti.
  CONSTRAINT periods_no_overlap EXCLUDE USING gist (daterange(starts_on, ends_on, '[]') WITH &&)
);
CREATE UNIQUE INDEX periods_name_key ON periods (lower(name));

CREATE TABLE departments (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  short_name text NOT NULL CHECK (char_length(btrim(short_name)) BETWEEN 1 AND 20),
  -- Departemen yang sudah dibubarkan tidak dihapus, karena data lamanya masih memakainya.
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX departments_name_key ON departments (lower(name));
CREATE UNIQUE INDEX departments_short_name_key ON departments (lower(short_name));

GRANT SELECT, INSERT, UPDATE, DELETE ON periods, departments TO himatif_app;
