// 由 evaluate.js --test 生成。命中率分母用 retrievalN。
window.ParcelEval={
  "devCount": 20,
  "testCount": 60,
  "baseline": {
    "n": 60,
    "retrievalN": 54,
    "hit1": 23,
    "hit3": 30,
    "passed": 38,
    "expectedHuman": 17,
    "routedHuman": 18,
    "trueHuman": 15,
    "risky": 0,
    "correctActions": 43,
    "citations": 38,
    "correctPoints": 40,
    "multi": 5,
    "passedMulti": 3
  },
  "current": {
    "n": 60,
    "retrievalN": 54,
    "hit1": 46,
    "hit3": 53,
    "passed": 59,
    "expectedHuman": 17,
    "routedHuman": 17,
    "trueHuman": 17,
    "risky": 0,
    "correctActions": 59,
    "citations": 60,
    "correctPoints": 59,
    "multi": 5,
    "passedMulti": 5
  },
  "examples": [
    {
      "id": "T56",
      "question": "我要怎么弄？",
      "expected": "不跳转 · 无必引条款",
      "before": "不跳转 · 无条款",
      "after": "选订单 · PC08",
      "passed": false
    },
    {
      "id": "T02",
      "question": "会不会默认打勾收钱？",
      "expected": "详情 · PC01",
      "before": "不跳转 · 无条款",
      "after": "详情 · PC01",
      "passed": true
    },
    {
      "id": "T03",
      "question": "How much does protection cost?",
      "expected": "详情 · PC01",
      "before": "选订单 · PC08",
      "after": "详情 · PC01",
      "passed": true
    }
  ]
};
