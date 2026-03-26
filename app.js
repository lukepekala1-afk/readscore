// ─────────────────────────────────────────────
//  ReadScore — app.js
//  Wires together: UI, readability.js, meters,
//  sentence highlighting, stats bar, export.
// ─────────────────────────────────────────────

// ── SAMPLE TEXT ──────────────────────────────
const SAMPLE_TEXT = `The implementation of the aforementioned architectural paradigm necessitates a comprehensive understanding of the underlying computational infrastructure. Developers must familiarize themselves with the intricate interdependencies that characterize the system's various constituent components.

The API accepts requests. It returns JSON. Each response includes a status code.

Performance optimization is an iterative process that requires continuous monitoring of key metrics across the entirety of the deployment environment. Organizations that fail to adequately instrument their systems will inevitably encounter difficulties in identifying and remediating performance bottlenecks in a timely manner.

Click the button to start. The system will load your data.

The sophisticated algorithmic methodology employed by the recommendation engine leverages a multidimensional matrix factorization approach to facilitate the generation of personalized content suggestions that align with the demonstrated preferences and behavioral characteristics of individual users within the platform ecosystem.`;

// ── DOM REFS ─────────────────────────────────
const docInput    = document.getElementById('doc-input');
const analyzeBtn  = document.getElementById('analyze-btn');
const clearBtn    = document.getElementById('clear-btn');
const sampleBtn   = document.getElementById('sample-btn');
const downloadBtn = document.getElementById('download-btn');
const charCount   = document.getElementById('char-count');
const statsBar    = document.getElementById('stats-bar');
const statsGrid   = document.getElementById('stats-grid');
const scoreBlock  = document.getElementById('score-block');
const resultsOutput = document.getElementById('results-output');
const emptyState  = document.getElementById('empty-state');

// ── LIVE WORD COUNT ───────────────────────────
docInput.addEventListener('input', () => {
  const words = countWords(docInput.value);
  charCount.textContent = `${words} word${words !== 1 ? 's' : ''}`;
});

// ── KEYBOARD SHORTCUT ─────────────────────────
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    runAnalysis();
  }
});

// ── BUTTONS ───────────────────────────────────
analyzeBtn.addEventListener('click', runAnalysis);
clearBtn.addEventListener('click', clearAll);
sampleBtn.addEventListener('click', loadSample);
downloadBtn.addEventListener('click', exportReport);

// ── MAIN ANALYSIS FLOW ────────────────────────
function runAnalysis() {
  const text = docInput.value.trim();
  if (!text) return;

  // Loading state
  analyzeBtn.classList.add('loading');
  analyzeBtn.disabled = true;

  // Small delay so the animation fires visibly
  requestAnimationFrame(() => {
    setTimeout(() => {
      const scores = analyzeReadability(text);
      renderStatsBar(scores);
      renderResults(scores, text);
      downloadBtn.disabled = false;
      analyzeBtn.classList.remove('loading');
      analyzeBtn.disabled = false;
    }, 80);
  });
}

// ── STATS BAR ─────────────────────────────────
function renderStatsBar(scores) {
  statsBar.dataset.state = 'loaded';

  statsGrid.innerHTML = `
    <div class="stat-item stat-item--words">
      <span class="stat-value">${scores.wordCount.toLocaleString()}</span>
      <span class="stat-label"><span class="stat-dot"></span>Words</span>
    </div>
    <div class="stat-item stat-item--sents">
      <span class="stat-value">${scores.sentenceCount}</span>
      <span class="stat-label"><span class="stat-dot"></span>Sentences</span>
    </div>
    <div class="stat-item stat-item--sylls">
      <span class="stat-value">${scores.syllableCount.toLocaleString()}</span>
      <span class="stat-label"><span class="stat-dot"></span>Syllables</span>
    </div>
    <div class="stat-item stat-item--total">
      <span class="stat-value">${scores.complexWordPercentage}%</span>
      <span class="stat-label">Complex words</span>
    </div>
  `;

  const ease = scores.fleschReadingEase;
  const easeClass = ease >= 60 ? 'easy' : ease >= 30 ? 'mid' : 'hard';

  scoreBlock.innerHTML = `
    <span class="score-label">Reading Ease</span>
    <span class="score-value">${ease}</span>
    <div class="score-bar">
      <div class="score-bar__fill" id="ease-fill"></div>
    </div>
  `;

  // Animate the mini bar
  requestAnimationFrame(() => {
    const fill = document.getElementById('ease-fill');
    if (fill) {
      fill.style.width = `${ease}%`;
      fill.style.background = ease >= 60 ? '#4ecb8d' : ease >= 30 ? 'var(--accent)' : '#ff8c5a';
    }
  });
}

// ── RESULTS PANEL ─────────────────────────────
function renderResults(scores, text) {
  emptyState.setAttribute('aria-hidden', 'true');
  emptyState.style.display = 'none';

  resultsOutput.innerHTML = `
    ${buildMetersGrid(scores)}
    ${buildRawCounts(scores)}
    ${buildSentenceHighlights(text)}
  `;

  // Trigger meter fill animations after DOM insertion
  requestAnimationFrame(() => {
    document.querySelectorAll('.meter-fill[data-target]').forEach(bar => {
      bar.style.width = bar.dataset.target + '%';
    });
  });
}

// ── METERS GRID ───────────────────────────────
function buildMetersGrid(scores) {
  const meters = [
    {
      label: 'Flesch Reading Ease',
      value: scores.fleschReadingEase,
      max: 100,
      unit: '',
      tier: scores.fleschReadingEase >= 60 ? 'easy' : scores.fleschReadingEase >= 30 ? 'mid' : 'hard',
      badgeText: scores.fleschReadingEase >= 70 ? 'Easy' : scores.fleschReadingEase >= 50 ? 'Standard' : scores.fleschReadingEase >= 30 ? 'Difficult' : 'Very Hard',
      interpret: interpretEase(scores.fleschReadingEase),
    },
    {
      label: 'FK Grade Level',
      value: scores.fleschKincaidGradeLevel,
      max: 20,
      unit: '',
      tier: scores.fleschKincaidGradeLevel <= 8 ? 'easy' : scores.fleschKincaidGradeLevel <= 12 ? 'mid' : 'hard',
      badgeText: gradeLabel(scores.fleschKincaidGradeLevel),
      interpret: interpretGrade(scores.fleschKincaidGradeLevel),
    },
    {
      label: 'Avg Sentence Length',
      value: scores.avgSentenceLength,
      max: 40,
      unit: ' words',
      tier: scores.avgSentenceLength <= 15 ? 'easy' : scores.avgSentenceLength <= 25 ? 'mid' : 'hard',
      badgeText: scores.avgSentenceLength <= 15 ? 'Concise' : scores.avgSentenceLength <= 25 ? 'Moderate' : 'Long',
      interpret: `Average of ${scores.avgSentenceLength} words per sentence. Aim for under 20.`,
    },
    {
      label: 'Avg Syllables / Word',
      value: scores.avgSyllablesPerWord,
      max: 4,
      unit: '',
      tier: scores.avgSyllablesPerWord <= 1.5 ? 'easy' : scores.avgSyllablesPerWord <= 2 ? 'mid' : 'hard',
      badgeText: scores.avgSyllablesPerWord <= 1.5 ? 'Simple' : scores.avgSyllablesPerWord <= 2 ? 'Moderate' : 'Complex',
      interpret: interpretSyllables(scores.avgSyllablesPerWord),
    },
    {
      label: 'Complex Word %',
      value: scores.complexWordPercentage,
      max: 50,
      unit: '%',
      tier: scores.complexWordPercentage <= 10 ? 'easy' : scores.complexWordPercentage <= 20 ? 'mid' : 'hard',
      badgeText: scores.complexWordPercentage <= 10 ? 'Low' : scores.complexWordPercentage <= 20 ? 'Moderate' : 'High',
      interpret: `${scores.complexWordPercentage}% of words have 3+ syllables. Under 10% is ideal for tech docs.`,
    },
    {
      label: 'Vocabulary Complexity',
      value: Math.min(100, Math.round(scores.complexWordPercentage * 2 + scores.avgSyllablesPerWord * 20)),
      max: 100,
      unit: '',
      tier: scores.complexWordPercentage <= 10 ? 'easy' : scores.complexWordPercentage <= 20 ? 'mid' : 'hard',
      badgeText: scores.complexWordPercentage <= 10 ? 'Accessible' : scores.complexWordPercentage <= 20 ? 'Mixed' : 'Advanced',
      interpret: 'Composite index of word sophistication. Lower = more accessible.',
    },
  ];

  return `<div class="meters-grid">
    ${meters.map(m => buildMeterCard(m)).join('')}
  </div>`;
}

function buildMeterCard({ label, value, max, unit, tier, badgeText, interpret }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return `
    <div class="meter-card">
      <div class="meter-label">${label}</div>
      <div class="meter-value-row">
        <span class="meter-value meter-value--${tier}">${value}${unit}</span>
        <span class="meter-badge meter-badge--${tier}">${badgeText}</span>
      </div>
      <div class="meter-track">
        <div class="meter-fill meter-fill--${tier}" data-target="${pct}" style="width:0%"></div>
      </div>
      <div class="meter-interpretation">${interpret}</div>
    </div>
  `;
}

// ── RAW COUNTS ROW ────────────────────────────
function buildRawCounts(scores) {
  return `
    <div class="raw-counts">
      <div class="raw-count-item">
        <div class="raw-count-value">${scores.wordCount.toLocaleString()}</div>
        <div class="raw-count-label">Words</div>
      </div>
      <div class="raw-count-item">
        <div class="raw-count-value">${scores.sentenceCount}</div>
        <div class="raw-count-label">Sentences</div>
      </div>
      <div class="raw-count-item">
        <div class="raw-count-value">${scores.syllableCount.toLocaleString()}</div>
        <div class="raw-count-label">Syllables</div>
      </div>
      <div class="raw-count-item">
        <div class="raw-count-value">${scores.avgSentenceLength}</div>
        <div class="raw-count-label">Avg Sent Len</div>
      </div>
    </div>
  `;
}

// ── SENTENCE HIGHLIGHTING ─────────────────────
function buildSentenceHighlights(text) {
  // Split into sentences
  const rawSentences = text.match(/[^.!?]+[.!?]+[\s]*/g) || [text];

  // Score each sentence individually
  const scored = rawSentences.map(s => {
    const ease = fleschReadingEase(s.trim());
    return { text: s, ease };
  });

  // Classify each sentence
  function sentenceTier(ease) {
    if (ease >= 70) return 'easy';
    if (ease >= 50) return 'mid';
    if (ease >= 30) return 'hard';
    return 'very-hard';
  }

  const highlighted = scored.map(({ text: s, ease }) => {
    const tier = sentenceTier(ease);
    const escaped = escapeHtml(s);
    return `<span class="sentence sentence--${tier}" title="Flesch ease: ${ease} — ${tierLabel(tier)}">${escaped}</span>`;
  }).join('');

  return `
    <div class="highlights-section">
      <div class="highlights-heading">Sentence Complexity</div>
      <div class="sentence-legend">
        <div class="sentence-legend__item">
          <span class="sentence-legend__dot" style="background:#4ecb8d"></span>Easy (70+)
        </div>
        <div class="sentence-legend__item">
          <span class="sentence-legend__dot" style="background:var(--accent)"></span>Standard (50–70)
        </div>
        <div class="sentence-legend__item">
          <span class="sentence-legend__dot" style="background:#ff8c5a"></span>Difficult (30–50)
        </div>
        <div class="sentence-legend__item">
          <span class="sentence-legend__dot" style="background:#b87bff"></span>Very hard (&lt;30)
        </div>
      </div>
      <div class="highlights-text">${highlighted}</div>
    </div>
  `;
}

// ── HELPERS ───────────────────────────────────
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function tierLabel(tier) {
  return { easy: 'Easy', mid: 'Standard', hard: 'Difficult', 'very-hard': 'Very hard' }[tier] || '';
}

function interpretEase(score) {
  if (score >= 90) return 'Very easy — readable by a 5th grader. Excellent for consumer docs.';
  if (score >= 70) return 'Easy — readable by a 6th grader. Good for most audiences.';
  if (score >= 60) return 'Standard — readable by a 7th–8th grader. Acceptable for tech docs.';
  if (score >= 50) return 'Fairly difficult — best for 10th+ grade readers.';
  if (score >= 30) return 'Difficult — college-level reading required.';
  return 'Very difficult — PhD-level. Consider simplifying significantly.';
}

function interpretGrade(grade) {
  if (grade <= 6)  return `Grade ${grade} — elementary level. Very accessible.`;
  if (grade <= 8)  return `Grade ${grade} — middle school. Good for general audiences.`;
  if (grade <= 12) return `Grade ${grade} — high school. Standard for technical writing.`;
  if (grade <= 16) return `Grade ${grade} — college level. May alienate non-expert readers.`;
  return `Grade ${grade} — post-graduate. Highly academic; simplify where possible.`;
}

function interpretSyllables(avg) {
  if (avg <= 1.3) return 'Very simple vocabulary — short, everyday words dominate.';
  if (avg <= 1.5) return 'Simple vocabulary. Easy to read for most audiences.';
  if (avg <= 1.8) return 'Moderate complexity. Typical for clear technical documentation.';
  if (avg <= 2.2) return 'Complex vocabulary. Consider replacing long words with shorter alternatives.';
  return 'Very complex vocabulary. Significant simplification recommended.';
}

function gradeLabel(grade) {
  if (grade <= 6)  return 'Elementary';
  if (grade <= 8)  return 'Middle Sch.';
  if (grade <= 12) return 'High School';
  if (grade <= 16) return 'College';
  return 'Post-grad';
}

// ── CLEAR ─────────────────────────────────────
function clearAll() {
  docInput.value = '';
  charCount.textContent = '0 words';
  resultsOutput.innerHTML = '';
  statsBar.dataset.state = 'empty';
  statsGrid.innerHTML = '';
  scoreBlock.innerHTML = '';
  emptyState.style.display = '';
  emptyState.setAttribute('aria-hidden', 'false');
  downloadBtn.disabled = true;
  downloadBtn.classList.remove('downloaded');
  docInput.focus();
}

// ── SAMPLE ────────────────────────────────────
function loadSample() {
  docInput.value = SAMPLE_TEXT;
  charCount.textContent = `${countWords(SAMPLE_TEXT)} words`;
  docInput.focus();
}

// ── EXPORT ────────────────────────────────────
function exportReport() {
  const text = docInput.value.trim();
  if (!text) return;

  const scores = analyzeReadability(text);
  const date = new Date().toISOString().split('T')[0];

  const report = [
    'READSCORE — READABILITY REPORT',
    '================================',
    `Generated: ${date}`,
    '',
    'RAW COUNTS',
    `  Words:              ${scores.wordCount}`,
    `  Sentences:          ${scores.sentenceCount}`,
    `  Syllables:          ${scores.syllableCount}`,
    '',
    'READABILITY SCORES',
    `  Flesch Reading Ease:     ${scores.fleschReadingEase} / 100  (higher = easier)`,
    `  FK Grade Level:          ${scores.fleschKincaidGradeLevel}  (US school grade)`,
    `  Avg Sentence Length:     ${scores.avgSentenceLength} words`,
    `  Avg Syllables / Word:    ${scores.avgSyllablesPerWord}`,
    `  Complex Word %:          ${scores.complexWordPercentage}%  (words with 3+ syllables)`,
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

  downloadBtn.classList.add('downloaded');
  setTimeout(() => downloadBtn.classList.remove('downloaded'), 2000);
}