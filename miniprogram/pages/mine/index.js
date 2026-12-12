const store = require("../../utils/store");
const config = require("../../config");

Page({
  data: {
    stats: { total: 0, wrong: 0, mastered: 0, todayCount: 0, todayAccuracy: 0 },
    envId: "",
    envFrom: "",
    appName: config.appName,
    version: config.version
  },

  onShow() {
    this.setData({
      stats: store.stats(),
      envId: getApp().globalData.envId || "",
      envFrom: getApp().globalData.envId ? "已配置" : "未配置"
    });
  },

  onEnvInput(e) {
    this.setData({ envId: e.detail.value.trim() });
  },

  saveEnv() {
    const envId = this.data.envId;
    if (!envId) {
      wx.showToast({ title: "请填写环境 ID", icon: "none" });
      return;
    }
    getApp().setEnvId(envId);
    wx.showToast({ title: "已保存，重启小程序生效", icon: "none" });
    this.setData({ envFrom: "已配置" });
  },

  clearAll() {
    const that = this;
    wx.showModal({
      title: "清空本地数据",
      content: "题库和练习记录都会删除，无法恢复。",
      success(res) {
        if (res.confirm) {
          store.clearAll();
          that.setData({ stats: store.stats() });
          wx.showToast({ title: "已清空", icon: "none" });
        }
      }
    });
  }
});
