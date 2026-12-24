import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/relative-strength-index-divergences-libertus.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  len: 14,
  ob: 70,
  os: 30,
  omid: 50,
  omidh: false,
  piv: false,
  shrt: false,
  hidel: false,
  xbars: 90
};
var inputConfig = [
  { id: "len", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "ob", type: "int", title: "Overbought", defval: 70, min: 0, max: 100 },
  { id: "os", type: "int", title: "Oversold", defval: 30, min: 0, max: 100 },
  { id: "omid", type: "int", title: "Midline value", defval: 50, min: 0, max: 100 },
  { id: "omidh", type: "bool", title: "Hide midline", defval: false },
  { id: "piv", type: "bool", title: "Hide pivots?", defval: false },
  { id: "shrt", type: "bool", title: "Shorter labels?", defval: false },
  { id: "hidel", type: "bool", title: "Hide labels and color background", defval: false },
  { id: "xbars", type: "int", title: "Div lookback period (bars)?", defval: 90, min: 1 }
];
var RED = "#FF5252";
var BLACK = "#363A45";
var LIME = "#00E676";
var GREEN = "#4CAF50";
var BLUE = "#2196F3";
var WHITE = "#FFFFFF";
var HLINE = "#787B86";
var plotConfig = [
  { id: "plot0", title: "Plot", color: BLACK, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_ob", price: 70, title: "Overbought", color: HLINE, linestyle: "dashed" },
  { id: "hline_os", price: 30, title: "Oversold", color: HLINE, linestyle: "dashed" },
  { id: "hline_mid", price: 50, title: "Midline", color: String(color.new(BLACK, 80)), linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_upper", plot1: "hline_mid", plot2: "hline_ob", color: String(color.new(LIME, 96)) },
  { id: "fill_lower", plot1: "hline_os", plot2: "hline_mid", color: String(color.new(RED, 96)) }
];
var metadata = {
  title: "Relative Strength Index - Divergences - Libertus",
  shortTitle: "RSI Div - Lib",
  overlay: false
};
var MAX_LABELS = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var ExtremeBarsStep = class {
  constructor(lowest, length) {
    this.lowest = lowest;
    this.len = Math.trunc(length);
  }
  vals = [];
  bars = [];
  ids = [];
  head = 0;
  /** Non-na values committed */
  kept = 0;
  pendingValue = NaN;
  pendingBar = -1;
  len;
  /** `a` stays the extreme over the newer `b`: strictly better */
  better(a, b) {
    return this.lowest ? a < b : a > b;
  }
  step(bar, value) {
    const own = Number.isFinite(value);
    this.pendingValue = value;
    this.pendingBar = own ? bar : -1;
    const total = this.kept + (own ? 1 : 0);
    if (bar < this.len - 1 || total === 0)
      return NaN;
    const from = total - this.len;
    let h = this.head;
    while (h < this.ids.length && this.ids[h] < from)
      h++;
    let best;
    if (h < this.ids.length && (!own || this.better(this.vals[h], value)))
      best = this.bars[h];
    else
      best = bar;
    return -(bar - best);
  }
  commit() {
    if (this.pendingBar < 0)
      return;
    const v = this.pendingValue;
    const id = this.kept++;
    while (this.vals.length > this.head && !this.better(this.vals[this.vals.length - 1], v)) {
      this.vals.pop();
      this.bars.pop();
      this.ids.pop();
    }
    this.vals.push(v);
    this.bars.push(this.pendingBar);
    this.ids.push(id);
    this.pendingBar = -1;
    while (this.ids[this.head] < this.kept - this.len)
      this.head++;
    if (this.head > 1024 && this.head * 2 > this.ids.length) {
      this.vals = this.vals.slice(this.head);
      this.bars = this.bars.slice(this.head);
      this.ids = this.ids.slice(this.head);
      this.head = 0;
    }
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bearBg = String(color.new(RED, 50));
  const bullBg = String(color.new(GREEN, 50));
  const pivotBg = String(color.new(BLUE, 50));
  return {
    init() {
      const rsiStep = taStep.rsi(cfg.len);
      const hbStep = new ExtremeBarsStep(false, cfg.xbars);
      const lbStep = new ExtremeBarsStep(true, cfg.xbars);
      const s = {
        rsiStep,
        hbStep,
        lbStep,
        rsi: [],
        max: [],
        maxRsi: [],
        min: [],
        minRsi: [],
        divBg: [],
        pivBg: [],
        plot0: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [rsiStep, hbStep, lbStep],
        vars: { labels: [] },
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.rsi, s.max, s.maxRsi, s.min, s.minRsi, s.divBg, s.pivBg, s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const { max, maxRsi, min, minRsi } = s;
      const at = (a, k) => k >= 0 ? a[k] : NaN;
      const c = bars[i].close;
      const r = s.rsiStep.step(c) ?? NaN;
      s.rsi[i] = r;
      const hb = Math.abs(s.hbStep.step(i, r) ?? NaN);
      const lb = Math.abs(s.lbStep.step(i, r) ?? NaN);
      max[i] = hb === 0 ? c : isNaN(at(max, i - 1)) ? c : max[i - 1];
      maxRsi[i] = hb === 0 ? r : isNaN(at(maxRsi, i - 1)) ? r : maxRsi[i - 1];
      min[i] = lb === 0 ? c : isNaN(at(min, i - 1)) ? c : min[i - 1];
      minRsi[i] = lb === 0 ? r : isNaN(at(minRsi, i - 1)) ? r : minRsi[i - 1];
      if (gt(c, max[i]))
        max[i] = c;
      if (gt(r, maxRsi[i]))
        maxRsi[i] = r;
      if (lt(c, min[i]))
        min[i] = c;
      if (lt(r, minRsi[i]))
        minRsi[i] = r;
      const pivoth = eq(maxRsi[i], at(maxRsi, i - 2)) && ne(at(maxRsi, i - 2), at(maxRsi, i - 3));
      const pivotl = eq(minRsi[i], at(minRsi, i - 2)) && ne(at(minRsi, i - 2), at(minRsi, i - 3));
      const r1 = at(s.rsi, i - 1);
      const divbear = gt(at(max, i - 1), at(max, i - 2)) && lt(r1, maxRsi[i]) && le(r, r1);
      const divbull = lt(at(min, i - 1), at(min, i - 2)) && gt(r1, minRsi[i]) && ge(r, r1);
      const f = [divbear, divbull, pivoth, pivotl];
      for (let k = 0; k < 4; k++) {
        s.flags[k][i] = f[k];
        if (f[k])
          s.times[k].push(bars[i].time);
      }
      let l = null;
      if (divbear)
        l = { x: i - 1, y: r1 + 1, text: "BEAR", color: RED, style: "label_down" };
      else if (divbull)
        l = { x: i - 1, y: r1 - 1, text: "BULL", color: GREEN, style: "label_up" };
      else if (pivoth)
        l = { x: i - 2, y: maxRsi[i] + 1, text: "PIVOT", color: BLUE, style: "label_down" };
      else if (pivotl)
        l = { x: i - 2, y: minRsi[i] - 1, text: "PIVOT", color: BLUE, style: "label_up" };
      if (l) {
        if (cfg.shrt)
          l.text = "";
        const deleted = cfg.piv && (pivoth || pivotl) || cfg.hidel;
        if (!deleted) {
          const labels = s.vars.labels;
          labels.push(l);
          if (labels.length > MAX_LABELS + 5)
            labels.splice(0, labels.length - MAX_LABELS);
        }
      }
      s.divBg[i] = cfg.hidel ? divbear ? bearBg : divbull ? bullBg : null : null;
      s.pivBg[i] = cfg.hidel ? cfg.piv ? null : pivoth || pivotl ? pivotBg : null : null;
      s.plot0[i] = { time: bars[i].time, value: r, color: gt(r, cfg.ob) || lt(r, cfg.os) ? RED : BLACK };
    },
    copyVars: (v) => ({ labels: v.labels.slice() }),
    result(s, bars) {
      const n = bars.length;
      const bgColors = [];
      if (cfg.hidel) {
        for (let i = 0; i < n; i++) {
          const d = i + 1 < n ? s.divBg[i + 1] : null;
          if (d)
            bgColors.push({ time: bars[i].time, color: d });
          const p = i + 2 < n ? s.pivBg[i + 2] : null;
          if (p)
            bgColors.push({ time: bars[i].time, color: p });
        }
      }
      const midColor = String(color.new(BLACK, cfg.omidh ? 100 : 80));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: cfg.ob, options: { color: HLINE, linestyle: "dashed" } },
          { value: cfg.os, options: { color: HLINE, linestyle: "dashed" } },
          { value: cfg.omid, options: { color: midColor, linestyle: "dashed" } }
        ],
        fills: [
          { plot1: "hline_mid", plot2: "hline_ob", colors: new Array(n).fill(String(color.new(LIME, 96))) },
          { plot1: "hline_os", plot2: "hline_mid", colors: new Array(n).fill(String(color.new(RED, 96))) }
        ],
        bgColors,
        // a label on a bar before the first bar, or with an na price, is not drawn
        labels: s.vars.labels.filter((l) => l.x >= 0 && !isNaN(l.y)).map((l) => ({
          time: bars[l.x].time,
          price: l.y,
          text: l.text,
          color: l.color,
          textColor: WHITE,
          style: l.style,
          size: "small"
        })),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Bear div", message: "Bear div" },
  { id: "alert1", title: "Bull div", message: "Bull div" },
  { id: "alert2", title: "Pivot high", message: "Pivot high" },
  { id: "alert3", title: "Pivot low", message: "Pivot low" }
];
var RelativeStrengthIndexDivergencesLibertus = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig,
  alertConditions
};
export {
  RelativeStrengthIndexDivergencesLibertus,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
