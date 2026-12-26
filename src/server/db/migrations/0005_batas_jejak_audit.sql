-- AUD-08: jejak audit disimpan dua tahun. Situs tidak punya hak menghapus, jadi hanya bisa memanggil
-- fungsi ini, dan pemicu audit_log_protect_rows tetap menolak menghapus catatan yang lebih baru.
CREATE FUNCTION purge_audit_log() RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = ''
AS $$
  DELETE FROM public.audit_log WHERE at < now() - interval '2 years'
$$;
REVOKE ALL ON FUNCTION purge_audit_log() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION purge_audit_log() TO himatif_app;
