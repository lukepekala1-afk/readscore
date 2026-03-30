/* ═══════════════════════════════════════════════════════════════
   READSCORE — app.js  v0.0 BETA
   Readability analytics for technical documentation.
   Styled to match StyleGuard UI patterns.
═══════════════════════════════════════════════════════════════ */

'use strict';

// ── 1. SAMPLE TEXT ────────────────────────────────────────────
const SAMPLE_TEXT =
`# API Integration Guide

The implementation of the aforementioned architectural paradigm necessitates a comprehensive understanding of the underlying computational infrastructure. Developers must familiarize themselves with the intricate interdependencies that characterize the system's various constituent components.

The API accepts requests. It returns JSON. Each response includes a status code.

Performance optimization is an iterative process that requires continuous monitoring of key metrics across the entirety of the deployment environment. Organizations that fail to adequately instrument their systems will inevitably encounter difficulties in identifying and remediating performance bottlenecks in a timely manner.

Click the button to start. The system loads your data automatically.

The sophisticated algorithmic methodology employed by the recommendation engine leverages a multidimensional matrix factorization approach to facilitate the generation of personalized content suggestions that align with the demonstrated preferences and behavioral characteristics of individual users.`;


// ── 2. DOM REFS ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  const textarea    = document.getElementById('doc-input');
  const analyzeBtn  = document.getElementById('analyze-btn');
  const clearBtn    = document.getElementById('clear-btn');
  const sampleBtn   = document.getElementById('sample-btn');
  const exportBtn   = document.getElementById('export-btn');
  const wordCount   = document.getElementById('char-count');
  const resultsPanel = document.getElementById('results-panel');
  const themeToggle = document.getElementById('theme-toggle');

  // Stat value elements
  const statEase    = document.getElementById('stat-ease');
  const statGrade   = document.getElementById('stat-grade');
  const statWords   = document.getElementById('stat-words');
  const statComplex = document.getElementById('stat-complex');


  // ── 3. LIVE WORD COUNT ──────────────────────────────────────
  function updateWordCount() {
    const words = countWords(textarea.value);
    wordCount.textContent = words.toLocaleString();
  }
  textarea.addEventListener('input', updateWordCount);


  // ── 4. KEYBOARD SHORTCUT ────────────────────────────────────
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runAnalysis();
    }
  });


  // ── 5. BUTTONS ──────────────────────────────────────────────
  analyzeBtn.addEventListener('click', runAnalysis);
  clearBtn.addEventListener('click', clearAll);
  sampleBtn.addEventListener('click', loadSample);
  exportBtn.addEventListener('click', exportReport);


  // ── 6. MAIN ANALYSIS ────────────────────────────────────────
  function runAnalysis() {
    const text = textarea.value.trim();
    if (!text) return;

    // Brief loading state
    analyzeBtn.disabled = true;
    analyzeBtn.textContent = 'Analyzing…';

    requestAnimationFrame(() => {
      setTimeout(() => {
        const scores = analyzeReadability(text);
        updateStats(scores);
        renderResults(scores, text);
        exportBtn.removeAttribute('hidden');
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = `
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          Analyze`;
      }, 60);
    });
  }


  // ── 7. STAT BAR ─────────────────────────────────────────────
  function animateStat(el, value) {
    el.classList.remove('updated');
    void el.offsetWidth; // reflow
    el.textContent = value;
    el.classList.add('updated');
  }

  function updateStats(scores) {
    animateStat(statEase,    scores.fleschReadingEase);
    animateStat(statGrade,   scores.fleschKincaidGradeLevel);
    animateStat(statWords,   scores.wordCount.toLocaleString());
    animateStat(statComplex, scores.complexWordPercentage + '%');
  }


  // ── 8. RESULTS PANEL ────────────────────────────────────────
  function renderResults(scores, text) {
    resultsPanel.innerHTML =
      buildMetersGrid(scores) +
      buildRawCounts(scores) +
      buildSentenceHighlights(text);

    // Trigger meter fill animations after DOM insertion
    requestAnimationFrame(() => {
      resultsPanel.querySelectorAll('.meter-fill[data-target]').forEach(bar => {
        bar.style.width = bar.dataset.target + '%';
      });
    });
  }


  // ── 9. METERS GRID ──────────────────────────────────────────
  function buildMetersGrid(scores) {
    const meters = [
      {
        label: 'Flesch Reading Ease',
        value: scores.fleschReadingEase,
        unit: '',
        max: 100,
        tier: scores.fleschReadingEase >= 60 ? 'easy' : scores.fleschReadingEase >= 30 ? 'mid' : 'hard',
        badge: scores.fleschReadingEase >= 70 ? 'Easy' : scores.fleschReadingEase >= 50 ? 'Standard' : scores.fleschReadingEase >= 30 ? 'Difficult' : 'Very hard',
        note: interpretEase(scores.fleschReadingEase),
      },
      {
        label: 'FK Grade Level',
        value: scores.fleschKincaidGradeLevel,
        unit: '',
        max: 20,
        tier: scores.fleschKincaidGradeLevel <= 8 ? 'easy' : scores.fleschKincaidGradeLevel <= 12 ? 'mid' : 'hard',
        badge: gradeLabel(scores.fleschKincaidGradeLevel),
        note: interpretGrade(scores.fleschKincaidGradeLevel),
      },
      {
        label: 'Avg Sentence Length',
        value: scores.avgSentenceLength,
        unit: ' words',
        max: 40,
        tier: scores.avgSentenceLength <= 15 ? 'easy' : scores.avgSentenceLength <= 25 ? 'mid' : 'hard',
        badge: scores.avgSentenceLength <= 15 ? 'Concise' : scores.avgSentenceLength <= 25 ? 'Moderate' : 'Long',
        note: `${scores.avgSentenceLength} words per sentence. Aim for under 20.`,
      },
      {
        label: 'Avg Syllables / Word',
        value: scores.avgSyllablesPerWord,
        unit: '',
        max: 4,
        tier: scores.avgSyllablesPerWord <= 1.5 ? 'easy' : scores.avgSyllablesPerWord <= 2 ? 'mid' : 'hard',
        badge: scores.avgSyllablesPerWord <= 1.5 ? 'Simple' : scores.avgSyllablesPerWord <= 2 ? 'Moderate' : 'Complex',
        note: interpretSyllables(scores.avgSyllablesPerWord),
      },
      {
        label: 'Complex Word %',
        value: scores.complexWordPercentage,
        unit: '%',
        max: 50,
        tier: scores.complexWordPercentage <= 10 ? 'easy' : scores.complexWordPercentage <= 20 ? 'mid' : 'hard',
        badge: scores.complexWordPercentage <= 10 ? 'Low' : scores.complexWordPercentage <= 20 ? 'Moderate' : 'High',
        note: `${scores.complexWordPercentage}% of words have 3+ syllables. Under 10% is ideal.`,
      },
      {
        label: 'Vocabulary Index',
        value: Math.min(100, Math.round(scores.complexWordPercentage * 2 + scores.avgSyllablesPerWord * 20)),
        unit: '',
        max: 100,
        tier: scores.complexWordPercentage <= 10 ? 'easy' : scores.complexWordPercentage <= 20 ? 'mid' : 'hard',
        badge: scores.complexWordPercentage <= 10 ? 'Accessible' : scores.complexWordPercentage <= 20 ? 'Mixed' : 'Advanced',
        note: 'Composite word sophistication score. Lower = more accessible.',
      },
    ];

    return `<div class="meters-grid">${meters.map(buildMeterCard).join('')}</div>`;
  }

  function buildMeterCard({ label, value, unit, max, tier, badge, note }) {
    const pct = Math.min(100, Math.round((value / max) * 100));
    return `
      <div class="meter-card">
        <div class="meter-label">${label}</div>
        <div class="meter-value-row">
          <span class="meter-value meter-value--${tier}">${value}${unit}</span>
          <span class="meter-badge meter-badge--${tier}">${badge}</span>
        </div>
        <div class="meter-track">
          <div class="meter-fill meter-fill--${tier}" data-target="${pct}" style="width:0%"></div>
        </div>
        <div class="meter-interpretation">${note}</div>
      </div>`;
  }


  // ── 10. RAW COUNTS ROW ──────────────────────────────────────
  function buildRawCounts(scores) {
    return `
      <div class="raw-counts">
        <div class="raw-count-item">
          <span class="raw-count-value">${scores.wordCount.toLocaleString()}</span>
          <span class="raw-count-label">Words</span>
        </div>
        <div class="raw-count-item">
          <span class="raw-count-value">${scores.sentenceCount}</span>
          <span class="raw-count-label">Sentences</span>
        </div>
        <div class="raw-count-item">
          <span class="raw-count-value">${scores.syllableCount.toLocaleString()}</span>
          <span class="raw-count-label">Syllables</span>
        </div>
        <div class="raw-count-item">
          <span class="raw-count-value">${scores.avgSentenceLength}</span>
          <span class="raw-count-label">Avg sent len</span>
        </div>
      </div>`;
  }


  // ── 11. SENTENCE HIGHLIGHTS ─────────────────────────────────
  function buildSentenceHighlights(text) {
    const rawSentences = text.match(/[^.!?]+[.!?]+[\s]*/g) || [text];

    const highlighted = rawSentences.map(s => {
      const ease = fleschReadingEase(s.trim());
      const tier = ease >= 70 ? 'easy' : ease >= 50 ? 'mid' : ease >= 30 ? 'hard' : 'very-hard';
      const label = { easy: 'Easy', mid: 'Standard', hard: 'Difficult', 'very-hard': 'Very hard' }[tier];
      return `<span class="sentence sentence--${tier}" title="Flesch ease: ${ease} — ${label}">${escapeHtml(s)}</span>`;
    }).join('');

    return `
      <div class="highlights-section">
        <div class="highlights-heading">Sentence complexity</div>
        <div class="highlights-text">${highlighted}</div>
      </div>`;
  }


  // ── 12. CLEAR ───────────────────────────────────────────────
  function clearAll() {
    textarea.value = '';
    updateWordCount();
    resetStats();
    showEmpty();
    exportBtn.setAttribute('hidden', '');
    textarea.focus();
  }

  function resetStats() {
    [statEase, statGrade, statWords, statComplex].forEach(el => {
      el.textContent = '—';
    });
  }

  function showEmpty(msg) {
    resultsPanel.innerHTML = `
      <div class="results-empty">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
             aria-hidden="true" class="results-empty-icon">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <p>${msg || 'Run an analysis to see readability scores and highlighted sentences here.'}</p>
      </div>`;
  }


  // ── 13. SAMPLE ──────────────────────────────────────────────
  function loadSample() {
    textarea.value = SAMPLE_TEXT;
    updateWordCount();
    showEmpty('Sample loaded — click Analyze to check it.');
    resetStats();
    exportBtn.setAttribute('hidden', '');
    textarea.focus();
  }


  // ── 14. EXPORT ──────────────────────────────────────────────
  function exportReport() {
    const text = textarea.value.trim();
    if (!text) return;

    const scores = analyzeReadability(text);
    const date = new Date().toISOString().split('T')[0];

    const report = [
      'READSCORE — READABILITY REPORT',
      '================================',
      `Generated: ${date}`,
      '',
      'RAW COUNTS',
      `  Words:                  ${scores.wordCount}`,
      `  Sentences:              ${scores.sentenceCount}`,
      `  Syllables:              ${scores.syllableCount}`,
      '',
      'READABILITY SCORES',
      `  Flesch Reading Ease:    ${scores.fleschReadingEase} / 100  (higher = easier)`,
      `  FK Grade Level:         ${scores.fleschKincaidGradeLevel}  (US school grade)`,
      `  Avg Sentence Length:    ${scores.avgSentenceLength} words`,
      `  Avg Syllables / Word:   ${scores.avgSyllablesPerWord}`,
      `  Complex Word %:         ${scores.complexWordPercentage}%`,
      '',
      'INTERPRETATION',
      `  ${interpretEase(scores.fleschReadingEase)}`,
      `  ${interpretGrade(scores.fleschKincaidGradeLevel)}`,
      '',
      '================================',
      'ReadScore © 2026 (by Luke Pekala). v0.0 BETA',
    ].join('\n');

    const blob = new Blob([report], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `readscore-report-${date}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }


  // ── 15. THEME TOGGLE ────────────────────────────────────────
  function getTheme() {
    return document.documentElement.getAttribute('data-theme') || 'dark';
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('rs-theme', theme); } catch { /* ignore */ }
    if (themeToggle) {
      themeToggle.setAttribute('aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }

  if (themeToggle) {
    setTheme(getTheme());
    themeToggle.addEventListener('click', () => {
      const next = getTheme() === 'dark' ? 'light' : 'dark';
      setTheme(next);
      themeToggle.classList.remove('toggling');
      void themeToggle.offsetWidth;
      themeToggle.classList.add('toggling');
      themeToggle.addEventListener('animationend',
        () => themeToggle.classList.remove('toggling'), { once: true });
    });
  }


  // ── 16. INIT ────────────────────────────────────────────────
  showEmpty();
  updateWordCount();

}); // end DOMContentLoaded


// ── 17. INTERPRETATION HELPERS ────────────────────────────────
function interpretEase(score) {
  if (score >= 90) return 'Very easy — readable by a 5th grader.';
  if (score >= 70) return 'Easy — readable by a 6th grader. Good for most audiences.';
  if (score >= 60) return 'Standard — 7th–8th grade. Acceptable for technical docs.';
  if (score >= 50) return 'Fairly difficult — best for 10th+ grade readers.';
  if (score >= 30) return 'Difficult — college-level reading required.';
  return 'Very difficult — PhD level. Simplify significantly.';
}

function interpretGrade(grade) {
  if (grade <= 6)  return `Grade ${grade} — elementary level. Very accessible.`;
  if (grade <= 8)  return `Grade ${grade} — middle school. Good for general audiences.`;
  if (grade <= 12) return `Grade ${grade} — high school. Standard for technical writing.`;
  if (grade <= 16) return `Grade ${grade} — college level. May lose non-expert readers.`;
  return `Grade ${grade} — post-graduate. Highly academic.`;
}

function interpretSyllables(avg) {
  if (avg <= 1.3) return 'Very simple vocabulary — short, everyday words dominate.';
  if (avg <= 1.5) return 'Simple vocabulary. Easy to read for most audiences.';
  if (avg <= 1.8) return 'Moderate complexity. Typical for clear technical docs.';
  if (avg <= 2.2) return 'Complex vocabulary. Consider shorter alternatives.';
  return 'Very complex vocabulary. Significant simplification recommended.';
}

function gradeLabel(grade) {
  if (grade <= 6)  return 'Elementary';
  if (grade <= 8)  return 'Middle sch.';
  if (grade <= 12) return 'High school';
  if (grade <= 16) return 'College';
  return 'Post-grad';
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}


// ── 18. CHANGELOG — GitHub Releases ──────────────────────────

const GITHUB_OWNER = 'lukepekala1-afk';
const GITHUB_REPO  = 'readscore';
const RELEASES_URL = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases`;

function formatReleaseDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric',
    });
  } catch { return iso.slice(0, 10); }
}

function parseReleaseBody(body) {
  if (!body || !body.trim()) return [];
  return body
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0)
    .map(l => l.replace(/^[-*+]\s+/, '').replace(/^\d+\.\s+/, ''))
    .map(l => l.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1'))
    .filter(l => l.length > 0);
}

function renderReleases(releases) {
  const content = document.getElementById('changelog-content');
  if (!content) return;
  if (!releases.length) {
    content.innerHTML = '<div class="changelog-empty">No releases published yet.</div>';
    return;
  }
  content.innerHTML = releases.map((release, index) => {
    const version   = escapeHtml(release.tag_name || release.name || 'Untitled');
    const date      = escapeHtml(formatReleaseDate(release.published_at || release.created_at));
    const items     = parseReleaseBody(release.body);
    const badge     = index === 0 ? '<span class="changelog-latest-badge">Latest</span>' : '';
    const itemsHtml = items.length
      ? `<ul class="changelog-items">${items.map(i => `<li class="changelog-item">${escapeHtml(i)}</li>`).join('')}</ul>`
      : '<ul class="changelog-items"><li class="changelog-item">See GitHub for full details.</li></ul>';
    return `<div class="changelog-release">
      <div class="changelog-release-header">
        <span class="changelog-version">${version}</span>
        <span class="changelog-date">${date}</span>
        ${badge}
      </div>
      ${itemsHtml}
    </div>`;
  }).join('');
}

async function fetchReleases() {
  const CACHE_KEY = 'rs-releases-cache';
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached) { renderReleases(JSON.parse(cached)); return; }
  } catch { /* ignore */ }
  try {
    const res = await fetch(RELEASES_URL, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const releases = await res.json();
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(releases)); } catch { /* ignore */ }
    renderReleases(releases);
  } catch (err) {
    const content = document.getElementById('changelog-content');
    if (content) {
      content.innerHTML = `<div class="changelog-error">
        Could not load releases —
        <a href="https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases"
           target="_blank" rel="noopener noreferrer"
           style="color:inherit;text-underline-offset:2px;">view on GitHub</a>.
      </div>`;
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const footerToggle = document.getElementById('changelog-toggle');
  const versionTag   = document.getElementById('version-tag');
  const panel        = document.getElementById('changelog-panel');
  if (!panel) return;

  let loaded = false;

  function openPanel() {
    panel.removeAttribute('hidden');
    if (footerToggle) footerToggle.setAttribute('aria-expanded', 'true');
    if (versionTag)   versionTag.setAttribute('aria-expanded', 'true');
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (!loaded) { loaded = true; fetchReleases(); }
  }

  function closePanel() {
    panel.setAttribute('hidden', '');
    if (footerToggle) footerToggle.setAttribute('aria-expanded', 'false');
    if (versionTag)   versionTag.setAttribute('aria-expanded', 'false');
  }

  function togglePanel() {
    const isOpen = footerToggle
      ? footerToggle.getAttribute('aria-expanded') === 'true'
      : !panel.hasAttribute('hidden');
    isOpen ? closePanel() : openPanel();
  }

  if (footerToggle) footerToggle.addEventListener('click', togglePanel);
  if (versionTag)   versionTag.addEventListener('click', togglePanel);
});