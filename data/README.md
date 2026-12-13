# data/

`import_data.py` builds `world.json`, the real-world football database the engine runs on, from the OpenFootballBase archive (data licensed CC BY-SA / CC0; keep the attribution with any published build).

`world.json` is generated, not committed.

```bash
curl -L -o openfootballbase-data.tar.gz https://github.com/florentfougeres/OpenFootballBase-Data/releases/download/data-1.38.1/openfootballbase-data.tar.gz
```

```bash
pip install duckdb
```

```bash
python data/import_data.py openfootballbase-data.tar.gz data/world.json
```

```bash
node tests/engine-data.test.cjs data/world.json
```

`pyramid_allocations.json` holds hand-made league allocations the importer reads from this folder.
