import {
  backgroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pivot-levels.ts
import {
  taStep,
  math,
  str,
  color,
  Series
} from "oakscriptjs";
var defaultInputs = {
  pivot1: true,
  len1: 5,
  style1: "--",
  extendM1: "Both",
  pivot2: true,
  len2: 25,
  style2: "-",
  extendM2: "Both",
  pivot3: true,
  len3: 50,
  style3: "-",
  extendM3: "Both",
  pivot4: true,
  len4: 100,
  style4: "-",
  extendM4: "Both",
  colorSup: "rgb(30, 214, 125)",
  colorRes: "#eb7c14",
  colorActive: "rgb(27, 133, 255)"
};
var STYLES = ["--", "-", ".."];
var EXTENDS = ["Both", "Right"];
var levelInputs = (k, len, style) => [
  { id: `pivot${k}`, type: "bool", title: `Pivot ${k}`, defval: true, inline: String(k) },
  { id: `len${k}`, type: "int", title: "", defval: len, inline: String(k) },
  { id: `style${k}`, type: "string", title: "Style:", defval: style, options: STYLES, inline: String(k) },
  { id: `extendM${k}`, type: "string", title: "Extend:", defval: "Both", options: EXTENDS, inline: String(k) }
];
var inputConfig = [
  ...levelInputs(1, 5, "--"),
  ...levelInputs(2, 25, "-"),
  ...levelInputs(3, 50, "-"),
  ...levelInputs(4, 100, "-"),
  { id: "colorSup", type: "color", title: "", defval: "rgb(30, 214, 125)", inline: "colors" },
  { id: "colorRes", type: "color", title: "", defval: "#eb7c14", inline: "colors" },
  { id: "colorActive", type: "color", title: "", defval: "rgb(27, 133, 255)", inline: "colors" }
];
var plotConfig = [];
var drawingKinds = ["line", "label"];
var metadata = {
  title: "Pivot Levels [BigBeluga]",
  shortTitle: "Pivot Levels [BigBeluga]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var NO_PIVOT = { level: NaN, start: NaN, vol: NaN };
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lens = [cfg.len1, cfg.len2, cfg.len3, cfg.len4].map((v) => Math.trunc(v));
  return {
    init() {
      const ph = lens.map((len) => new PivotStep(len, len, true));
      const pl = lens.map((len) => new PivotStep(len, len, false));
      const vols = lens.map((len) => new WindowSum(len * 2));
      const atr = taStep.atr(200);
      return {
        ph,
        pl,
        vols,
        atr,
        steps: [...ph, ...pl, ...vols, atr],
        vars: { latest: lens.map(() => [NO_PIVOT, NO_PIVOT]), atr: NaN },
        lists: [],
        series: []
      };
    },
    copyVars: (v) => ({ latest: v.latest.map((x) => x.slice()), atr: v.atr }),
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      v.atr = s.atr.step(b.high, b.low, b.close);
      if (i === 0)
        for (const len of lens)
          math.sum(new Series([], () => NaN), len * 2);
      for (let k = 0; k < 4; k++) {
        const len = lens[k];
        const vol = s.vols[k].step(b.volume ?? NaN);
        const h = s.ph[k].step(i, b.high);
        const l = s.pl[k].step(i, b.low);
        const j = i - len;
        if (!Number.isNaN(h))
          v.latest[k][0] = { level: j >= 0 ? bars[j].high : NaN, start: j >= 0 ? j : NaN, vol };
        if (!Number.isNaN(l))
          v.latest[k][1] = { level: j >= 0 ? bars[j].low : NaN, start: j >= 0 ? j : NaN, vol };
      }
    },
    result(s, bars, chart) {
      const n = bars.length;
      const result = { metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay }, plots: {} };
      if (n === 0)
        return { ...result, lines: [], labels: [] };
      const L = n - 1;
      const atr = s.vars.atr * 1.5;
      const levels = [1, 2, 3, 4].map((k) => {
        const len = lens[k - 1];
        const [H, Lo] = s.vars.latest[k - 1];
        return {
          len,
          H,
          L: Lo,
          display: cfg[`pivot${k}`],
          style: cfg[`style${k}`],
          extend: cfg[`extendM${k}`] === "Both"
        };
      });
      let tot = 0;
      for (const l of levels)
        if (l.display)
          tot += l.H.vol + l.L.vol;
      const interval = barInterval(bars);
      const T = (index) => barTime(bars, index, interval);
      const bg = backgroundColorOf(chart);
      const lastLow = bars[L].low;
      const lastHigh = bars[L].high;
      const lines = [];
      const labels = [];
      for (const l of levels) {
        if (!l.display)
          continue;
        const style = l.style === "--" ? "dashed" : l.style === ".." ? "dotted" : "solid";
        const [len1, len2, len3] = lens;
        const width1 = l.len === len1 ? 1 : l.len === len2 ? 2 : l.len === len3 ? 3 : 4;
        const width2 = l.len === len1 ? 3 : l.len === len2 ? 7 : l.len === len3 ? 10 : 15;
        const H = l.H.level;
        const Lv = l.L.level;
        const color1 = gt(lastLow, H + atr) ? cfg.colorSup : lt(lastHigh, H - atr) ? cfg.colorRes : cfg.colorActive;
        const color2 = gt(lastLow, Lv + atr) ? cfg.colorSup : lt(lastHigh, Lv - atr) ? cfg.colorRes : cfg.colorActive;
        const extend = l.extend ? "both" : "right";
        const ln = (start, price, col, width, st) => {
          if (Number.isNaN(start) || Number.isNaN(price))
            return;
          lines.push({
            time1: T(start),
            price1: price,
            time2: T(L),
            price2: price,
            color: col,
            width,
            extend,
            ...st === "solid" ? {} : { style: st }
          });
        };
        ln(l.H.start, H, color1, width1, style);
        ln(l.L.start, Lv, color2, width1, style);
        ln(l.H.start, H, String(color.new(color1, 80)), width2, "solid");
        ln(l.L.start, Lv, String(color.new(color2, 80)), width2, "solid");
        const lbl = (price, vol, col) => {
          if (Number.isNaN(price))
            return;
          labels.push({
            time: T(L + 15),
            price,
            text: `${str.tostring(price)} | ${str.tostring(vol, "volume")} | ${str.tostring(vol / tot * 100, "percent")}`,
            textColor: col,
            color: bg,
            style: "label_center",
            size: "normal",
            tooltip: "Price | Volume | Volume Distribution %"
          });
        };
        lbl(H, l.H.vol, color1);
        lbl(Lv, l.L.vol, color2);
      }
      return { ...result, lines, labels };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var PivotLevels = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, drawingKinds };
export {
  PivotLevels,
  calculate,
  createRun,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
