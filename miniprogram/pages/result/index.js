Page({
  data: {
    total: 0,
    correct: 0,
    acc: 0,
    results: []
  },

  onLoad() {
    const s = wx.getStorageSync("kmb_last_session") || { total: 0, correct: 0, results: [] };
    const total = s.total || 0;
    const correct = s.correct || 0;
    this.setData({
      total: total,
      correct: correct,
      acc: total ? Math.round((correct / total) * 100) : 0,
      results: s.results || []
    });
  },

  again() {
    wx.redirectTo({ url: "/pages/practice/index?mode=review" });
  },

  goBank() {
    wx.reLaunch({ url: "/pages/bank/index" });
  },

  goHome() {
    wx.reLaunch({ url: "/pages/index/index" });
  }
});
