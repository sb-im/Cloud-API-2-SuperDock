"""Read-only validation of this database review package; no network/database access."""
from pathlib import Path
import hashlib
import json
import re
import stat
import subprocess
import sys
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[2]
BASELINE = "50089b1dc18e5e22f04291b25dcf7e869ed7371e"


def git(*args):
    return subprocess.check_output(["git", "-C", str(ROOT), *args])


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    # Preserve the immutable baseline and explicitly audit each intended change.
    manifest_path = ROOT / "docs/backend/audit-result.json"
    manifest = json.loads(manifest_path.read_text())
    assert manifest["baseline"] == BASELINE
    declared_changes = list(manifest["changes"])
    frontend_manifest = ROOT / "docs/frontend/source-changes.json"
    if frontend_manifest.exists():
        frontend = json.loads(frontend_manifest.read_text())
        assert frontend["baseline"] == BASELINE
        for entry in frontend["changes"]:
            assert entry["path"].startswith("devkit/skeleton/web/")
            assert entry["reason"] and (ROOT / entry["documentation"]).is_file()
            source_path = entry.get("source_path", entry["path"])
            assert not Path(source_path).is_absolute() and ".." not in Path(source_path).parts
            source = git("show", entry["source_commit"] + ":" + source_path)
            assert hashlib.sha256(source).hexdigest() == entry["source_sha256"]
            assert entry["source_content_changed"] == (source != (ROOT / entry["path"]).read_bytes())
        declared_changes.extend(frontend["changes"])
    changes = {entry["path"]: entry for entry in declared_changes}
    assert len(changes) == len(declared_changes), "Duplicate source changes"
    records = git("ls-tree", "-rz", BASELINE, "--", "devkit").split(b"\0")
    originals = {}
    for record in filter(None, records):
        meta, raw_path = record.split(b"\t", 1)
        mode, kind, object_id = meta.decode().split()
        assert kind == "blob"
        originals[raw_path.decode()] = (mode, object_id)
    for name, entry in changes.items():
        assert name.startswith("devkit/") and ".." not in Path(name).parts
        before = originals.get(name)
        assert entry["baseline_blob"] == (before[1] if before else None), name
        assert entry["mode"] == (before[0] if before else "100644"), name
        assert (ROOT / "docs/backend/04-audit.md").is_file(), "Backend rationale missing"
    for name in originals.keys() | changes.keys():
        path = ROOT / name
        assert path.is_file() and not path.is_symlink(), f"Missing/changed type: {name}"
        if name in changes:
            assert digest(path) == changes[name]["current_sha256"], f"Unrecorded source change: {name}"
            mode = changes[name]["mode"]
        else:
            data = path.read_bytes()
            actual = hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()
            mode, expected = originals[name]
            assert actual == expected, f"Original content changed without record: {name}"
        assert bool(path.stat().st_mode & stat.S_IXUSR) == (mode == "100755"), name
    staged = set(filter(None, git("diff", "--cached", "--name-only", "-z", BASELINE, "--", "devkit").decode().split("\0")))
    assert staged == set(changes), "Stage exactly the declared source changes before verification"
    untracked = set(filter(None, git("ls-files", "--others", "--exclude-standard", "-z", "--", "devkit").decode().split("\0")))
    assert not untracked, "Untracked additions under devkit: " + str(untracked)
    for name, entry in changes.items():
        assert hashlib.sha256(git("show", ":" + name)).hexdigest() == entry["current_sha256"], f"Staged bytes differ: {name}"
    print(f"PASS {len(originals)} baseline files and {len(changes)} documented source changes: contents, modes and index")
    if (ROOT / "cockpit/source-changes.json").exists():
        subprocess.run([sys.executable, str(ROOT / "tools/verify-cockpit.py")], check=True)

    entries = json.loads((ROOT / "database/validation/imported-files.json").read_text())
    for entry in entries:
        source = git("show", entry["source_commit"] + ":" + entry["source_path"])
        assert hashlib.sha256(source).hexdigest() == entry["source_sha256"], entry["path"]
        current = (ROOT / entry["path"]).read_bytes()
        assert digest(ROOT / entry["path"]) == entry["sha256"], entry["path"]
        assert entry["content_changed"] == (source != current), entry["path"]
        if entry["content_changed"]:
            assert entry["change_kind"] == "comment_only" and entry["change_reason"]
            statements = lambda data: b"\n".join(line for line in data.splitlines() if not line.strip().startswith(b"--"))
            assert statements(source) == statements(current), "SQL behavior changed without review: " + entry["path"]
        else:
            assert entry["change_kind"] == "unchanged"
    assert {e["path"] for e in entries} == {str(p.relative_to(ROOT)) for p in (ROOT / "database").rglob("*.sql")}, "Unlisted SQL"
    print(f"PASS {len(entries)} imported SQL hashes")
    comparison = json.loads((ROOT / "database/validation/persistence-comparison.json").read_text())
    assert comparison["baseline_commit"] == BASELINE
    for entry in comparison["files"]:
        assert digest(ROOT / entry["path"]) == entry["sha256"]
        assert entry["same_as_previous_review"] == (entry["sha256"] == entry["previous_sha256"])
    print(f"PASS {len(comparison['files'])} persistence comparisons")

    models = {"s25m4": "3-88104-0", "s25m400": "3-88105-0", "s25m400s": "3-88106-0"}
    mapping_dir = ROOT / "deploy/tas-mapping"
    assert {p.name for p in mapping_dir.glob("*.json")} == {name + ".json" for name in models}
    for model, key in models.items():
        path = mapping_dir / (model + ".json")
        source = git("show", "bca6b4f490e64ad5337ccbd76a3276154b8090b9:backend/config/tas-mapping/" + path.name)
        assert path.read_bytes() == source, "TAS source changed: " + model
        assert json.loads(path.read_text()) == {"device_model_key_map": {key: model}, "device_type_map": {key: key}}, model
        for engine in ["mysql", "postgresql"]:
            sql = (ROOT / "database" / engine / ("register-" + model + ".sql")).read_text()
            assert set(re.findall(r"3-881[0-9]+-0", sql)) == {key}, (engine, model)
            assert "'" + model + "'" in sql, (engine, model)
    reader = ROOT / "devkit/skeleton/feature/feature-dashboard/src/main/java/com/dji/fh/feature/dashboard/spi/sdk/SuperDockTaskAirports.java"
    assert set(re.findall(r"3-881[0-9]+-0", reader.read_text())) == set(models.values())
    frontend_reader = ROOT / "devkit/skeleton/web/src/api/dockDevices.ts"
    if frontend_reader.exists():
        assert set(re.findall(r"3-881[0-9]+-0", frontend_reader.read_text())) == set(models.values())
    print("PASS 3 TAS mappings: original bytes, exact fields, SQL/backend/frontend model alignment")

    markdown = [ROOT / name for name in ["README.md", "AGENTS.md", "CLAUDE.md"]]
    markdown += sorted((ROOT / "database").rglob("*.md"))
    markdown += sorted((ROOT / "docs").rglob("*.md"))
    markdown += sorted((ROOT / "deploy").rglob("*.md"))
    markdown += sorted(p for p in (ROOT / "cockpit").rglob("*.md") if not p.is_relative_to(ROOT / "cockpit/dist"))
    markdown += sorted((ROOT / "tools").rglob("*.md"))
    markdown += sorted((ROOT / "services").rglob("*.md"))
    links = 0
    for file in markdown:
        for target in re.findall(r"\[[^\]]*\]\(([^)]+)\)", file.read_text()):
            if "://" in target or target.startswith("#"):
                continue
            target = unquote(target.split("#", 1)[0].strip("<>"))
            assert (file.parent / target).exists(), f"Broken link: {file.relative_to(ROOT)} -> {target}"
            links += 1
    for relative in ["CLAUDE.md", "database/CLAUDE.md"]:
        file = ROOT / relative
        assert file.read_text().splitlines()[0] == "@AGENTS.md"
        assert (file.parent / "AGENTS.md").is_file()
    for directory in [ROOT / "database", *(p for p in (ROOT / "database").rglob("*") if p.is_dir())]:
        assert (directory / "readme.md").is_file(), f"Directory index missing: {directory}"
    print(f"PASS {links} Markdown links, directory indexes and two CLAUDE imports")

    result_file = ROOT / "database/validation/result.json"
    assert result_file.exists(), "Run isolated SQL validation before final delivery"
    result = json.loads(result_file.read_text())
    assert result["passed"] and result["containers_removed"] and len(result["checks"]) == 18
    assert result["baseline_commit"] == BASELINE
    assert result["production_database_connected"] is False
    assert result["network"] == "none" and result["host_ports"] == []
    assert result["original_init_sha256"] == digest(ROOT / "devkit/skeleton/deploy-init-sql/01-init.sql")
    assert set(result["sql_sha256"]) == {e["path"] for e in entries}
    for name, expected in result["sql_sha256"].items():
        assert digest(ROOT / name) == expected, f"SQL changed since isolated verification: {name}"
    print("PASS isolated result: 18 checks, matching SQL/DDL and cleanup recorded")


if __name__ == "__main__":
    main()
