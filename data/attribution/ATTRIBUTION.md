# Attribution

This project uses multiple open data sources. Each source is tracked in
`data/attribution/SOURCES.json` and referenced by item-level `source`,
`license`, and `attribution` fields in processed data files.

## Current sources
- Curated starter content (created in-house)
- Tatoeba (text-only for MVP)
- Wiktionary (entries and translations)
- FreeDict (bilingual dictionaries)

## Notes
- Audio is excluded in the MVP. If audio is added later, each file must include
  its own license and attribution.
- Do not remove or merge source attributions when generating bundles.
