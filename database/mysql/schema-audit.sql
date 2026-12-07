-- Read-only. Select the target Skeleton schema first with your SQL client (USE ...).
-- Lists entity/storage gaps in the original Demo DDL; does not alter any table.
SELECT DATABASE() AS selected_schema;
SELECT expected.table_name, expected.column_name,
       CASE WHEN actual.COLUMN_NAME IS NULL THEN 'MISSING' ELSE 'PRESENT' END AS column_state
FROM (
  SELECT 't_user' AS table_name, 'password_version' AS column_name
  UNION ALL SELECT 't_flight_area', 'id'
  UNION ALL SELECT 't_flight_area', 'content_json'
) AS expected
LEFT JOIN information_schema.COLUMNS AS actual
  ON actual.TABLE_SCHEMA = DATABASE()
 AND actual.TABLE_NAME = expected.table_name
 AND actual.COLUMN_NAME = expected.column_name
ORDER BY expected.table_name, expected.column_name;
-- Inspect the full current layout before planning any migration.
SELECT TABLE_NAME,COLUMN_NAME,COLUMN_TYPE,IS_NULLABLE,COLUMN_DEFAULT
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('t_user','t_flight_area')
ORDER BY TABLE_NAME,ORDINAL_POSITION;
