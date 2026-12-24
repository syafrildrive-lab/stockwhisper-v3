import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";
import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/mean-reversion-channel.ts
import {
  str,
  color,
  timeframe
} from "oakscriptjs";
var defaultInputs = {
  indiSet: false,
  source: "hlc3",
  type: "SuperSmoother",
  length: 200,
  innermult: 1,
  outermult: 2.415,
  chartSet: false,
  drawchannel: true,
  displayzone: true,
  zonetransp: 60,
  displayline: true,
  mtfSet: false,
  enableMtf: true,
  mtfDispTyp: "On Hover",
  mtfTyp: "Auto",
  mtfLvl1: "D",
  mtfLvl2: "W"
};
var inputConfig = [
  { id: "indiSet", type: "bool", title: "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 MRC Parameter \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550", defval: false },
  { id: "source", type: "source", title: "Price Source", defval: "hlc3" },
  { id: "type", type: "string", title: "Filter Type", defval: "SuperSmoother", options: ["SuperSmoother", "Ehlers EMA", "Gaussian", "Butterworth", "BandStop", "SMA", "EMA", "RMA"] },
  { id: "length", type: "int", title: "Lookback Period", defval: 200, min: 1 },
  { id: "innermult", type: "float", title: "Inner Channel Size Multiplier", defval: 1, min: 0.1 },
  { id: "outermult", type: "float", title: "Outer Channel Size Multiplier", defval: 2.415, min: 0.1 },
  { id: "chartSet", type: "bool", title: "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Chart Setting \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550", defval: false },
  { id: "drawchannel", type: "bool", title: "Draw Channel", defval: true },
  { id: "displayzone", type: "bool", title: "Draw Zone (With Channel)", defval: true },
  { id: "zonetransp", type: "int", title: "Zone Transparency", defval: 60, min: 0, max: 100 },
  { id: "displayline", type: "bool", title: "Display Line Extension", defval: true },
  { id: "mtfSet", type: "bool", title: "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 MTF Setting \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550", defval: false },
  { id: "enableMtf", type: "bool", title: "Enable Multiple TimeFrame Analysis", defval: true },
  { id: "mtfDispTyp", type: "string", title: "MTF Display Type", defval: "On Hover", options: ["Always Display", "On Hover"] },
  { id: "mtfTyp", type: "string", title: "Multiple TimeFrame Type", defval: "Auto", options: ["Auto", "Custom"] },
  { id: "mtfLvl1", type: "timeframe", title: "Custom MTF Level 1", defval: "D" },
  { id: "mtfLvl2", type: "timeframe", title: "Custom MTF Level 2", defval: "W" }
];
var MEAN = "#FFCD00";
var GREEN = "#4CAF50";
var RED = "#FF5252";
var BLACK = "#363A45";
var WHITE = "#FFFFFF";
var ZONE = ["#FF0000", "#FF4200", "#FF5D00", "#FF7400", "#FF9700", "#FFAE00", "#FFC500", "#FFCD00"];
var zonePlots = [];
for (let k = 1; k <= 9; k++) {
  zonePlots.push({ id: `plot${3 + 2 * k}`, title: `Upper Zone Edge ${k}`, color: "transparent", lineWidth: 1, display: "none" });
  zonePlots.push({ id: `plot${4 + 2 * k}`, title: `Lower Zone Edge ${k}`, color: "transparent", lineWidth: 1, display: "none" });
}
var plotConfig = [
  { id: "plot0", title: " Mean", color: MEAN, lineWidth: 2 },
  { id: "plot1", title: " R1", color: String(color.new(GREEN, 50)), lineWidth: 1, style: "circles" },
  { id: "plot2", title: " S1", color: String(color.new(GREEN, 50)), lineWidth: 1, style: "circles" },
  { id: "plot3", title: " R2", color: String(color.new(RED, 50)), lineWidth: 1 },
  { id: "plot4", title: " S2", color: String(color.new(RED, 50)), lineWidth: 1 },
  ...zonePlots
];
var metadata = {
  title: "Mean Reversion Channel - MRI Variant",
  shortTitle: "MRC",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var nz = (v, other = 0) => v === void 0 || isNaN(v) ? other : v;
var PI = 2 * Math.asin(1);
var GRADSIZE = 0.5;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, latest: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`Mean Reversion Channel: the timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  return higherTimeframeBars(bars, tf, context);
}
function ssCoefs(length) {
  const a1 = Math.exp(-Math.sqrt(2) * PI / length);
  const b1 = 2 * a1 * Math.cos(Math.sqrt(2) * PI / length);
  const c3 = -Math.pow(a1, 2);
  const c2 = b1;
  const c1 = 1 - c2 - c3;
  return { c1, c2, c3 };
}
function ssAt(src, ss, i, c) {
  const s1 = i >= 1 ? src[i - 1] : NaN;
  const s2 = i >= 2 ? src[i - 2] : NaN;
  return c.c1 * src[i] + c.c2 * nz(ss[i - 1], s1) + c.c3 * nz(ss[i - 2], s2);
}
function sakCoefs(type, length) {
  let c0 = 1;
  let c1 = 0;
  let b0 = 1;
  let b1 = 0;
  let b2 = 0;
  let a1 = 0;
  let a2 = 0;
  let alpha = 0;
  let beta = 0;
  const cycle = 2 * PI / length;
  if (type === "Ehlers EMA") {
    alpha = (Math.cos(cycle) + Math.sin(cycle) - 1) / Math.cos(cycle);
    b0 = alpha;
    a1 = 1 - alpha;
  }
  if (type === "Gaussian") {
    beta = 2.415 * (1 - Math.cos(cycle));
    alpha = -beta + Math.sqrt(beta * beta + 2 * beta);
    c0 = alpha * alpha;
    a1 = 2 * (1 - alpha);
    a2 = -(1 - alpha) * (1 - alpha);
  }
  if (type === "Butterworth") {
    beta = 2.415 * (1 - Math.cos(cycle));
    alpha = -beta + Math.sqrt(beta * beta + 2 * beta);
    c0 = alpha * alpha / 4;
    b1 = 2;
    b2 = 1;
    a1 = 2 * (1 - alpha);
    a2 = -(1 - alpha) * (1 - alpha);
  }
  if (type === "BandStop") {
    beta = Math.cos(cycle);
    const gamma = 1 / Math.cos(cycle * 2 * 0.1);
    alpha = gamma - Math.sqrt(gamma * gamma - 1);
    c0 = (1 + alpha) / 2;
    b1 = -2 * beta;
    b2 = 1;
    a1 = beta * (1 + alpha);
    a2 = -alpha;
  }
  if (type === "SMA") {
    c1 = 1 / length;
    b0 = 1 / length;
    a1 = 1;
  }
  if (type === "EMA") {
    alpha = 2 / (length + 1);
    b0 = alpha;
    a1 = 1 - alpha;
  }
  if (type === "RMA") {
    alpha = 1 / length;
    b0 = alpha;
    a1 = 1 - alpha;
  }
  return { c0, c1, b0, b1, b2, a1, a2, length };
}
function sakAt(src, out, i, c) {
  const at = (k) => i - k >= 0 ? nz(src[i - k]) : 0;
  return c.c0 * (c.b0 * src[i] + c.b1 * at(1) + c.b2 * at(2)) + c.a1 * nz(out[i - 1]) + c.a2 * nz(out[i - 2]) - c.c1 * at(c.length);
}
var MrcCalc = class {
  ss;
  sak;
  value;
  mult;
  mult2;
  constructor(cfg) {
    this.ss = ssCoefs(cfg.length);
    this.sak = cfg.type === "SuperSmoother" ? null : sakCoefs(cfg.type, cfg.length);
    this.value = barSource(cfg.source);
    this.mult = PI * cfg.innermult;
    this.mult2 = PI * cfg.outermult;
  }
  /** Bar i of `bars` into the arrays of `out` */
  bar(out, i, bars) {
    const b = bars[i];
    const { high, low, close } = b;
    out.source[i] = this.value(b);
    out.tr[i] = i === 0 ? NaN : Math.max(b.high - b.low, Math.abs(b.high - bars[i - 1].close), Math.abs(b.low - bars[i - 1].close));
    const range = ssAt(out.tr, out.meanrange, i, this.ss);
    out.meanrange[i] = range;
    const mean = this.sak ? sakAt(out.source, out.meanline, i, this.sak) : ssAt(out.source, out.meanline, i, this.ss);
    out.meanline[i] = mean;
    const upband2 = mean + range * this.mult2;
    const loband2 = mean - range * this.mult2;
    out.upband1[i] = mean + range * this.mult;
    out.loband1[i] = mean - range * this.mult;
    out.upband2[i] = upband2;
    out.loband2[i] = loband2;
    let condition = 0;
    if (gt(close, mean)) {
      const upband21 = upband2 + range * GRADSIZE * 4;
      const upband29 = upband2 + range * GRADSIZE * -4;
      if (ge(high, upband29) && lt(high, upband2))
        condition = 1;
      else if (ge(high, upband2) && lt(high, upband21))
        condition = 2;
      else if (ge(high, upband21))
        condition = 3;
      else if (le(close, mean + range))
        condition = 4;
      else
        condition = 5;
    }
    if (lt(close, mean)) {
      const loband21 = loband2 - range * GRADSIZE * 4;
      const loband29 = loband2 - range * GRADSIZE * -4;
      if (le(low, loband29) && gt(low, loband2))
        condition = -1;
      else if (le(low, loband2) && gt(low, loband21))
        condition = -2;
      else if (le(low, loband21))
        condition = -3;
      else if (ge(close, mean + range))
        condition = -4;
      else
        condition = -5;
    }
    out.condition[i] = condition;
  }
};
var emptyMrc = () => ({
  source: [],
  tr: [],
  meanline: [],
  meanrange: [],
  upband1: [],
  loband1: [],
  upband2: [],
  loband2: [],
  condition: []
});
function getMrc(bars, cfg) {
  const calc = new MrcCalc(cfg);
  const out = emptyMrc();
  for (let i = 0; i < bars.length; i++)
    calc.bar(out, i, bars);
  return out;
}
function getStat(cond) {
  switch (cond) {
    case 1:
      return "Overbought (Weak)\n";
    case 2:
      return "Overbought\n";
    case 3:
      return "Overbought (Strong)\n";
    case 4:
      return "Price Near Mean\n";
    case 5:
      return "Price Above Mean\n";
    case -1:
      return "Oversold (Weak)\n";
    case -2:
      return "Oversold\n";
    case -3:
      return "Oversold (Strong)\n";
    case -4:
      return "Price Near Mean\n";
    case -5:
      return "Price Below Mean\n";
    default:
      return "Price at Mean Line\n";
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const zone = cfg.drawchannel && cfg.displayzone;
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const mrc = emptyMrc();
      const s = {
        calc: new MrcCalc(cfg),
        mrc,
        plots: Array.from({ length: 23 }, () => []),
        firstBar: Infinity,
        cache: null,
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...Object.values(mrc), ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      if (i < s.firstBar)
        s.firstBar = i;
      const m = s.mrc;
      s.calc.bar(m, i, bars);
      const time = bars[i].time;
      const p = s.plots;
      const ch = cfg.drawchannel;
      p[0][i] = { time, value: ch ? m.meanline[i] : NaN };
      p[1][i] = { time, value: ch ? m.upband1[i] : NaN };
      p[2][i] = { time, value: ch ? m.loband1[i] : NaN };
      p[3][i] = { time, value: ch ? m.upband2[i] : NaN };
      p[4][i] = { time, value: ch ? m.loband2[i] : NaN };
      const up = m.upband2[i];
      const lo = m.loband2[i];
      const range = m.meanrange[i];
      for (let k = 1; k <= 9; k++) {
        p[3 + 2 * k][i] = { time, value: zone ? up + range * GRADSIZE * (5 - k) : NaN };
        p[4 + 2 * k][i] = { time, value: zone ? lo - range * GRADSIZE * (5 - k) : NaN };
      }
    },
    result(s, bars, chart) {
      const n = bars.length;
      const last = n - 1;
      const mrc = s.mrc;
      const prev = s.cache;
      const cached = prev !== null && prev.n === n && s.firstBar === last && n > 0 && bars[last].time === prev.lastTime ? prev : null;
      s.firstBar = Infinity;
      s.cache = null;
      const values = /* @__PURE__ */ new Map();
      let chartTf = "";
      const t = (i) => bars[i].time;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      const fills = [];
      for (let k = 1; k <= 8; k++) {
        const css = String(color.new(ZONE[k - 1], cfg.zonetransp));
        fills.push({ plot1: `plot${3 + 2 * k}`, plot2: `plot${5 + 2 * k}`, options: { color: css } });
        fills.push({ plot1: `plot${4 + 2 * k}`, plot2: `plot${6 + 2 * k}`, options: { color: css } });
      }
      const lines = [];
      const labels = [];
      if (n > 0) {
        const displayline = cfg.displayline && !(cfg.enableMtf && cfg.mtfDispTyp === "Always Display");
        if (displayline && n >= 2) {
          const level = (y, css) => {
            if (!isNaN(y))
              lines.push({ time1: t(last), price1: y, time2: t(last - 1), price2: y, extend: "left", color: css });
          };
          level(mrc.meanline[last], MEAN);
          level(mrc.upband1[last], GREEN);
          level(mrc.loband1[last], GREEN);
          level(mrc.upband2[last], RED);
          level(mrc.loband2[last], RED);
        }
        if (cfg.enableMtf && n >= 2 && !isNaN(mrc.meanline[last])) {
          chartTf = cached ? cached.chartTf : chartTimeframe(bars, chart);
          const tfInfo = timeframe.info(chartTf);
          const period = /^1[DWM]$/.test(tfInfo.period) ? tfInfo.period.slice(1) : tfInfo.period;
          const minutes = tfInfo.multiplier * (tfInfo.isseconds ? 1 / 60 : tfInfo.isminutes ? 1 : tfInfo.isdaily ? 60 * 24 : tfInfo.isweekly ? 60 * 24 * 7 : tfInfo.ismonthly ? 60 * 24 * 30.4375 : NaN);
          const getTf = (lvl) => {
            if (cfg.mtfTyp !== "Auto")
              return lvl === 1 ? cfg.mtfLvl1 : cfg.mtfLvl2;
            const pick = (a, b) => lvl === 1 ? a : b;
            if (lt(minutes, 1))
              return pick("1", "5");
            if (le(minutes, 3))
              return pick("5", "15");
            if (le(minutes, 10))
              return pick("15", "60");
            if (le(minutes, 30))
              return pick("60", "240");
            if (le(minutes, 120))
              return pick("240", "D");
            if (le(minutes, 240))
              return pick("D", "W");
            if (le(minutes, 1440))
              return pick("W", "M");
            if (le(minutes, 10080))
              return pick("M", period);
            return period;
          };
          const tf1 = getTf(1);
          const tf2 = getTf(2);
          const close = bars[last].close;
          const mtf = (tf) => {
            const known = cached?.values.get(tf);
            if (known && !known.readsLast) {
              values.set(tf, known);
              return known;
            }
            const { htf, latest, group } = timeframeBars(bars, tf, chart);
            const k = latest[last];
            let v;
            if (k < 0)
              v = { mean: NaN, condition: NaN, readsLast: false };
            else if (htf === bars) {
              v = { mean: mrc.meanline[k], condition: mrc.condition[k], readsLast: true };
            } else {
              const m = getMrc(htf, cfg);
              v = { mean: m.meanline[k], condition: m.condition[k], readsLast: !(group && k < group[last]) };
            }
            values.set(tf, v);
            return v;
          };
          const dist = (mean) => `Distance from Mean: ${str.tostring((close - mean) / close * 100, "#.##")} %`;
          const brl = "\n--------------------------------------";
          let text = `Mean Reversion Channel
Multiple TimeFrame Analysis${brl}`;
          text += `

Timeframe: ${period} (Current)

Status: ${getStat(mrc.condition[last])}${dist(mrc.meanline[last])}${brl}`;
          if (!tfInfo.ismonthly) {
            const m1 = mtf(tf1);
            text += `

Timeframe: ${tf1}

Status: ${getStat(m1.condition)}${dist(m1.mean)}${brl}`;
          }
          if (!tfInfo.isweekly && !tfInfo.ismonthly) {
            const m2 = mtf(tf2);
            text += `

Timeframe: ${tf2}

Status: ${getStat(m2.condition)}${dist(m2.mean)}${brl}`;
          }
          const always = cfg.mtfDispTyp === "Always Display";
          labels.push({
            // x = time + round(change(time) * 20)
            time: t(last) + Math.round((t(last) - t(last - 1)) * 20),
            price: mrc.meanline[last],
            text: always ? text : "Check MTF",
            ...always ? {} : { tooltip: text },
            color: BLACK,
            textColor: WHITE,
            size: "normal",
            style: !always && displayline ? "label_lower_left" : "label_left",
            textAlign: "left"
          });
        }
      }
      if (values.size > 0)
        s.cache = { n, lastTime: bars[last].time, chartTf, values };
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills,
        lines,
        labels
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
var MeanReversionChannel = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MeanReversionChannel,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
