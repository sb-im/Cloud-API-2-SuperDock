-- Disabled by default. After snapshot review: SET superdock.rollback_confirmed = 'yes';
BEGIN;
DELETE FROM device_model_enums WHERE current_setting('superdock.rollback_confirmed', true) = 'yes' AND device_model_key='3-88104-0' AND name='SuperDock S25M4' AND develop_code='s25m4';
COMMIT;
