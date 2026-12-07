"""Execute database scripts in disposable Docker databases, never on an external DSN.

Requires locally available mysql:8.0.35 and postgres:15 images. No ports, host
mounts or external network; only synthetic schema/data. Containers are removed.
"""
from pathlib import Path
from datetime import datetime, timezone
import hashlib,json,subprocess,time,uuid,os

ROOT=Path(__file__).resolve().parents[2]
DB=ROOT/'database'
MODELS=[('s25m4','3-88104-0'),('s25m400','3-88105-0'),('s25m400s','3-88106-0')]
IMAGES={'mysql':'mysql:8.0.35','postgresql':'postgres:15'}
checks=[];containers={};images={}

def command(args,sql=None):
    p=subprocess.run(args,input=sql,text=True,capture_output=True,timeout=120)
    if p.returncode:
        raise RuntimeError('Local database command failed: '+p.stderr[-1500:])
    return p.stdout.strip()

def query(db,sql):
    args=['docker','exec','-i',containers[db]]
    if db=='mysql':args+=['mysql','--protocol=socket','-uroot','--batch','--skip-column-names']
    else:args+=['psql','-U','postgres','-d','pf_live_service','-X','-q','-A','-t','-v','ON_ERROR_STOP=1']
    return command(args,sql)

def execute(db,path):return query(db,path.read_text())
def passed(name):checks.append(name);print('PASS',name,flush=True)

def snapshot(db):
    if db=='mysql':
        sql="SELECT CONCAT_WS('|','tas',type,model,category) FROM ThingAccessService.device_models ORDER BY type;"
        for schema in ['pf_device_service','es310_management_service']:
            sql+=f"SELECT CONCAT_WS('|','{schema}',device_model_key,domain,type,sub_type,name,class,develop_code) FROM {schema}.device_model_enums ORDER BY device_model_key;"
    else:sql="SELECT CONCAT_WS('|',device_model_key,domain,type,sub_type,name,class,develop_code) FROM device_model_enums ORDER BY device_model_key;"
    return query(db,sql).splitlines()

# A failed rerun must not leave an older passing result as current evidence.
(DB/'validation/result.json').unlink(missing_ok=True)
endpoint = os.environ.get('DOCKER_HOST') or command(['docker','context','inspect','--format','{{.Endpoints.docker.Host}}'])
if not endpoint.startswith('unix://'):
    raise RuntimeError('Isolated validation requires a local Unix Docker endpoint')
try:
    for db,image in IMAGES.items():
        images[db]=json.loads(command(['docker','image','inspect',image]))[0]['Id']
        name='cloudapi2-db-review-'+db+'-'+uuid.uuid4().hex[:10]
        args=['docker','run','--pull','never','-d','--network','none','--memory','1g','--label','purpose=cloudapi2-database-review','--name',name]
        if db=='mysql':args+=['--tmpfs','/var/lib/mysql:rw,size=512m','-e','MYSQL_ALLOW_EMPTY_PASSWORD=yes',image]
        else:args+=['--tmpfs','/var/lib/postgresql/data:rw,size=256m','-e','POSTGRES_HOST_AUTH_METHOD=trust','-e','POSTGRES_DB=pf_live_service',image]
        command(args);containers[db]=name
        # Wait for the final server: official init stages use their own parent process.
        deadline=time.monotonic()+100
        while True:
            try:
                top=command(['docker','exec',name,'sh','-c','cat /proc/1/comm'])
                if top in ('mysqld','postgres') and query(db,'SELECT 1;')=='1':break
            except (RuntimeError,subprocess.TimeoutExpired):pass
            if time.monotonic()>deadline:raise RuntimeError(db+' did not become ready')
            time.sleep(1)
        print('Ready',db,flush=True)
    # Fixture tables express only columns/uniqueness used by these scripts. Not production DDL.
    cols="device_model_key VARCHAR(64) PRIMARY KEY, domain VARCHAR(16), type VARCHAR(16), sub_type VARCHAR(16), name VARCHAR(128), class VARCHAR(32), develop_code VARCHAR(64), created_at TIMESTAMP(3), updated_at TIMESTAMP(3)"
    query('mysql',"CREATE DATABASE ThingAccessService; CREATE DATABASE pf_device_service; CREATE DATABASE es310_management_service; CREATE TABLE ThingAccessService.device_models (type VARCHAR(64) PRIMARY KEY, device_type VARCHAR(16), device_sub_type VARCHAR(16), category VARCHAR(32), model_version VARCHAR(64), model VARCHAR(64), created_at DATETIME, updated_at DATETIME, model_file TEXT);")
    for schema in ['pf_device_service','es310_management_service']:query('mysql',f'CREATE TABLE {schema}.device_model_enums ({cols});')
    query('postgresql',f'CREATE TABLE device_model_enums ({cols});')
    # Verify original Demo initialization and report its existing entity/schema gap.
    for _ in range(2):execute('mysql',ROOT/'devkit/skeleton/deploy-init-sql/01-init.sql')
    assert query('mysql','SELECT COUNT(*) FROM fh_skeleton.t_user;')=='0'
    passed('original user DDL can run twice without adding accounts')
    audit=query('mysql','USE fh_skeleton;\n'+(DB/'mysql/schema-audit.sql').read_text())
    assert audit.count('MISSING')==3
    passed('read-only audit reports original password_version and flight-area gaps')
    for db in IMAGES:
        if db=='mysql':
            query(db,"INSERT INTO ThingAccessService.device_models(type,model,category) VALUES ('3-99999-0','Unrelated fixture','rc');")
            for schema in ['pf_device_service','es310_management_service']:
                query(db,f"INSERT INTO {schema}.device_model_enums(device_model_key,name,class) VALUES ('3-99999-0','Unrelated fixture','airport');")
        else:query(db,"INSERT INTO device_model_enums(device_model_key,name,class) VALUES ('3-99999-0','Unrelated fixture','airport');")
        for model,key in MODELS:execute(db,DB/db/f'register-{model}.sql')
        before=snapshot(db)
        assert len(before)==(12 if db=='mysql' else 4)
        assert all(sum(key in line for line in before)==(3 if db=='mysql' else 1) for _,key in MODELS)
        passed(db+': all three models registered, unrelated row retained')
        for model,key in MODELS:execute(db,DB/db/f'register-{model}.sql')
        assert snapshot(db)==before
        passed(db+': second registration is idempotent')
        execute(db,DB/db/'verify.sql');assert snapshot(db)==before
        passed(db+': verify query has no write effects')
        for model,key in MODELS:execute(db,DB/db/'rollback'/f'{model}.sql')
        assert snapshot(db)==before
        passed(db+': every rollback is a no-op by default')
        for model,key in MODELS:
            sql=(DB/db/'rollback'/f'{model}.sql').read_text()
            if db=='mysql':
                assert sql.count('SET @superdock_rollback_confirmed = 0;')==1
                sql=sql.replace('SET @superdock_rollback_confirmed = 0;','SET @superdock_rollback_confirmed = 1;')
            else:sql="SET superdock.rollback_confirmed='yes';\n"+sql
            query(db,sql)
            assert snapshot(db)==[line for line in before if key not in line]
            execute(db,DB/db/f'register-{model}.sql');assert snapshot(db)==before
            passed(db+': enabled rollback removes only '+model+' and re-registration restores it')
        # Existing key with mismatched catalog data must not be silently overwritten/deleted.
        key='3-88104-0'
        if db=='mysql':
            query(db,f"UPDATE ThingAccessService.device_models SET model='Existing fixture' WHERE type='{key}';")
            for schema in ['pf_device_service','es310_management_service']:
                query(db,f"UPDATE {schema}.device_model_enums SET name='Existing fixture' WHERE device_model_key='{key}';")
        else:query(db,f"UPDATE device_model_enums SET name='Existing fixture' WHERE device_model_key='{key}';")
        mismatched=snapshot(db);execute(db,DB/db/'register-s25m4.sql');assert snapshot(db)==mismatched
        sql=(DB/db/'rollback/s25m4.sql').read_text()
        sql=sql.replace('SET @superdock_rollback_confirmed = 0;','SET @superdock_rollback_confirmed = 1;') if db=='mysql' else "SET superdock.rollback_confirmed='yes';\n"+sql
        query(db,sql);assert snapshot(db)==mismatched
        passed(db+': existing mismatched key is not overwritten or deleted')
    success=True
finally:
    cleanup=[]
    for name in containers.values():
        p=subprocess.run(['docker','rm','-fv',name],capture_output=True,text=True,timeout=60)
        cleanup.append(p.returncode==0)
    if cleanup and not all(cleanup):raise RuntimeError('Some isolated test containers were not removed')

result={'checked_at':datetime.now(timezone.utc).isoformat(),'passed':success,'checks':checks,'images':images,'image_tags':IMAGES,'network':'none','host_ports':[],'production_database_connected':False,'schema_fixture':'minimal contract, not an export of platform DDL','containers_removed':all(cleanup),'limitations':['real platform schema/constraints and production migration not exercised','multi-operator concurrent registration not tested','rollback requires before-snapshot proof of newly inserted rows'],'baseline_commit':'50089b1dc18e5e22f04291b25dcf7e869ed7371e','original_init_sha256':hashlib.sha256((ROOT/'devkit/skeleton/deploy-init-sql/01-init.sql').read_bytes()).hexdigest(),'sql_sha256':{str(p.relative_to(ROOT)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(DB.rglob('*.sql'))}}
(DB/'validation/result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('PASS',len(checks),'checks; disposable containers removed',flush=True)
