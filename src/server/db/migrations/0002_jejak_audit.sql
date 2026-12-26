-- Jejak audit (AUD). Situs hanya bisa menambah dan membaca, tidak bisa mengubah atau menghapus.

CREATE TABLE audit_log (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  at timestamptz NOT NULL DEFAULT now(),
  -- Kosong jika pelakunya bukan akun, misalnya percobaan masuk yang gagal atau perintah di server.
  actor_id uuid REFERENCES users (id) ON DELETE RESTRICT,
  -- Nama dan peran saat itu, supaya catatan lama tidak ikut berubah.
  actor_name text NOT NULL,
  actor_role text NOT NULL,
  action text NOT NULL CHECK (action ~ '^[a-z][a-z-]*\.[a-z][a-z-]*$'),
  entity text NOT NULL,
  entity_id text,
  entity_name text NOT NULL,
  before jsonb,
  after jsonb,
  ip inet,
  device text
);
CREATE INDEX audit_log_at_idx ON audit_log (at DESC);
CREATE INDEX audit_log_entity_idx ON audit_log (entity, entity_id, at DESC);
CREATE INDEX audit_log_actor_id_idx ON audit_log (actor_id, at DESC);

-- AUD-04 dan AUD-08: pemilik tabel pun hanya bisa menghapus catatan yang lebih tua dari dua tahun.
CREATE FUNCTION protect_audit_log() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' AND OLD.at < now() - interval '2 years' THEN
    RETURN OLD;
  END IF;
  RAISE EXCEPTION 'Jejak audit tidak bisa diubah atau dihapus';
END
$$;
CREATE TRIGGER audit_log_protect_rows BEFORE UPDATE OR DELETE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION protect_audit_log();
CREATE TRIGGER audit_log_protect_table BEFORE TRUNCATE ON audit_log
  FOR EACH STATEMENT EXECUTE FUNCTION protect_audit_log();

GRANT SELECT, INSERT ON audit_log TO himatif_app;
