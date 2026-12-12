const config = require("./config");

App({
  globalData: {
    envId: "",
    cloudReady: false
  },

  onLaunch() {
    this.initCloud();
  },

  // 初始化云开发：优先用本地保存的环境 ID，其次用 config.js 里的
  initCloud() {
    const stored = wx.getStorageSync("envId") || "";
    const envId = (stored || config.envId || "").trim();
    this.globalData.envId = envId;

    if (!wx.cloud) {
      console.error("请使用 2.2.3 或以上的基础库以使用云能力");
      this.globalData.cloudReady = false;
      return;
    }
    if (!envId) {
      // 未配置环境时不初始化，避免每次云调用都报错
      this.globalData.cloudReady = false;
      return;
    }
    try {
      wx.cloud.init({ env: envId, traceUser: true });
      this.globalData.cloudReady = true;
    } catch (err) {
      console.error("云开发初始化失败", err);
      this.globalData.cloudReady = false;
    }
  },

  // 设置页保存环境 ID 后调用
  setEnvId(envId) {
    wx.setStorageSync("envId", (envId || "").trim());
    this.initCloud();
    return this.globalData.cloudReady;
  }
});
