// 同类题：在现有题库里找与目标题最相似的题（同一知识点优先）
// 没有可用的同类题时返回空数组，由调用方提示「需要 AI 生成」

function overlap(a, b) {
  if (!a || !b) return 0;
  const setB = {};
  b.forEach(function (k) {
    setB[k] = true;
  });
  return a.filter(function (k) {
    return setB[k];
  }).length;
}

function score(question, candidate) {
  let s = 0;
  s += overlap(question.knowledge, candidate.knowledge) * 5;
  if (candidate.options.length === question.options.length) s += 2;
  if (candidate.answer && candidate.answer === question.answer) s += 1;
  if (candidate.type === question.type) s += 1;
  return s;
}

function findSimilar(question, all, limit) {
  if (!question) return [];
  return all
    .filter(function (q) {
      return q.id !== question.id;
    })
    .map(function (q) {
      return { q: q, s: score(question, q) };
    })
    .filter(function (item) {
      return item.s > 2;
    })
    .sort(function (a, b) {
      return b.s - a.s;
    })
    .slice(0, limit || 5)
    .map(function (item) {
      return item.q;
    });
}

module.exports = {
  findSimilar: findSimilar
};
