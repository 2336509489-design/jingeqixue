const QUESTIONS_KEY = "kmb_questions";
const RECORDS_KEY = "kmb_records";

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function getQuestions() {
  return wx.getStorageSync(QUESTIONS_KEY) || [];
}

function saveQuestions(list) {
  wx.setStorageSync(QUESTIONS_KEY, list);
  return list;
}

// 去重：题干完全一致视为同一题
function addQuestions(list) {
  const all = getQuestions();
  const seen = {};
  all.forEach(function (q) {
    seen[q.stem.trim()] = true;
  });
  let added = 0;
  let skipped = 0;
  list.forEach(function (q) {
    const key = (q.stem || "").trim();
    if (!key || seen[key]) {
      skipped += 1;
      return;
    }
    seen[key] = true;
    all.unshift({
      id: uid(),
      stem: q.stem.trim(),
      options: q.options || [],
      answer: q.answer || "",
      analysis: q.analysis || "",
      knowledge: q.knowledge || [],
      type: q.options && q.options.length ? "single" : "text",
      wrongCount: 0,
      rightCount: 0,
      streak: 0,
      mastered: false,
      createdAt: Date.now(),
      source: q.source || "手动导入"
    });
    added += 1;
  });
  saveQuestions(all);
  return { added: added, skipped: skipped };
}

function getQuestion(id) {
  return getQuestions().filter(function (q) {
    return q.id === id;
  })[0] || null;
}

function updateQuestion(id, patch) {
  const all = getQuestions();
  for (let i = 0; i < all.length; i += 1) {
    if (all[i].id === id) {
      all[i] = Object.assign({}, all[i], patch);
      break;
    }
  }
  return saveQuestions(all);
}

function removeQuestion(id) {
  const all = getQuestions().filter(function (q) {
    return q.id !== id;
  });
  return saveQuestions(all);
}

function getRecords() {
  return wx.getStorageSync(RECORDS_KEY) || [];
}

// 记录一次作答，同时更新题目的错误次数 / 连对次数 / 是否掌握
function recordAnswer(params) {
  const records = getRecords();
  records.unshift({
    id: uid(),
    questionId: params.questionId,
    correct: !!params.correct,
    at: Date.now()
  });
  wx.setStorageSync(RECORDS_KEY, records.slice(0, 500));

  const q = getQuestion(params.questionId);
  if (!q) return;
  const patch = {};
  if (params.correct) {
    patch.rightCount = (q.rightCount || 0) + 1;
    patch.streak = (q.streak || 0) + 1;
    // 连续答对 2 次视为掌握
    patch.mastered = patch.streak >= 2;
  } else {
    patch.wrongCount = (q.wrongCount || 0) + 1;
    patch.streak = 0;
    patch.mastered = false;
  }
  updateQuestion(q.id, patch);
}

function stats() {
  const all = getQuestions();
  const records = getRecords();
  const todayStart = new Date().setHours(0, 0, 0, 0);
  const todayRecords = records.filter(function (r) {
    return r.at >= todayStart;
  });
  const todayCorrect = todayRecords.filter(function (r) {
    return r.correct;
  }).length;

  return {
    total: all.length,
    wrong: all.filter(function (q) {
      return q.wrongCount > 0 && !q.mastered;
    }).length,
    mastered: all.filter(function (q) {
      return q.mastered;
    }).length,
    todayCount: todayRecords.length,
    todayAccuracy: todayRecords.length
      ? Math.round((todayCorrect / todayRecords.length) * 100)
      : 0
  };
}

// 待复习：错过且未掌握，按错误次数多的在前
function wrongList() {
  return getQuestions()
    .filter(function (q) {
      return q.wrongCount > 0 && !q.mastered;
    })
    .sort(function (a, b) {
      return b.wrongCount - a.wrongCount;
    });
}

function clearAll() {
  wx.removeStorageSync(QUESTIONS_KEY);
  wx.removeStorageSync(RECORDS_KEY);
}

module.exports = {
  getQuestions: getQuestions,
  addQuestions: addQuestions,
  getQuestion: getQuestion,
  updateQuestion: updateQuestion,
  removeQuestion: removeQuestion,
  recordAnswer: recordAnswer,
  stats: stats,
  wrongList: wrongList,
  clearAll: clearAll
};
