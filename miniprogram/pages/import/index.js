const parse = require("../../utils/parse");
const store = require("../../utils/store");

const DEMO = [
  "1. 下列函数中，在区间(0,+∞)上单调递增的是（ ）",
  "A. y = -x",
  "B. y = x²",
  "C. y = 1/x",
  "D. y = 2 - x",
  "答案：B",
  "解析：y=x² 在 (0,+∞) 上导数 2x>0，故单调递增。",
  "知识点：函数单调性 二次函数"
].join("\n");

Page({
  data: {
    text: "",
    preview: [],
    saved: false
  },

  onInput(e) {
    this.setData({ text: e.detail.value, preview: [], saved: false });
  },

  fillDemo() {
    this.setData({ text: DEMO, preview: [], saved: false });
  },

  doParse() {
    const list = parse.parseQuestions(this.data.text);
    if (!list.length) {
      wx.showToast({ title: "没解析出题目", icon: "none" });
      return;
    }
    this.setData({ preview: list, saved: false });
  },

  save() {
    const list = this.data.preview.length
      ? this.data.preview
      : parse.parseQuestions(this.data.text);
    if (!list.length) {
      wx.showToast({ title: "没有可保存的题目", icon: "none" });
      return;
    }
    const result = store.addQuestions(list);
    this.setData({ saved: true });
    wx.showToast({
      title: "已保存 " + result.added + " 题" + (result.skipped ? "，跳过重复 " + result.skipped : ""),
      icon: "none"
    });
    setTimeout(function () {
      wx.navigateBack();
    }, 900);
  },

  chooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ["image"],
      success: () => {
        wx.showToast({ title: "图片识别待接入", icon: "none" });
      }
    });
  }
});
