# ReadScore

Readability analytics for technical documentation. Paste any text and get an instant Flesch-Kincaid score, grade level, and sentence-by-sentence complexity breakdown.

**Live App**
**[readscore.vercel.app](https://readscore.vercel.app/)**

---

## What It Does

ReadScore analyses any documentation text and returns a full readability report:

- **Flesch Reading Ease** — 0–100 score (higher = easier to read)
- **Flesch-Kincaid Grade Level** — US school grade required to understand it
- **Average sentence length** — words per sentence
- **Average syllables per word** — vocabulary complexity
- **Complex word %** — percentage of words with 3+ syllables
- **Sentence-level highlighting** — every sentence colour-coded easy → very hard

Paste your text, click Analyze, and all six metrics render with animated meters. Export the report as a `.txt` file.

---

## Stack

- HTML · CSS · Vanilla JavaScript
- No frameworks, no build step, no dependencies
- Deploys as a static site on Vercel

---

## Features

- Six animated readability meters with colour-coded thresholds
- Sentence-level complexity highlighting with Flesch score tooltips
- Stats bar — reading ease, grade level, word count, complex word %
- Export report as a `.txt` file
- Sample text loader for instant demo
- Dark / light theme toggle
- Matches the StyleGuard design system

---

## Part of a 26-App Portfolio

ReadScore is App D of 26 in a Phase 1 portfolio of browser-based documentation tools built with vanilla HTML, CSS, and JavaScript.

| App | Name | Description |
|-----|------|-------------|
| A | StyleGuard | Documentation style checker |
| B | GlossaryKit | Technical glossary manager |
| C | DocStruct | Documentation template generator |
| **D** | **ReadScore** | **Readability analytics** |
| … | … | … |

---

## Local Development

No build step needed. Clone the repo and open `index.html` in a browser, or use Live Server in VS Code.

```bash
git clone https://github.com/luke-pekala/read-score.git
cd read-score
# open index.html or use Live Server
```

---

## License

MIT
