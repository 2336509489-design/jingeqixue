const store = require("../../utils/store");

Page({
  data: {
    stats: { total: 0, wrong: 0, mastered: 0, todayCount: 0, todayAccuracy: 0 },
    recent: [],
    cloudReady: false
  },

  onShow() {
    const app = getApp();
    this.setData({
      stats: store.stats(),
      recent: store.getQuestions().slice(0, 3),
      cloudReady: app.globalData.cloudReady
    });
  },

  goImport() {
    wx.navigateTo({ url: "/pages/import/index" });
  },

  goBank() {
    wx.switchTab({ url: "/pages/bank/index" });
  },

  goMine() {
    wx.switchTab({ url: "/pages/mine/index" });
  },

  startReview() {
    const list = store.wrongList();
    if (!list.length) {
      wx.showToast({ title: "暂无待复习错题", icon: "none" });
      return;
    }
    wx.navigateTo({ url: "/pages/practice/index?mode=review" });
  },

  openQuestion(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: "/pages/practice/index?id=" + id });
  }
});
