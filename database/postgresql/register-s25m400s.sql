-- Target: verified PostgreSQL pf_live_service database and schema (not a MySQL database).
BEGIN;
INSERT INTO device_model_enums
(device_model_key, domain, type, sub_type, name, class, develop_code, created_at, updated_at)
VALUES ('3-88106-0', '3', '88106', '0', 'SuperDock S25M400S', 'airport', 's25m400s', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (device_model_key) DO NOTHING;
COMMIT;
SELECT device_model_key, name, class, develop_code FROM device_model_enums WHERE device_model_key='3-88106-0';
