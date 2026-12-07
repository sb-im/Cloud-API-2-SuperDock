SELECT type,model,category FROM ThingAccessService.device_models WHERE type IN ('3-88104-0','3-88105-0','3-88106-0');
SELECT device_model_key,name,class,develop_code FROM pf_device_service.device_model_enums WHERE device_model_key IN ('3-88104-0','3-88105-0','3-88106-0');
SELECT device_model_key,name,class,develop_code FROM es310_management_service.device_model_enums WHERE device_model_key IN ('3-88104-0','3-88105-0','3-88106-0');
