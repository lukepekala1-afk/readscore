# ReadScore

**Readability analytics for technical documentation.**

Paste any text → get instant Flesch-Kincaid scores, animated meters, and sentence-level complexity highlights.

## Features

- Flesch Reading Ease score (0–100)
- Flesch-Kincaid Grade Level
- Average sentence length & syllables per word
- Complex word percentage (3+ syllables)
- Animated CSS meters with colour-coded thresholds
- Per-sentence complexity highlighting with tooltips
- One-click plain-text report export
- Zero backend — runs entirely in the browser

## Tech Stack

HTML · CSS Animations · Vanilla JavaScript · Flesch-Kincaid algorithms

## Project Structure

```
readscore/
├── index.html       ← page structure & layout
├── style.css        ← design system + meter/highlight styles
├── readability.js   ← algorithm module (Flesch-Kincaid formulas)
├── app.js           ← UI logic, rendering, events
└── README.md
```

## Usage

1. Open `index.html` in a browser (or use Live Server in VS Code)
2. Paste your documentation text
3. Click **Analyze** (or press `Ctrl + Enter`)
4. Review scores, meters, and highlighted sentences

## Deployment

```bash
git init
git add .
git commit -m "Initial commit: ReadScore complete"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/readscore.git
git push -u origin main
```

Then import to [Vercel](https://vercel.com) — Framework: Other, no build step required.

## Portfolio Entry

> **ReadScore | HTML · CSS · JavaScript**
> "Readability analytics tool implementing Flesch-Kincaid algorithms. Visualises 6 readability metrics with animated CSS meters and highlights the most complex sentences in any pasted text."

---

App D of 26 · Phase 1
