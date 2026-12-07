-- Keep disabled until before-snapshot proves these rows were newly inserted.
SET @superdock_rollback_confirmed = 0;
START TRANSACTION;
DELETE FROM es310_management_service.device_model_enums WHERE @superdock_rollback_confirmed = 1 AND device_model_key='3-88106-0' AND name='SuperDock S25M400S' AND develop_code='s25m400s';
DELETE FROM pf_device_service.device_model_enums WHERE @superdock_rollback_confirmed = 1 AND device_model_key='3-88106-0' AND name='SuperDock S25M400S' AND develop_code='s25m400s';
DELETE FROM ThingAccessService.device_models WHERE @superdock_rollback_confirmed = 1 AND type='3-88106-0' AND model='S25M400S' AND category='rc';
COMMIT;
