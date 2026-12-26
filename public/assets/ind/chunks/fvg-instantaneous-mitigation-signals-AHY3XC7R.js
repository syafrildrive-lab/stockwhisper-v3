import {
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fvg-instantaneous-mitigation-signals.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  filterWidth: 0,
  showTp: false,
  tpMult: 4,
  tpCss: "rgba(91, 156, 246, 0.2)",
  showSl: false,
  slMult: 2,
  slCss: "rgba(120, 123, 134, 0.2)",
  tsReset: "Every Signals",
  tsMult: 3,
  showBull: true,
  bullCss: "#00897B",
  bullAvg: true,
  showBear: true,
  bearCss: "#F23645",
  bearAvg: true
};
var inputConfig = [
  { id: "filterWidth", type: "float", title: "FVG Width Filter", defval: 0, min: 0, step: 0.1 },
  { id: "showTp", type: "bool", title: "TP Area", defval: false, inline: "tp", group: "TP/SL" },
  { id: "tpMult", type: "float", title: "Multiplier", defval: 4, min: 0, inline: "tp", group: "TP/SL" },
  { id: "tpCss", type: "color", title: "", defval: "rgba(91, 156, 246, 0.2)", inline: "tp", group: "TP/SL" },
  { id: "showSl", type: "bool", title: "SL Area", defval: false, inline: "sl", group: "TP/SL" },
  { id: "slMult", type: "float", title: "Multiplier", defval: 2, min: 0, inline: "sl", group: "TP/SL" },
  { id: "slCss", type: "color", title: "", defval: "rgba(120, 123, 134, 0.2)", inline: "sl", group: "TP/SL" },
  { id: "tsReset", type: "string", title: "Reset Trailing Stop", defval: "Every Signals", options: ["Every Signals", "Inverse Signals"], group: "Trailing Stop" },
  { id: "tsMult", type: "float", title: "Multiplier", defval: 3, group: "Trailing Stop" },
  { id: "showBull", type: "bool", title: "Bullish IMFVG", defval: true, inline: "bull", group: "Style" },
  { id: "bullCss", type: "color", title: "", defval: "#00897B", inline: "bull", group: "Style" },
  { id: "bullAvg", type: "bool", title: "Average", defval: true, inline: "bull", group: "Style" },
  { id: "showBear", type: "bool", title: "Bearish IMFVG", defval: true, inline: "bear", group: "Style" },
  { id: "bearCss", type: "color", title: "", defval: "#F23645", inline: "bear", group: "Style" },
  { id: "bearAvg", type: "bool", title: "Average", defval: true, inline: "bear", group: "Style" }
];
var plotConfig = [
  { id: "plot0", title: "Trailing Stop", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "FVG Instantaneous Mitigation Signals [LuxAlgo]",
  shortTitle: "LuxAlgo - FVG Instantaneous Mitigation Signals",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function copyFvgVars(v) {
  const boxMap = /* @__PURE__ */ new Map();
  const lineMap = /* @__PURE__ */ new Map();
  const boxes = v.boxes.map((b) => {
    const c = { ...b };
    boxMap.set(b, c);
    return c;
  });
  const lines = v.lines.map((l) => {
    const c = { ...l };
    lineMap.set(l, c);
    return c;
  });
  const box = (b) => b ? boxMap.get(b) ?? { ...b } : null;
  const line = (l) => l ? lineMap.get(l) ?? { ...l } : null;
  const site = (s) => ({ tpArea: box(s.tpArea), slArea: box(s.slArea), reached: s.reached });
  return {
    ...v,
    boxes,
    lines,
    labels: v.labels.slice(),
    bullLine: line(v.bullLine),
    bearLine: line(v.bearLine),
    bullSite: site(v.bullSite),
    bearSite: site(v.bearSite)
  };
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { bullCss, bearCss } = cfg;
  return {
    init() {
      const atr = taStep.atr(200);
      const s = {
        atr,
        plot0: [],
        barColors: [],
        steps: [atr],
        vars: {
          boxes: [],
          lines: [],
          labels: [],
          bullLine: null,
          bullLvlReached: null,
          bearLine: null,
          bearLvlReached: null,
          os: 0,
          ts: NaN,
          tsReached: false,
          bullSite: { tpArea: null, slArea: null, reached: false },
          bearSite: { tpArea: null, slArea: null, reached: false }
        },
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.plot0];
      return s;
    },
    copyVars: copyFvgVars,
    bar(s, i, bars) {
      const v = s.vars;
      const { boxes, lines, labels } = v;
      const held = (o) => o === v.bullLine || o === v.bearLine || o === v.bullSite.tpArea || o === v.bullSite.slArea || o === v.bearSite.tpArea || o === v.bearSite.slArea;
      const limit = (list) => {
        if (list.length <= MAX_OBJECTS + 5)
          return;
        for (let k = 0; k < list.length && list.length > MAX_OBJECTS; ) {
          if (held(list[k]))
            k++;
          else
            list.splice(k, 1);
        }
      };
      const newBox = (b) => {
        boxes.push(b);
        limit(boxes);
        return b;
      };
      const newLine = (l) => {
        lines.push(l);
        limit(lines);
        return l;
      };
      const newLabel = (l) => {
        labels.push(l);
        limit(labels);
      };
      const tpsl = (site, islong, condition, opposite, level, atr2) => {
        if (condition) {
          if (islong) {
            if (cfg.showTp)
              site.tpArea = newBox({ left: i, top: level + atr2 * cfg.tpMult, right: i, bottom: level, bg: cfg.tpCss });
            if (cfg.showSl)
              site.slArea = newBox({ left: i, top: level, right: i, bottom: level - atr2 * cfg.slMult, bg: cfg.slCss });
          } else {
            if (cfg.showTp)
              site.tpArea = newBox({ left: i, top: level, right: i, bottom: level - atr2 * cfg.tpMult, bg: cfg.tpCss });
            if (cfg.showSl)
              site.slArea = newBox({ left: i, top: level + atr2 * cfg.slMult, right: i, bottom: level, bg: cfg.slCss });
          }
          site.reached = false;
        } else if (opposite) {
          site.reached = true;
        }
        if (!site.reached) {
          const { tpArea, slArea } = site;
          if (tpArea)
            tpArea.right = i;
          if (slArea)
            slArea.right = i;
          const { high: high2, low: low2 } = bars[i];
          if (islong) {
            if (gt(high2, tpArea ? tpArea.top : NaN) || lt(low2, slArea ? slArea.bottom : NaN))
              site.reached = true;
          } else if (lt(low2, tpArea ? tpArea.bottom : NaN) || gt(high2, slArea ? slArea.top : NaN)) {
            site.reached = true;
          }
        }
        return site.reached;
      };
      const { high, low, close, time } = bars[i];
      const atrV = s.atr.step(high, low, close);
      const atr = atrV === null || atrV === void 0 || Number.isNaN(atrV) ? 0 : atrV;
      const low3 = i >= 3 ? bars[i - 3].low : NaN;
      const high3 = i >= 3 ? bars[i - 3].high : NaN;
      const high1 = i >= 1 ? bars[i - 1].high : NaN;
      const low1 = i >= 1 ? bars[i - 1].low : NaN;
      const close2 = i >= 2 ? bars[i - 2].close : NaN;
      const osPrev = i > 0 ? v.os : NaN;
      const bull = gt(low3, high1) && lt(close2, low3) && gt(close, low3) && gt(low3 - high1, atr * cfg.filterWidth) && cfg.showBull;
      if (bull) {
        newBox({ left: i - 3, top: low3, right: i, bottom: high1, bg: String(color.new(bullCss, 50)) });
        const avg = (low3 + high1) / 2;
        if (cfg.bullAvg)
          v.bullLine = newLine({ x1: i, x2: i, y: avg, color: bullCss });
        newLabel({ x: i, y: low, text: "\u25B2", textColor: bullCss, style: "label_up" });
        v.os = 1;
        v.bullLvlReached = false;
      }
      const bear = gt(low1, high3) && gt(close2, high3) && lt(close, high3) && gt(low1 - high3, atr * cfg.filterWidth) && cfg.showBear;
      if (bear) {
        newBox({ left: i - 3, top: low1, right: i, bottom: high3, bg: String(color.new(bearCss, 50)) });
        const avg = (low1 + high3) / 2;
        if (cfg.bearAvg)
          v.bearLine = newLine({ x1: i, x2: i, y: avg, color: bearCss });
        newLabel({ x: i, y: high, text: "\u25BC", textColor: bearCss, style: "label_down" });
        v.os = 0;
        v.bearLvlReached = false;
      }
      if (!v.bullLvlReached && v.bullLine)
        v.bullLine.x2 = i;
      if (!v.bearLvlReached && v.bearLine)
        v.bearLine.x2 = i;
      if (v.bullLine && lt(close, v.bullLine.y))
        v.bullLvlReached = true;
      if (v.bearLine && gt(close, v.bearLine.y))
        v.bearLvlReached = true;
      const bullReached = tpsl(v.bullSite, true, bull, bear, (low3 + high1) / 2, atr);
      const bearReached = tpsl(v.bearSite, false, bear, bull, (low1 + high3) / 2, atr);
      const os = v.os;
      const tsResetNow = cfg.tsReset === "Every Signals" ? bull || bear : !Number.isNaN(osPrev) && os !== osPrev;
      const dist = atr * cfg.tsMult;
      if (tsResetNow) {
        v.ts = os === 1 ? close - dist : close + dist;
        v.tsReached = false;
      } else {
        if (os === 1)
          v.ts = gt(close - v.ts, dist) ? close - dist : v.ts;
        else
          v.ts = gt(v.ts - close, dist) ? close + dist : v.ts;
        if (lt(close, v.ts) && os === 1)
          v.tsReached = true;
        else if (gt(close, v.ts) && os === 0)
          v.tsReached = true;
      }
      if (!v.tsReached) {
        if (os === 1 && !bullReached)
          s.barColors.push({ time, color: bullCss });
        else if (os === 0 && !bearReached)
          s.barColors.push({ time, color: bearCss });
      }
      s.plot0[i] = { time, value: v.ts, color: v.tsReached || bull || bear ? "transparent" : os ? bullCss : bearCss };
    },
    result(s, bars) {
      const T = (index) => barTime(bars, index);
      const { boxes, lines, labels } = s.vars;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        barColors: s.barColors.slice(),
        boxes: boxes.map((b) => ({
          time1: T(b.left),
          price1: b.top,
          time2: T(b.right),
          price2: b.bottom,
          bgColor: b.bg,
          borderColor: "transparent"
        })),
        lines: lines.map((l) => ({ time1: T(l.x1), price1: l.y, time2: T(l.x2), price2: l.y, color: l.color, style: "dashed" })),
        labels: labels.map((l) => ({
          time: T(l.x),
          price: l.y,
          text: l.text,
          color: "transparent",
          textColor: l.textColor,
          style: l.style,
          size: "small"
        }))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var FvgInstantaneousMitigationSignals = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  FvgInstantaneousMitigationSignals,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
