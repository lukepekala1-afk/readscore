// ─────────────────────────────────────────────
//  ReadScore — Readability Analysis Module
// ─────────────────────────────────────────────

// ── PRIMITIVE COUNTERS ────────────────────────

/**
 * Count syllables in a single word using vowel-group counting.
 * Handles common English edge cases (silent e, diphthongs, etc.)
 */
function countSyllables(word) {
  word = word.toLowerCase().trim();

  // Remove non-alpha characters
  word = word.replace(/[^a-z]/g, "");

  if (word.length === 0) return 0;
  if (word.length <= 3) return 1;

  // Remove silent trailing 'e' (but not 'le', 'ee', etc.)
  word = word.replace(/(?<=[^aeiou])e$/, "");

  // Count vowel groups (consecutive vowels = 1 syllable)
  const vowelGroups = word.match(/[aeiouy]+/g);

  let count = vowelGroups ? vowelGroups.length : 1;

  // Edge: word ended up with 0 after stripping — floor at 1
  return Math.max(1, count);
}

/**
 * Count total words in text.
 * A word is any sequence of characters separated by whitespace.
 */
function countWords(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter((w) => w.length > 0).length;
}

/**
 * Count sentences in text.
 * Splits on . ! ? followed by whitespace or end-of-string.
 */
function countSentences(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  // Match sentence-ending punctuation
  const matches = trimmed.match(/[^.!?]*[.!?]+/g);
  if (!matches) return 1; // Treat unpunctuated text as 1 sentence

  return matches.filter((s) => s.trim().length > 0).length;
}

/**
 * Count total syllables across all words in text.
 */
function countSyllablesInText(text) {
  const words = text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  return words.reduce((total, word) => total + countSyllables(word), 0);
}

// ── READABILITY METRICS ───────────────────────

/**
 * Flesch Reading Ease Score (0–100).
 * Higher = easier to read.
 *   90–100 → 5th grade / very easy
 *   60–70  → 8th–9th grade / standard
 *   0–30   → College graduate / very difficult
 *
 * Formula: 206.835 − 1.015 × (words/sentences) − 84.6 × (syllables/words)
 */
function fleschReadingEase(text) {
  const words = countWords(text);
  const sentences = countSentences(text);
  const syllables = countSyllablesInText(text);

  if (words === 0 || sentences === 0) return 0;

  const score = 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words);

  // Clamp to 0–100 range
  return Math.min(100, Math.max(0, Math.round(score * 10) / 10));
}

/**
 * Flesch-Kincaid Grade Level.
 * Returns approximate US school grade level required to understand the text.
 *   4  → easy (4th grade)
 *   12 → high school
 *   16+ → college level
 *
 * Formula: 0.39 × (words/sentences) + 11.8 × (syllables/words) − 15.59
 */
function fleschKincaidGradeLevel(text) {
  const words = countWords(text);
  const sentences = countSentences(text);
  const syllables = countSyllablesInText(text);

  if (words === 0 || sentences === 0) return 0;

  const grade = 0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59;

  return Math.max(0, Math.round(grade * 10) / 10);
}

/**
 * Average number of words per sentence.
 */
function avgSentenceLength(text) {
  const words = countWords(text);
  const sentences = countSentences(text);

  if (sentences === 0) return 0;
  return Math.round((words / sentences) * 10) / 10;
}

/**
 * Average number of syllables per word.
 */
function avgSyllablesPerWord(text) {
  const words = countWords(text);
  const syllables = countSyllablesInText(text);

  if (words === 0) return 0;
  return Math.round((syllables / words) * 100) / 100;
}

/**
 * Percentage of words that are "complex" (3 or more syllables).
 * High complexity % → harder to read.
 */
function complexWordPercentage(text) {
  const wordList = text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);

  if (wordList.length === 0) return 0;

  const complexCount = wordList.filter((w) => countSyllables(w) >= 3).length;

  return Math.round((complexCount / wordList.length) * 1000) / 10; // 1 decimal place
}

// ── MAIN EXPORT FUNCTION ──────────────────────

/**
 * analyzeReadability(text)
 *
 * Runs all readability metrics on the provided text and returns
 * a single results object with every score.
 *
 * @param {string} text - The documentation text to analyze
 * @returns {object} - All readability scores and raw counts
 */
function analyzeReadability(text) {
  if (!text || text.trim().length === 0) {
    return {
      error: "No text provided",
      wordCount: 0,
      sentenceCount: 0,
      syllableCount: 0,
      fleschReadingEase: 0,
      fleschKincaidGradeLevel: 0,
      avgSentenceLength: 0,
      avgSyllablesPerWord: 0,
      complexWordPercentage: 0,
    };
  }

  const wordCount = countWords(text);
  const sentenceCount = countSentences(text);
  const syllableCount = countSyllablesInText(text);

  return {
    // Raw counts
    wordCount,
    sentenceCount,
    syllableCount,

    // Readability scores
    fleschReadingEase: fleschReadingEase(text),
    fleschKincaidGradeLevel: fleschKincaidGradeLevel(text),
    avgSentenceLength: avgSentenceLength(text),
    avgSyllablesPerWord: avgSyllablesPerWord(text),
    complexWordPercentage: complexWordPercentage(text),
  };
}
