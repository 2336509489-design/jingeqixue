const store = require("../../utils/store");
const similar = require("../../utils/similar");

const REVIEW_SIZE = 10;

Page({
  data: {
    queue: [],
    index: 0,
    current: null,
    selected: "",
    submitted: false,
    isCorrect: false,
    progress: 0,
    total: 0,
    hasOptions: true,
    results: []
  },

  onLoad(options) {
    let queue = [];
    if (options.id) {
      const q = store.getQuestion(options.id);
      if (q) {
        queue = [q].concat(similar.findSimilar(q, store.getQuestions(), 3));
      }
    } else {
      queue = store.wrongList().slice(0, REVIEW_SIZE);
    }
    if (!queue.length) {
      wx.showToast({ title: "没有可练习的题", icon: "none" });
      setTimeout(function () {
        wx.navigateBack();
      }, 800);
      return;
    }
    this.setData({ queue: queue, total: queue.length, results: [] });
    this.render(0);
  },

  render(i) {
    const q = this.data.queue[i];
    this.setData({
      index: i,
      current: q,
      selected: "",
      submitted: false,
      isCorrect: false,
      hasOptions: !!(q && q.options && q.options.length),
      progress: i + 1
    });
  },

  choose(e) {
    if (this.data.submitted) return;
    this.setData({ selected: e.currentTarget.dataset.key });
  },

  submit() {
    if (this.data.submitted) return;
    const q = this.data.current;
    if (this.data.hasOptions && !this.data.selected) {
      wx.showToast({ title: "先选一个答案", icon: "none" });
      return;
    }
    if (!this.data.hasOptions) {
      // 主观题交给用户自评
      wx.showToast({ title: "请选择做对或做错", icon: "none" });
      return;
    }
    const correct = this.data.selected === (q.answer || "").toUpperCase();
    this.grade(correct);
  },

  selfJudge(e) {
    if (this.data.submitted) return;
    this.grade(e.currentTarget.dataset.correct === "1");
  },

  grade(correct) {
    const q = this.data.current;
    store.recordAnswer({ questionId: q.id, correct: correct });
    const results = this.data.results.concat([
      {
        stem: q.stem,
        answer: q.answer,
        selected: this.data.selected,
        correct: correct
      }
    ]);
    this.setData({ submitted: true, isCorrect: correct, results: results });
  },

  next() {
    const nextIndex = this.data.index + 1;
    if (nextIndex >= this.data.queue.length) {
      this.finish();
      return;
    }
    this.render(nextIndex);
  },

  finish() {
    const correctCount = this.data.results.filter(function (r) {
      return r.correct;
    }).length;
    wx.setStorageSync("kmb_last_session", {
      total: this.data.results.length,
      correct: correctCount,
      results: this.data.results
    });
    wx.redirectTo({ url: "/pages/result/index" });
  }
});
