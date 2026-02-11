# Data Pipeline (Planned)

This folder holds scripts that normalize and validate language content bundles.

Current script:
- `validate-bundles.mjs` validates `public/data/processed/manifest.json` and all referenced bundle files.

Validation checks include:
1. Manifest shape, duplicate language/level pairs, duplicate paths.
2. Bundle existence and JSON parseability.
3. Bundle language/level consistency against the manifest.
4. Non-empty units/lessons/items structures.
5. Required item fields and tag structure.
6. Duplicate item IDs within each language scope.

Run manually:
- `npm run validate:data`

Build integration:
- `npm run build` runs validation first through the `prebuild` hook.

Planned next steps:
1. Parse Tatoeba sentences and links into normalized items.
2. Parse Wiktionary dumps for translations and parts of speech.
3. Parse FreeDict TEI dictionaries for bilingual word pairs.
4. Filter and tag items into CEFR bundles.
5. Emit per-item provenance (source, license, attribution).
