# AGENTS.md — English for Teachers

Project guide for coding agents (**Antigravity**, **OpenAI Codex**, and other agents) working on this repository.

## 1. Project Overview
**English for Teachers** is a static web application hosted on GitHub Pages (`https://aminmasruri.github.io/english-for-teachers/`) and also designed to open directly from local disk (`file://`) with zero build step.

It consists of two distinct modules plus an interactive practice studio:
1. **Academic English (CALP Slide Decks):**
   - *The Language of Definition* (`acad-def`)
   - *The Language of Description* (`acad-desc`)
   - *The Language of Mathematical Operations* (`acad-math`) — Includes percent and percentage and step-by-step speaking practice. The new examples use inline Web Speech. Equation prompts are in `EQUATION_PROMPTS`.
   - *The Language of Instruction* (`acad-instruction`) — Imperatives, transitions, adverbs of manner and place, prepositions, illustrated examples, and three diagram-based writing tasks with sample answers hidden by default.
2. **Phrasebook (BICS / Classroom English):**
   - Strictly **3 Parts, 18 Sections (`1.1`–`3.5`), 509 bilingual expressions** (English & Bahasa Indonesia).
3. **Practice & Flashcards (`practice`):**
   - *What Would You Say?* (Situation Flashcards), *Say It Another Way* (Paraphrase Expander), and *5-Minute Lesson Simulator*.

---

## 2. File Structure
- `index.html` — Main app shell, sidebar navigation, top toolbar, and static containers. Uses relative paths only.
- `css/styles.css` — All styles and `:root` design tokens (Open Sans font, brand blue/magenta/green/yellow/coral palette).
- `js/app.js` — Core UI state, sidebar routing, search, bookmarks (`localStorage`), MP3 + Web Speech audio engine, Practice Studio, and slide deck renderer.
- `js/academic-lessons.js` — Slide definitions for `acad-def`, `acad-desc`, `acad-math`, and `acad-instruction`. The instruction deck uses the existing Web Speech path for its slide examples. Its sidebar entry is in `index.html`.
- `js/practice-data.js` — Situation prompts for all 60 Phrasebook subsections + Academic Math subsections, and the 5-stage simulator blueprint.
- `data/phrases.json` — Canonical structured dataset (`parts` for Phrasebook Parts 1–3, `academicModules` for Academic English audio items).
- `data/phrases.js` — Synchronous browser bundle (`window.CLASSTALK_DATA = ...;`) generated alongside `data/phrases.json` so `index.html` works directly via `file://` without CORS errors. **Always keep `data/phrases.json` and `data/phrases.js` in sync.**
- `audio/<voiceKey>/<phraseId>.mp3` — Pre-generated neural MP3 clips (`us-female`, `us-male`, `uk-female`, `uk-male`) plus `audio/manifest.json` for incremental regeneration.
- `img/` & `logo_myin.png` — Extracted lesson diagrams and MyInspiraNotes brand icon.
- `scripts/parse_docx.py` — Parses the local `.docx` source (gitignored) into `data/phrases.json` and `data/phrases.js`.
- `scripts/generate_audio.py` — Incremental Microsoft Neural TTS (`edge-tts`) generator. Skips unchanged clips via SHA-256 hashes in `audio/manifest.json`.

---

## 3. Non-Negotiable Design & Content Rules
Follow these rules on every change unless the user explicitly asks to change them:

1. **Architecture Separation:**
   - Keep **Academic English** separate from **Phrasebook** (`Parts 1–3`). Never number Academic English as "Part 4" or "Part 5".
   - Do **not** add slide-count badges next to Academic English items in the left sidebar.
2. **Branding & Chrome:**
   - Site title is **English for Teachers** (*Academic English & Phrasebook*).
   - Sidebar footer displays `logo_myin.png` with **English for Teachers** and **© MyInspiraNotes**.
   - On the default `All Expressions` view, keep `#sectionKicker` and `#sectionTitle` hidden (no "Complete Phrasebook" or "All Expressions" heading in the main hero).
   - Do **not** display `Cultural`, `New`, or `Indonesian Context` tags on subsections.
3. **Visual Style:**
   - Use **Open Sans** and the exact `:root` CSS tokens in `css/styles.css`.
   - Use **clean uniform 1px rounded borders** on cards and boxes — do **not** add thick 4px single-side top/left accent bars.
   - Academic English lessons must render as **fixed-height presentation slides** (`.slide-deck-card`, `600px` on desktop) with:
     - Full Bauhaus geometric top-right motif on **Title Cover Slides** (`isCover: true`).
     - Minimal **horizontal** top-right motif with fading grid lines on **Content Slides**.
     - Bottom accent rule + `Previous / Slide X / Next` controls inside the slide, and the stylized **Slides navigation dock** underneath the slide.
4. **Audio Pronunciation (Strict):**
   - Exactly **4 voice options** in `#voiceSelect` (`us-female`, `us-male`, `uk-female`, `uk-male`) mapped to:
     - `us-female`: `en-US-EmmaMultilingualNeural`
     - `us-male`: `en-US-AndrewMultilingualNeural`
     - `uk-female`: `en-GB-SoniaNeural`
     - `uk-male`: `en-GB-RyanNeural`
   - Always play at normal speed (`playbackRate = 1.0`, `utterance.rate = 1.0`). **Never add speed controls, rate sliders, or slow-play buttons.**
   - Active speaking items highlight in Green (`--accent-green` / `--accent-green-soft` / `--accent-green-border`) with the pulsing speaker animation.

---

## 4. Development & Verification Commands

### Syntax Check (run after any JS edit)
```bash
node --check js/app.js
node --check js/academic-lessons.js
node --check js/practice-data.js
```

### Local Preview
```bash
python -m http.server 8000
# Open http://localhost:8000 (or open index.html directly in a browser)
```

### Regenerate Audio After Adding/Editing Phrases
```bash
pip install -r requirements.txt
python scripts/generate_audio.py
```
`generate_audio.py` hashes `(voice_name, prepared_spoken_text)` into `audio/manifest.json` and only regenerates new or changed clips.

### Git Workflow
- Always commit and push changes to `origin main` after verifying them (GitHub Pages auto-deploys from `main` root `/`).
- Never commit local reference documents (`Class-Talk-Revised-Edition.docx`, `English_for_Teachers.pptx`, `style.png`) — they are listed in `.gitignore`.
