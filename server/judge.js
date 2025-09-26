function normalizeAnswer(a) {
  if (a === null || a === undefined) return a;
  if (Array.isArray(a)) return a.map(x => String(x).trim().toLowerCase()).sort();
  return String(a).trim().toLowerCase();
}

function grade(question, userAnswer) {
  const correct = (() => {
    if (!question.answer) return false;
    const qAns = question.answer;
    const na = normalizeAnswer(userAnswer);
    const nq = normalizeAnswer(qAns);
    if (Array.isArray(nq)) {
      if (!Array.isArray(na)) return false;
      // exact match set
      return JSON.stringify(nq) === JSON.stringify(na);
    }
    return nq === na;
  })();
  return { correct };
}

module.exports = { grade };
