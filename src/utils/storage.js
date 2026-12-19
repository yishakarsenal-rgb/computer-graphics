const STORAGE_KEY = 'cg_exit_exam_prep_v1';

const DEFAULT_STATE = {
  theme: 'dark',
  answers: {},      // { [questionId]: { correct: boolean, userAnswer: any, timestamp: number } }
  bookmarks: [],    // string[]
  examHistory: [],  // { id, label, chapterId, score, total, percentage, timeSpentSec, date }[]
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      answers: parsed.answers || {},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function resetAllProgress() {
  const current = loadState();
  const next = { ...DEFAULT_STATE, theme: current.theme };
  saveState(next);
  return next;
}

export function getChapterStats(chapter, state) {
  const total = chapter.questions.length;
  let answered = 0;
  let correct = 0;
  let missed = 0;

  for (const q of chapter.questions) {
    const rec = state.answers[q.id];
    if (rec) {
      answered++;
      if (rec.correct) correct++;
      else missed++;
    }
  }

  const completionPct = total > 0 ? Math.round((answered / total) * 100) : 0;
  const accuracyPct = answered > 0 ? Math.round((correct / answered) * 100) : 0;

  const chapterExams = state.examHistory.filter((e) => e.chapterId === chapter.id);
  const bestScore =
    chapterExams.length > 0 ? Math.max(...chapterExams.map((e) => e.percentage)) : null;

  let mastery = 'Not Started';
  if (answered > 0) {
    if (completionPct >= 80 && accuracyPct >= 85) mastery = 'Mastered';
    else if (accuracyPct >= 70) mastery = 'Proficient';
    else if (accuracyPct >= 50) mastery = 'Developing';
    else mastery = 'Needs Review';
  }

  return {
    total,
    answered,
    correct,
    missed,
    completionPct,
    accuracyPct,
    bestScore,
    mastery,
  };
}

export function getGlobalStats(chapters, state) {
  const allQuestions = chapters.flatMap((c) => c.questions);
  const totalQuestions = allQuestions.length;
  let totalAnswered = 0;
  let totalCorrect = 0;
  const topicMap = {};

  for (const q of allQuestions) {
    const rec = state.answers[q.id];
    if (rec) {
      totalAnswered++;
      if (rec.correct) totalCorrect++;
      const key = `Ch.${q.chapter}: ${q.topic}`;
      if (!topicMap[key]) topicMap[key] = { topic: q.topic, chapter: q.chapter, total: 0, correct: 0 };
      topicMap[key].total++;
      if (rec.correct) topicMap[key].correct++;
    }
  }

  const overallAccuracy =
    totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const weakTopics = Object.values(topicMap)
    .map((t) => ({ ...t, accuracy: Math.round((t.correct / t.total) * 100) }))
    .filter((t) => t.accuracy < 75)
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total)
    .slice(0, 5);

  return {
    totalQuestions,
    totalAnswered,
    totalCorrect,
    overallAccuracy,
    bookmarkCount: state.bookmarks.length,
    missedCount: totalAnswered - totalCorrect,
    weakTopics,
  };
}
