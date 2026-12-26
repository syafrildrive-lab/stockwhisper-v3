import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  otherSymbolChart,
  securityOtherValues
} from "./chunk-CQA4RIRQ.js";
import {
  mintickOf,
  symbolBarsOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/moving-averages-as-support-resistance-mtf.ts
import {
  ta,
  Series,
  math,
  str,
  timeframe,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  matype: "SMA",
  malen1: 50,
  malen2: 100,
  malen3: 150,
  malen4: 200,
  tf1: "240",
  tf2: "D",
  usecurrenttf: true,
  labelloc: "Right",
  linstyleu: "Dashed",
  resistancecolor: "#FF5252",
  supportcolor: "#00E676",
  showma: false,
  showmatf: "D",
  showmalen: 200
};
var inputConfig = [
  { id: "matype", type: "string", title: "Moving Average Type", defval: "SMA", options: ["SMA", "EMA"] },
  { id: "malen1", type: "int", title: "Moving Average 1 length", defval: 50 },
  { id: "malen2", type: "int", title: "Moving Average 2 length", defval: 100 },
  { id: "malen3", type: "int", title: "Moving Average 3 length", defval: 150 },
  { id: "malen4", type: "int", title: "Moving Average 4 length", defval: 200 },
  { id: "tf1", type: "timeframe", title: "Higher Time Frame 1", defval: "240" },
  { id: "tf2", type: "timeframe", title: "Higher Time Frame 2", defval: "D" },
  { id: "usecurrenttf", type: "bool", title: "Use Also Current Time Frame", defval: true },
  { id: "labelloc", type: "string", title: "Label Location", defval: "Right", options: ["Left", "Right"] },
  { id: "linstyleu", type: "string", title: "S/R Line Style", defval: "Dashed", options: ["Solid", "Dashed", "Dotted"] },
  { id: "resistancecolor", type: "color", title: "Resistance Color", defval: "#FF5252" },
  { id: "supportcolor", type: "color", title: "Support Color", defval: "#00E676" },
  { id: "showma", type: "bool", title: "Show MA", defval: false, inline: "sma" },
  { id: "showmatf", type: "timeframe", title: "", defval: "D", inline: "sma" },
  { id: "showmalen", type: "int", title: "", defval: 200, min: 2, inline: "sma" }
];
var BLUE = "#2196F3";
var RED = "#FF5252";
var LIME = "#00E676";
var BLACK = "#363A45";
var GRAY = "#787B86";
var plotConfig = [
  { id: "plot0", title: "Plot", color: BLUE, lineWidth: 2 }
];
var alertConditions = [
  { id: "alert0", title: "Resistance Broken", message: "Resistance Broken" },
  { id: "alert1", title: "Support Broken", message: "Support Broken" },
  { id: "alert2", title: "Resistance or Support Broken", message: "Resistance or Support Broken" }
];
var drawingKinds = ["line", "label"];
var metadata = {
  title: "Moving Averages as Support Resistance MTF",
  shortTitle: "MtfMaSR",
  overlay: true
};
var EPS = 1e-10;
function isLower(tf, chartTf) {
  return tf.trim() !== "" && chartTf !== "" && timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf);
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const chartTf = chartTimeframe([], chart);
  const tfs = [.../* @__PURE__ */ new Set([cfg.showmatf, cfg.tf1, cfg.tf2])].filter((tf) => isLower(tf, chartTf));
  return tfs.map((tf) => ({ symbol: tickeridOf(chart), timeframe: tf }));
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const mintick = mintickOf(chart);
  const chartTf = n > 0 ? chartTimeframe(bars, chart) || "1D" : "1D";
  const period = chartTf.replace(/^1([DWM])$/, "$1");
  const linestyle = cfg.linstyleu === "Solid" ? "solid" : cfg.linstyleu === "Dashed" ? "dashed" : "dotted";
  const ma = (src, len) => {
    const s = Series.fromArray(src.map(() => ({})), src);
    return (cfg.matype === "SMA" ? ta.sma(s, len) : ta.ema(s, len)).toArray().map((v) => v == null ? NaN : v);
  };
  const closes = bars.map((b) => b.close);
  const htfCache = /* @__PURE__ */ new Map();
  const htfSource = (tf) => {
    let s = htfCache.get(tf);
    if (s)
      return s;
    if (tf.trim() === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf)) {
      s = { closes, value: (m) => m.map((_v, i) => i > 0 ? m[i - 1] : NaN) };
    } else if (isLower(tf, chartTf)) {
      const [ltf] = symbolBarsOf([{ symbol: tickeridOf(chart), timeframe: tf }], chart);
      const merge = otherSymbolChart(bars, chart);
      s = {
        closes: ltf.map((b) => b.close),
        value: (m) => securityOtherValues(bars, ltf, tf, m.map((_v, j) => j > 0 ? m[j - 1] : NaN), merge, {
          lookahead: true,
          other: { timezone: chart?.timezone, session: chart?.session }
        })
      };
    } else {
      const { htf, group } = higherTimeframeBars(bars, tf, chart);
      s = { closes: htf.map((b) => b.close), value: (m) => group.map((g) => g > 0 ? m[g - 1] : NaN) };
    }
    htfCache.set(tf, s);
    return s;
  };
  const maHtf = (tf, len) => {
    if (n === 0)
      return [];
    const s = htfSource(tf);
    return s.value(ma(s.closes, len));
  };
  const lens = [cfg.malen1, cfg.malen2, cfg.malen3, cfg.malen4];
  const cusMa = maHtf(cfg.showmatf, cfg.showmalen);
  const series = [
    ...lens.map((len) => ma(closes, len)),
    ...lens.map((len) => maHtf(cfg.tf1, len)),
    ...lens.map((len) => maHtf(cfg.tf2, len))
  ];
  const getText = (level, x) => {
    const male = String(lens[x % 4]);
    const tf = x < 4 ? period : x >= 4 && x <= 7 ? cfg.tf1 : cfg.tf2;
    return `${cfg.matype} : ${male}
Timeframe: ${tf}
Level: ${str.tostring(math.round_to_mintick(level, mintick))}`;
  };
  resetDrawings();
  let resistanceline;
  let supportline;
  let resistancelabel;
  let supportlabel;
  let brokenline;
  const resFlags = [];
  const supFlags = [];
  const anyFlags = [];
  let prevHigher = NaN;
  let prevHigherIndex = NaN;
  let prevLower = NaN;
  let prevLowerIndex = NaN;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1, n - 1);
    const b = bars[i];
    const top = Math.max(b.open, b.close);
    const bot = Math.min(b.open, b.close);
    let minHigher = NaN;
    let minHigherIndex = NaN;
    let maxLower = NaN;
    let maxLowerIndex = NaN;
    for (let x = cfg.usecurrenttf ? 0 : 4; x <= 11; x++) {
      const v = series[x][i];
      if (Number.isNaN(v))
        continue;
      if (!(top - v > EPS)) {
        if (Number.isNaN(minHigher) || minHigher - v > EPS) {
          minHigher = v;
          minHigherIndex = x;
        }
      }
      if (!(v - bot > EPS)) {
        if (Number.isNaN(maxLower) || v - maxLower > EPS) {
          maxLower = v;
          maxLowerIndex = x;
        }
      }
    }
    if (resistanceline)
      line.delete(resistanceline);
    if (supportline)
      line.delete(supportline);
    if (resistancelabel)
      label.delete(resistancelabel);
    if (supportlabel)
      label.delete(supportlabel);
    const labelX = cfg.labelloc === "Left" ? i - 50 : i + 20;
    if (!Number.isNaN(minHigher)) {
      resistanceline = line.new(i, minHigher, i - 1, minHigher, "bar_index", "both", cfg.resistancecolor, linestyle, 2);
      resistancelabel = label.new(
        labelX,
        minHigher,
        getText(minHigher, minHigherIndex),
        "bar_index",
        "price",
        RED,
        "label_down",
        "#FFFFFF"
      );
    }
    if (!Number.isNaN(maxLower)) {
      supportline = line.new(i, maxLower, i - 1, maxLower, "bar_index", "both", cfg.supportcolor, linestyle, 2);
      supportlabel = label.new(
        labelX,
        maxLower,
        getText(maxLower, maxLowerIndex),
        "bar_index",
        "price",
        LIME,
        "label_up",
        BLACK
      );
    }
    const resistancebroken = !Number.isNaN(prevHigher) && b.close - prevHigher > EPS && (Number.isNaN(minHigherIndex) ? -1 : minHigherIndex) !== prevHigherIndex;
    const supportbroken = !Number.isNaN(prevLower) && prevLower - b.close > EPS && (Number.isNaN(maxLowerIndex) ? -1 : maxLowerIndex) !== prevLowerIndex;
    if (brokenline)
      line.delete(brokenline);
    if (resistancebroken || supportbroken) {
      const lev = resistancebroken ? prevHigher : prevLower;
      brokenline = line.new(i, lev, i - 1, lev, "bar_index", "both", GRAY, linestyle, 1);
    }
    resFlags.push(resistancebroken);
    supFlags.push(supportbroken);
    anyFlags.push(resistancebroken || supportbroken);
    prevHigher = minHigher;
    prevHigherIndex = minHigherIndex;
    prevLower = maxLower;
    prevLowerIndex = maxLowerIndex;
  }
  setDrawingBar(null);
  const plot0 = bars.map((b, i) => {
    const v = cfg.showma ? cusMa[i] : NaN;
    return cfg.showma ? { time: b.time, value: v, color: BLUE } : { time: b.time, value: NaN };
  });
  const ms = n > 0 && bars[0].time >= 1e12;
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    ...drawingOutputs(bars, ms ? "ms" : "s"),
    alerts: alertStates(alertConditions, bars, [resFlags, supFlags, anyFlags])
  };
}
var MovingAveragesAsSupportResistanceMtf = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  drawingKinds,
  requiredSymbols
};
export {
  MovingAveragesAsSupportResistanceMtf,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
