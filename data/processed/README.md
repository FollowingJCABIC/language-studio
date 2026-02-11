# Processed Data

This folder contains normalized content that the app can load directly.
Each file is a language + level bundle (e.g., `fr/a1.json`).

## Schema (v0)
Top-level:
- language: "fr" | "it"
- level: "A1" | "A2"
- units: array of units

Unit:
- id, title
- lessons: array of lessons

Lesson:
- id, title
- items: array of items

Item:
- id
- source (curated | tatoeba | wiktionary | freedict)
- license (string)
- attribution (string)
- language (fr | it | en)
- type (word | phrase | sentence)
- text
- translation
- pos (noun | verb | phrase | interjection | ...)
- tags (array)

## Notes
- Keep item-level `source`, `license`, and `attribution` fields intact.
- Do not merge items in a way that loses provenance.
