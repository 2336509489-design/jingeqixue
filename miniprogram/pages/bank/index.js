const store = require("../../utils/store");

Page({
  data: {
    tab: "all",
    list: []
  },

  onShow() {
    this.load();
  },

  load() {
    const all = store.getQuestions();
    let list = all;
    if (this.data.tab === "wrong") {
      list = all.filter(function (q) {
        return q.wrongCount > 0 && !q.mastered;
      });
    } else if (this.data.tab === "mastered") {
      list = all.filter(function (q) {
        return q.mastered;
      });
    }
    this.setData({ list: list });
  },

  switchTab(e) {
    this.setData({ tab: e.currentTarget.dataset.tab }, this.load);
  },

  openItem(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: "/pages/practice/index?id=" + id });
  },

  onLongPress(e) {
    const id = e.currentTarget.dataset.id;
    const that = this;
    wx.showActionSheet({
      itemList: ["删除这道题"],
      success(res) {
        if (res.tapIndex === 0) {
          store.removeQuestion(id);
          that.load();
          wx.showToast({ title: "已删除", icon: "none" });
        }
      }
    });
  },

  goImport() {
    wx.navigateTo({ url: "/pages/import/index" });
  }
});
