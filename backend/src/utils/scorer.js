

/**
 * Scoring function:
 * - Accepts drill (with questions -> each has keywords array)
 * - Accepts answers array (strings)
 * - For each question, score = number of keywords matched (case-insensitively).
 * - Optionally, normalize to percentage or total points.
 *
 * Returns:
 * {
 *   totalScore: Number,
 *   perQuestion: [{ matchedKeywords: [...], score }]
 * }
 */
function scoreAttempt(drill, answers) {
  const perQuestion = [];
  let totalScore = 0;

  const questions = (drill.questions || []).map(q => ({
    text: q.text,
    keywords: (q.keywords || []).map(k => k.trim()).filter(Boolean)
  }));

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const ans = (answers && answers[i]) ? String(answers[i]) : '';
    const ansLower = ans.toLowerCase();

    const matched = [];
    for (const kw of q.keywords) {
      // match as substring, case-insensitive
      if (ansLower.includes(kw.toLowerCase())) matched.push(kw);
    }
    const score = matched.length; // raw points = number of matched keywords
    perQuestion.push({ questionIndex: i, matchedKeywords: matched, score });
    totalScore += score;
  }

  return { totalScore, perQuestion };
}

module.exports = { scoreAttempt };
