-- Target: verified MySQL platform catalogs; apply the paired PostgreSQL live-service script separately.
-- S25M400S is a real SuperDock gateway, not a DJI Dock model.
-- TAS calls legacy gateway/parent devices "rc"; business APIs call domain 3 "airport".
START TRANSACTION;
INSERT INTO ThingAccessService.device_models
(type, device_type, device_sub_type, category, model_version, model, created_at, updated_at, model_file)
SELECT '3-88106-0', '88106', '0', 'rc', '', 'S25M400S', NOW(), NOW(), ''
WHERE NOT EXISTS (SELECT 1 FROM ThingAccessService.device_models WHERE type='3-88106-0');
COMMIT;
SELECT type, device_type, device_sub_type, category, model
FROM ThingAccessService.device_models WHERE type='3-88106-0';

-- Business layer model catalogs; no device or organization membership is fabricated.
START TRANSACTION;
INSERT INTO pf_device_service.device_model_enums
(device_model_key, domain, type, sub_type, name, class, develop_code, created_at, updated_at)
SELECT '3-88106-0', '3', '88106', '0', 'SuperDock S25M400S', 'airport', 's25m400s', NOW(3), NOW(3)
WHERE NOT EXISTS (SELECT 1 FROM pf_device_service.device_model_enums WHERE device_model_key='3-88106-0');
INSERT INTO es310_management_service.device_model_enums
(device_model_key, domain, type, sub_type, name, class, develop_code, created_at, updated_at)
SELECT '3-88106-0', '3', '88106', '0', 'SuperDock S25M400S', 'airport', 's25m400s', NOW(3), NOW(3)
WHERE NOT EXISTS (SELECT 1 FROM es310_management_service.device_model_enums WHERE device_model_key='3-88106-0');
COMMIT;
