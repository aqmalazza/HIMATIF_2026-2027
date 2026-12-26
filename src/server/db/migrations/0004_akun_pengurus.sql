-- PRN-06: kata sandi sementara yang tidak pernah dipakai berhenti berlaku pada waktu ini.
ALTER TABLE users ADD COLUMN temporary_until timestamptz;
