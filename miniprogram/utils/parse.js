// 把复制粘贴的题目文本解析成结构化的题目对象
// 支持格式示例：
// 1. 下列函数中，在区间(0,+∞)上单调递增的是（ ）
// A. y = x^2
// B. y = 1/x
// 答案：A
// 解析：xxxx
// 知识点：函数单调性
// 多题之间用 --- 分隔，或直接以 1. 2. 3. 开头

const OPTION_RE = /^([A-Ha-h])\s*[.、．)）:：]\s*(.+)$/;
const ANSWER_RE = /^(?:正确答案|参考答案|答案)\s*[:：]?\s*(.*)$/;
const ANALYSIS_RE = /^(?:解析|详解|分析|思路)\s*[:：]?\s*(.*)$/;
const KNOWLEDGE_RE = /^(?:知识点|考点|章节|专题)\s*[:：]?\s*(.*)$/;
const NUMBER_RE = /^\s*(\d+)\s*[.、．)）]\s*/;

function splitBlocks(text) {
  const normalized = text.replace(/\r\n/g, "\n").trim();
  let blocks = normalized.split(/\n\s*[-—=_]{3,}\s*\n/);
  if (blocks.length > 1) return blocks;

  // 没有分隔线时，尝试按题号切分
  const lines = normalized.split("\n");
  const result = [];
  let current = [];
  let started = false;
  lines.forEach(function (line) {
    const isNumberStart = NUMBER_RE.test(line) && /[?？]|（\s*）|\(\s*\)/.test(line);
    if (isNumberStart && started && current.length) {
      result.push(current.join("\n"));
      current = [];
    }
    if (isNumberStart) started = true;
    current.push(line);
  });
  if (current.length) result.push(current.join("\n"));
  return result.length > 1 ? result : [normalized];
}

function parseAnswer(raw) {
  const str = (raw || "").trim();
  if (!str) return "";
  const letters = str.toUpperCase().match(/[A-H]/g);
  if (letters && letters.length && str.replace(/[A-Ha-h\s,，、]/g, "").length <= 2) {
    return letters.join("");
  }
  return str;
}

function parseBlock(block) {
  const lines = block
    .split("\n")
    .map(function (l) {
      return l.trim();
    })
    .filter(function (l) {
      return l.length > 0;
    });

  const stemLines = [];
  const options = [];
  let answer = "";
  let analysis = "";
  const knowledge = [];
  let section = "stem";

  lines.forEach(function (line) {
    const optMatch = line.match(OPTION_RE);
    const ansMatch = line.match(ANSWER_RE);
    const anaMatch = line.match(ANALYSIS_RE);
    const knoMatch = line.match(KNOWLEDGE_RE);

    if (knoMatch) {
      const value = (knoMatch[1] || "").trim();
      if (value) {
        value.split(/[,，、;；\s]+/).forEach(function (k) {
          if (k) knowledge.push(k);
        });
      }
      section = "knowledge";
      return;
    }
    if (ansMatch) {
      answer = parseAnswer(ansMatch[1]);
      section = "answer";
      return;
    }
    if (anaMatch) {
      analysis = (anaMatch[1] || "").trim();
      section = "analysis";
      return;
    }
    if (optMatch) {
      options.push({ key: optMatch[1].toUpperCase(), text: optMatch[2].trim() });
      section = "options";
      return;
    }
    if (section === "analysis") {
      analysis += (analysis ? "\n" : "") + line;
      return;
    }
    if (section === "stem" || section === "options") {
      stemLines.push(line);
    }
  });

  let stem = stemLines.join(" ").replace(NUMBER_RE, "").trim();
  if (!stem) return null;

  return {
    stem: stem,
    options: options,
    answer: answer,
    analysis: analysis,
    knowledge: knowledge
  };
}

function parseQuestions(text) {
  if (!text || !text.trim()) return [];
  return splitBlocks(text)
    .map(parseBlock)
    .filter(function (q) {
      return q && q.stem;
    });
}

module.exports = {
  parseQuestions: parseQuestions
};
