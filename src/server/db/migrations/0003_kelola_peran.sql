-- Kelola peran dari dashboard (PRN-03). Peran Admin tetap terlindung: pemicunya menolak perubahan, dan
-- indeks roles_one_admin_key menolak peran Admin kedua.
GRANT INSERT, UPDATE, DELETE ON roles TO himatif_app;
GRANT INSERT, DELETE ON role_permissions TO himatif_app;
