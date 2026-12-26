import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/imbalance-detector.ts
import { taStep, color, str, barTime } from "oakscriptjs";
var defaultInputs = {
  showFvg: true,
  bullFvgCss: "#2157f3",
  bearFvgCss: "#ff1100",
  fvgUseWidth: false,
  fvgGapWidth: 0,
  fvgMethod: "Points",
  fvgExtend: 0,
  showOg: true,
  bullOgCss: "#2157f3",
  bearOgCss: "#ff1100",
  ogUseWidth: false,
  ogGapWidth: 0,
  ogMethod: "Points",
  ogExtend: 0,
  showVi: true,
  bullViCss: "#2157f3",
  bearViCss: "#ff1100",
  viUseWidth: false,
  viGapWidth: 0,
  viMethod: "Points",
  viExtend: 5,
  showDash: false,
  dashLoc: "Bottom Right",
  textSize: "Tiny"
};
var METHODS = ["Points", "%", "ATR"];
var GF = "Fair Value Gaps";
var GO = "Opening Gaps";
var GV = "Volume Imbalance";
var GD = "Dashboard";
var inputConfig = [
  { id: "showFvg", type: "bool", title: "Fair Value Gaps (FVG)", defval: true, inline: "fvg_css", group: GF },
  { id: "bullFvgCss", type: "color", title: "", defval: "#2157f3", inline: "fvg_css", group: GF },
  { id: "bearFvgCss", type: "color", title: "", defval: "#ff1100", inline: "fvg_css", group: GF },
  { id: "fvgUseWidth", type: "bool", title: "Min Width", defval: false, inline: "fvg_width", group: GF },
  { id: "fvgGapWidth", type: "float", title: "", defval: 0, inline: "fvg_width", group: GF },
  { id: "fvgMethod", type: "string", title: "", defval: "Points", options: METHODS, inline: "fvg_width", group: GF },
  { id: "fvgExtend", type: "int", title: "Extend FVG", defval: 0, min: 0, group: GF },
  { id: "showOg", type: "bool", title: "Show Opening Gaps (OG)", defval: true, inline: "og_css", group: GO },
  { id: "bullOgCss", type: "color", title: "", defval: "#2157f3", inline: "og_css", group: GO },
  { id: "bearOgCss", type: "color", title: "", defval: "#ff1100", inline: "og_css", group: GO },
  { id: "ogUseWidth", type: "bool", title: "Min Width", defval: false, inline: "og_width", group: GO },
  { id: "ogGapWidth", type: "float", title: "", defval: 0, inline: "og_width", group: GO },
  { id: "ogMethod", type: "string", title: "", defval: "Points", options: METHODS, inline: "og_width", group: GO },
  { id: "ogExtend", type: "int", title: "Extend OG", defval: 0, min: 0, group: GO },
  { id: "showVi", type: "bool", title: "Show Volume Imbalances (VI)", defval: true, inline: "vi_css", group: GV },
  { id: "bullViCss", type: "color", title: "", defval: "#2157f3", inline: "vi_css", group: GV },
  { id: "bearViCss", type: "color", title: "", defval: "#ff1100", inline: "vi_css", group: GV },
  { id: "viUseWidth", type: "bool", title: "Min Width", defval: false, inline: "vi_width", group: GV },
  { id: "viGapWidth", type: "float", title: "", defval: 0, inline: "vi_width", group: GV },
  { id: "viMethod", type: "string", title: "", defval: "Points", options: METHODS, inline: "vi_width", group: GV },
  { id: "viExtend", type: "int", title: "Extend VI", defval: 5, min: 0, group: GV },
  { id: "showDash", type: "bool", title: "Show Dashboard", defval: false, group: GD },
  { id: "dashLoc", type: "string", title: "Dashboard Location", defval: "Bottom Right", options: ["Top Right", "Bottom Right", "Bottom Left"], group: GD },
  { id: "textSize", type: "string", title: "Dashboard Size", defval: "Tiny", options: ["Tiny", "Small", "Normal"], group: GD }
];
var plotConfig = [];
var metadata = {
  title: "Imbalance Detector [LuxAlgo]",
  shortTitle: "Imbalance Detector [LuxAlgo]",
  overlay: true
};
var MAX_OBJECTS = 500;
var gt = (a, b) => a - b > 1e-10;
function register(list, obj) {
  list.push(obj);
  if (list.length > MAX_OBJECTS + 5)
    list.splice(0, list.length - MAX_OBJECTS);
}
var BULL_VI = 0;
var BEAR_VI = 1;
var BULL_OG = 2;
var BEAR_OG = 3;
var BULL_FVG = 4;
var BEAR_FVG = 5;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const settings = [
    { show: cfg.showVi, useWidth: cfg.viUseWidth, method: cfg.viMethod, width: cfg.viGapWidth },
    { show: cfg.showVi, useWidth: cfg.viUseWidth, method: cfg.viMethod, width: cfg.viGapWidth },
    { show: cfg.showOg, useWidth: cfg.ogUseWidth, method: cfg.ogMethod, width: cfg.ogGapWidth },
    { show: cfg.showOg, useWidth: cfg.ogUseWidth, method: cfg.ogMethod, width: cfg.ogGapWidth },
    { show: cfg.showFvg, useWidth: cfg.fvgUseWidth, method: cfg.fvgMethod, width: cfg.fvgGapWidth },
    { show: cfg.showFvg, useWidth: cfg.fvgUseWidth, method: cfg.fvgMethod, width: cfg.fvgGapWidth }
  ];
  const bullOgBg = String(color.new(cfg.bullOgCss, 50));
  const bearOgBg = String(color.new(cfg.bearOgCss, 50));
  const bullFvgBg = String(color.new(cfg.bullFvgCss, 80));
  const bearFvgBg = String(color.new(cfg.bearFvgCss, 80));
  let chartFg = foregroundColorOf(void 0);
  const test = (v, k, top, btm, condition, atr) => {
    const { show, useWidth, method, width } = settings[k];
    if (useWidth) {
      const dist = top - btm;
      v.isWidth[k] = method === "Points" ? gt(dist, width) : method === "%" ? gt(dist / btm * 100, width) : gt(dist, atr * width);
    }
    const isTrue = show && condition && v.isWidth[k];
    v.count[k] += isTrue ? 1 : 0;
    return isTrue;
  };
  const fill = (v, k, bull, condition, level, bar) => {
    const levels = v.levels[k];
    if (condition)
      levels.unshift(level);
    for (let i = levels.length - 1; i >= 0; i--) {
      if (bull ? gt(levels[i], bar.low) : gt(bar.high, levels[i])) {
        levels.splice(i, 1);
        v.filled[k] += 1;
      }
    }
  };
  return {
    init(_bars, chart) {
      chartFg = foregroundColorOf(chart);
      const s = {
        atr: taStep.atr(200),
        flags: [[], [], [], [], [], []],
        times: [[], [], [], [], [], []],
        steps: [],
        vars: {
          isWidth: [true, true, true, true, true, true],
          count: [0, 0, 0, 0, 0, 0],
          levels: [[], [], [], [], [], []],
          filled: [0, 0, 0, 0, 0, 0],
          boxes: [],
          lines: [],
          prevBullVi: false,
          prevBearVi: false,
          prevBullOg: false,
          prevBearOg: false,
          prevBullGapBtm: NaN,
          prevBearGapTop: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [s.atr];
      s.lists = s.times;
      s.series = s.flags;
      return s;
    },
    copyVars: (v) => ({
      ...v,
      isWidth: v.isWidth.slice(),
      count: v.count.slice(),
      levels: v.levels.map((l) => l.slice()),
      filled: v.filled.slice(),
      boxes: v.boxes.slice(),
      lines: v.lines.slice()
    }),
    bar(s, i, bars) {
      const v = s.vars;
      const bar = bars[i];
      const { open, high, low, close } = bar;
      const atr = s.atr.step(high, low, close);
      const time = (index) => barTime(bars, index);
      const p1 = i >= 1 ? bars[i - 1] : void 0;
      const p2 = i >= 2 ? bars[i - 2] : void 0;
      const open1 = p1 ? p1.open : NaN;
      const high1 = p1 ? p1.high : NaN;
      const low1 = p1 ? p1.low : NaN;
      const close1 = p1 ? p1.close : NaN;
      const high2 = p2 ? p2.high : NaN;
      const low2 = p2 ? p2.low : NaN;
      const boxes = v.boxes;
      const lines = v.lines;
      const bullGapTop = Math.min(close, open);
      const bullGapBtm = p1 ? Math.max(close1, open1) : NaN;
      const isBullVi = test(
        v,
        BULL_VI,
        bullGapTop,
        bullGapBtm,
        gt(open, close1) && gt(high1, low) && gt(close, close1) && gt(open, open1) && gt(bullGapTop, high1),
        atr
      );
      fill(v, BULL_VI, true, v.prevBullVi, v.prevBullGapBtm, bar);
      const bearGapTop = p1 ? Math.min(close1, open1) : NaN;
      const bearGapBtm = Math.max(close, open);
      const isBearVi = test(
        v,
        BEAR_VI,
        bearGapTop,
        bearGapBtm,
        gt(close1, open) && gt(high, low1) && gt(close1, close) && gt(open1, open) && gt(low1, bearGapBtm),
        atr
      );
      fill(v, BEAR_VI, false, v.prevBearVi, v.prevBearGapTop, bar);
      if (isBullVi) {
        register(boxes, { t2: i + cfg.viExtend, data: {
          time1: time(i - 1),
          price1: bullGapTop,
          time2: NaN,
          price2: bullGapBtm,
          borderColor: cfg.bullViCss,
          bgColor: "transparent",
          borderStyle: "dotted"
        } });
      }
      if (isBearVi) {
        register(boxes, { t2: i + cfg.viExtend, data: {
          time1: time(i - 1),
          price1: bearGapTop,
          time2: NaN,
          price2: bearGapBtm,
          borderColor: cfg.bearViCss,
          bgColor: "transparent",
          borderStyle: "dotted"
        } });
      }
      const isBullOg = test(v, BULL_OG, bullGapTop, bullGapBtm, gt(low, high1), atr);
      fill(v, BULL_OG, true, isBullOg, bullGapBtm, bar);
      const isBearOg = test(v, BEAR_OG, bearGapTop, bearGapBtm, gt(low1, high), atr);
      fill(v, BEAR_OG, false, isBearOg, bearGapTop, bar);
      if (isBullOg) {
        register(boxes, { t2: i + cfg.ogExtend, data: {
          time1: time(i - 1),
          price1: bullGapTop,
          time2: NaN,
          price2: bullGapBtm,
          borderColor: "transparent",
          bgColor: bullOgBg,
          text: "OG",
          textColor: chartFg
        } });
      }
      if (isBearOg) {
        register(boxes, { t2: i + cfg.ogExtend, data: {
          time1: time(i - 1),
          price1: bearGapTop,
          time2: NaN,
          price2: bearGapBtm,
          borderColor: "transparent",
          bgColor: bearOgBg,
          text: "OG",
          textColor: chartFg
        } });
      }
      const isBullFvg = test(v, BULL_FVG, low, high2, gt(low, high2) && gt(close1, high2) && !(isBullOg || v.prevBullOg), atr);
      fill(v, BULL_FVG, true, isBullFvg, high2, bar);
      const isBearFvg = test(v, BEAR_FVG, low2, high, gt(low2, high) && gt(low2, close1) && !(isBearOg || v.prevBearOg), atr);
      fill(v, BEAR_FVG, false, isBearFvg, low2, bar);
      if (isBullFvg) {
        const avg = (low + high2) / 2;
        register(boxes, { t2: i + cfg.fvgExtend, data: { time1: time(i - 2), price1: low, time2: NaN, price2: high2, borderColor: "transparent", bgColor: bullFvgBg } });
        register(lines, { t2: i + cfg.fvgExtend, data: { time1: time(i - 2), price1: avg, time2: NaN, price2: avg, color: cfg.bullFvgCss } });
      }
      if (isBearFvg) {
        const avg = (low2 + high) / 2;
        register(boxes, { t2: i + cfg.fvgExtend, data: { time1: time(i - 2), price1: low2, time2: NaN, price2: high, borderColor: "transparent", bgColor: bearFvgBg } });
        register(lines, { t2: i + cfg.fvgExtend, data: { time1: time(i - 2), price1: avg, time2: NaN, price2: avg, color: cfg.bearFvgCss } });
      }
      [isBullFvg, isBearFvg, isBullOg, isBearOg, isBullVi, isBearVi].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(bar.time);
      });
      v.prevBullVi = isBullVi;
      v.prevBearVi = isBearVi;
      v.prevBullOg = isBullOg;
      v.prevBearOg = isBearOg;
      v.prevBullGapBtm = bullGapBtm;
      v.prevBearGapTop = bearGapTop;
    },
    result(s, bars) {
      const n = bars.length;
      const v = s.vars;
      const end = (d) => Object.assign({}, d.data, { time2: barTime(bars, d.t2) });
      const tables = [];
      if (cfg.showDash && n > 0) {
        const position = cfg.dashLoc === "Bottom Left" ? "bottom_left" : cfg.dashLoc === "Top Right" ? "top_right" : "bottom_right";
        const size = cfg.textSize === "Tiny" ? "tiny" : cfg.textSize === "Small" ? "small" : "normal";
        const cells = /* @__PURE__ */ new Map();
        const cell = (column, row, text, textColor, left = false) => {
          cells.set(`${column},${row}`, { column, row, text, textColor, textSize: size, ...left ? { textHAlign: "left" } : {} });
        };
        if (cfg.showFvg)
          cell(2, 0, "\u3013 FVG", "#FFFFFF");
        if (cfg.showOg)
          cell(3, 0, "\u25FC OG", "#FFFFFF");
        if (cfg.showVi)
          cell(4, 0, "\u2B1A VI", "#FFFFFF");
        const empty = (column, row) => {
          cells.set(`${column},${row}`, { column, row, text: "", textColor: "transparent", textSize: "auto" });
        };
        empty(0, 0);
        empty(1, 0);
        cell(0, 1, "Bullish", "#089981");
        cell(1, 1, "Frequency", "#089981", true);
        cell(1, 2, "Filled", "#089981", true);
        empty(0, 2);
        cell(0, 3, "Bearish", "#f23645");
        cell(1, 3, "Frequency", "#f23645", true);
        cell(1, 4, "Filled", "#f23645", true);
        empty(0, 4);
        const setCells = (column, bull, bear, bullCss, bearCss) => {
          cell(column, 1, str.tostring(v.count[bull]), bullCss, true);
          cell(column, 2, str.format("{0,number,percent}", v.filled[bull] / v.count[bull]), bullCss, true);
          cell(column, 3, str.tostring(v.count[bear]), bearCss, true);
          cell(column, 4, str.format("{0,number,percent}", v.filled[bear] / v.count[bear]), bearCss, true);
        };
        if (cfg.showFvg)
          setCells(2, BULL_FVG, BEAR_FVG, cfg.bullFvgCss, cfg.bearFvgCss);
        if (cfg.showOg)
          setCells(3, BULL_OG, BEAR_OG, cfg.bullOgCss, cfg.bearOgCss);
        if (cfg.showVi)
          setCells(4, BULL_VI, BEAR_VI, cfg.bullViCss, cfg.bearViCss);
        tables.push({
          position,
          columns: 5,
          rows: 7,
          bgColor: "#1e222d",
          borderColor: "#373a46",
          borderWidth: 1,
          frameColor: "#373a46",
          frameWidth: 1,
          cells: [...cells.values()],
          merges: [
            { startColumn: 0, startRow: 0, endColumn: 1, endRow: 0 },
            { startColumn: 0, startRow: 1, endColumn: 0, endRow: 2 },
            { startColumn: 0, startRow: 3, endColumn: 0, endRow: 4 }
          ]
        });
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        boxes: v.boxes.map(end),
        lines: v.lines.map(end),
        tables,
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Bullish FVG", message: "Bullish FVG detected" },
  { id: "alert1", title: "Bearish FVG", message: "Bearish FVG detected" },
  { id: "alert2", title: "Bullish OG", message: "Bullish OG detected" },
  { id: "alert3", title: "Bearish OG", message: "Bearish OG detected" },
  { id: "alert4", title: "Bullish VI", message: "Bullish VI detected" },
  { id: "alert5", title: "Bearish VI", message: "Bearish VI detected" }
];
var ImbalanceDetector = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  ImbalanceDetector,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
