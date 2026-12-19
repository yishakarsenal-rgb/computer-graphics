export function normalizeAnswer(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .trim()
    .toLowerCase()
    .replace(/−/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/[°]/g, '')
    .replace(/\.$/, '');
}

export function checkQuestionAnswer(question, userAnswer) {
  if (userAnswer === null || userAnswer === undefined || userAnswer === '') {
    return false;
  }

  if (question.type === 'tf') {
    return Boolean(userAnswer) === Boolean(question.answer);
  }

  if (question.type === 'mcq') {
    return Number(userAnswer) === Number(question.answer);
  }

  // fill or calc
  const normUser = normalizeAnswer(userAnswer);
  if (!normUser) return false;

  const candidates = [
    question.answer,
    ...(Array.isArray(question.acceptedAnswers) ? question.acceptedAnswers : []),
  ];

  for (const cand of candidates) {
    const normCand = normalizeAnswer(cand);
    if (normUser === normCand) return true;
    // Also check without spaces for tuples/expressions like "(0.6, 0.8, 0)" vs "(0.6,0.8,0)"
    if (normUser.replace(/\s+/g, '') === normCand.replace(/\s+/g, '')) return true;
  }

  // Numeric fallback if both parse to clean finite numbers
  const numUser = Number(normUser.replace(/,/g, ''));
  const numAns = Number(normalizeAnswer(question.answer).replace(/,/g, ''));
  if (Number.isFinite(numUser) && Number.isFinite(numAns) && normUser !== '') {
    if (Math.abs(numUser - numAns) <= 0.01) return true;
  }

  return false;
}
