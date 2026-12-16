# English for Teachers

An interactive static web application for Indonesian and bilingual-school teachers featuring **Academic English (CALP) slide lessons**, a **bilingual Classroom & School English Phrasebook**, and a **3-mode Practice & Flashcards Studio** with built-in natural neural audio pronunciation.

**Live site:** https://aminmasruri.github.io/english-for-teachers/

---

## What's Inside

### 1. Academic English (Interactive Slide Decks)
- **The Language of Definition** — BICS vs. CALP and 3 core academic definition patterns with cross-subject examples.
- **The Language of Description** — Definition vs. Description, key vocabulary, sentence patterns, organizational patterns, visual diagrams, and an interactive adjective-upgrade exercise.
- **The Language of Mathematical Operations** — Visual slides covering decimals, fractions, percent and percentage, powers, roots, arithmetic, and worked equations. Teachers can practise explaining three equations one step at a time and reveal a spoken model for each step.
- **The Language of Instruction** — Imperatives, transitions, adverbs of manner, and expressions of place and direction. Teachers can write instructions from three illustrated sequences covering geometry, planting a seed, and drawing a graph, then reveal sample answers for comparison.

### 2. Classroom & School Phrasebook
- **3 Parts, 18 Sections (`1.1`–`3.5`), 509 bilingual expressions** (English & Bahasa Indonesia) with instant search, bookmarks (`localStorage`), copy-to-clipboard, and **Listen to Section** sequential playback.

### 3. Practice & Flashcards Studio
- **What Would You Say?** — Situation flashcards across all 60 phrasebook subsections with starter hints and model audio.
- **Say It Another Way** — Paraphrase challenges to expand classroom phrasing variety.
- **5-Minute Lesson Simulator** — A 5-step classroom run from Opening to Closing.

### 4. Audio Pronunciation
- 4 selectable natural neural voices (persisted in `localStorage`):
  - **American — Female** (*Emma Multilingual*)
  - **American — Male** (*Andrew Multilingual*)
  - **British — Female** (*Sonia*)
  - **British — Male** (*Ryan*)

---

## Running Locally

Open `index.html` directly in any modern browser, or start a local HTTP server:

```bash
python -m http.server 8000
```

## Updating Audio Clips

After adding or editing expressions in `data/phrases.json` (and syncing `data/phrases.js`):

```bash
pip install -r requirements.txt
python scripts/generate_audio.py
```

Only new or modified expressions are regenerated; unchanged clips are skipped automatically using `audio/manifest.json`.
