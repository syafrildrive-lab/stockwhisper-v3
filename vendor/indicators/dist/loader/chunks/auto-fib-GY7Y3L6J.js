import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/auto-fib.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 144,
  plotF1618: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Fibo Period", defval: 144, min: 1 },
  { id: "plotF1618", type: "bool", title: "Plot 1.618 Level?", defval: true }
];
var DOWN_COLOR = "#00cc00";
var UP_COLOR = "#E41019";
var plotConfig = [
  { id: "plot0", title: "0", color: DOWN_COLOR, lineWidth: 2 },
  { id: "plot1", title: "0.236", color: DOWN_COLOR, lineWidth: 1 },
  { id: "plot2", title: "0.382", color: DOWN_COLOR, lineWidth: 1 },
  { id: "plot3", title: "0.5", color: DOWN_COLOR, lineWidth: 2 },
  { id: "plot4", title: "0.618", color: DOWN_COLOR, lineWidth: 1 },
  { id: "plot5", title: "0.786", color: DOWN_COLOR, lineWidth: 1 },
  { id: "plot6", title: "1", color: DOWN_COLOR, lineWidth: 2 },
  { id: "plot7", title: "1.618", color: DOWN_COLOR, lineWidth: 3 }
];
var metadata = {
  title: "Auto Fibonacci",
  shortTitle: "AutoFib",
  overlay: true
};
var ExtremeBarsStep = class {
  constructor(lowest, length) {
    this.lowest = lowest;
    this.len = Math.trunc(length);
  }
  vals = [];
  ids = [];
  barOf = [];
  head = 0;
  /** Non-na values committed */
  kept = 0;
  bars = 0;
  pending = NaN;
  stepped = false;
  len;
  /** `b` (newer) beats or ties `a` */
  wins(a, b) {
    return this.lowest ? !(a < b) : !(a > b);
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const i = this.bars;
    const own = Number.isFinite(value);
    const total = this.kept + (own ? 1 : 0);
    if (i < this.len - 1 || total === 0)
      return NaN;
    const from = total - this.len;
    let h = this.head;
    while (h < this.ids.length && this.ids[h] < from)
      h++;
    if (own && (h >= this.ids.length || this.wins(this.vals[h], value)))
      return -(i - i);
    return -(i - this.barOf[h]);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    const bar = this.bars++;
    const v = this.pending;
    if (!Number.isFinite(v))
      return;
    const id = this.kept++;
    while (this.vals.length > this.head && this.wins(this.vals[this.vals.length - 1], v)) {
      this.vals.pop();
      this.ids.pop();
      this.barOf.pop();
    }
    this.vals.push(v);
    this.ids.push(id);
    this.barOf.push(bar);
    while (this.ids[this.head] < this.kept - this.len)
      this.head++;
    if (this.head > 1024 && this.head * 2 > this.ids.length) {
      this.vals = this.vals.slice(this.head);
      this.ids = this.ids.slice(this.head);
      this.barOf = this.barOf.slice(this.head);
      this.head = 0;
    }
  }
};
var RATIOS = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.618];
var ALERT_LEVELS = [1, 2, 3, 4, 5];
function study(inputs) {
  const { length, plotF1618 } = { ...defaultInputs, ...inputs };
  const shown = (k, v) => k === 7 && !(plotF1618 && v !== 0 && !isNaN(v)) ? NaN : v;
  return {
    init() {
      const s = {
        highest: new WindowExtreme(false, length),
        lowest: new WindowExtreme(true, length),
        hBars: new ExtremeBarsStep(false, length),
        lBars: new ExtremeBarsStep(true, length),
        highestArr: [],
        lowestArr: [],
        FH: [],
        FL: [],
        F: RATIOS.map(() => []),
        flags: alertConditions.map(() => []),
        times: alertConditions.map(() => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.highest, s.lowest, s.hBars, s.lBars];
      s.lists = s.times;
      s.series = [s.highestArr, s.lowestArr, s.FH, s.FL, ...s.F, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const h = s.highest.step(b.high);
      const l = s.lowest.step(b.low);
      s.highestArr[i] = h;
      s.lowestArr[i] = l;
      const FH = s.hBars.step(b.high);
      const FL = s.lBars.step(b.low);
      s.FH[i] = FH;
      s.FL[i] = FL;
      const down = FH < FL;
      for (let k = 0; k < RATIOS.length; k++) {
        const r = RATIOS[k];
        s.F[k][i] = down ? (h - l) * r + l : h - (h - l) * r;
      }
      const up = FH > FL;
      const dn = FH < FL;
      const v = b.close;
      const pv = i > 0 ? bars[i - 1].close : NaN;
      const nl = ALERT_LEVELS.length;
      for (let j = 0; j < nl; j++) {
        const f = s.F[ALERT_LEVELS[j]];
        const w = f[i];
        const pw = i > 0 ? f[i - 1] : NaN;
        const over = v > w && pv <= pw;
        const under = v < w && pv >= pw;
        for (let q = 0; q < 4; q++) {
          const flag = q === 0 ? over && up : q === 1 ? under && up : q === 2 ? over && dn : under && dn;
          const k = q * nl + j;
          s.flags[k][i] = flag;
          if (flag)
            s.times[k].push(b.time);
        }
      }
    },
    result(s, bars) {
      const n = bars.length;
      const num = (x) => x === void 0 ? NaN : x;
      const FH = s.FH;
      const FL = s.FL;
      const last = n - 1;
      const lastColor = last >= 0 && FH[last] < FL[last] ? DOWN_COLOR : UP_COLOR;
      const plots = {};
      const lines = [];
      RATIOS.forEach((_r, k) => {
        const lastValue = last >= 0 ? shown(k, s.F[k][last]) : NaN;
        plots[`plot${k}`] = bars.map((b, i) => i === last && !isNaN(lastValue) ? { time: b.time, value: lastValue, color: lastColor } : { time: b.time, value: NaN });
        if (!isNaN(lastValue)) {
          lines.push({
            time1: bars[0].time,
            price1: lastValue,
            time2: bars[last].time,
            price2: lastValue,
            color: lastColor,
            width: 1,
            style: "dashed",
            extend: "both"
          });
        }
      });
      const markers = [];
      if (last >= 0) {
        const interval = barInterval(bars);
        const down = FH[last] < FL[last];
        const fColor = down ? DOWN_COLOR : UP_COLOR;
        const textColor = String(color.new(color.black, 30));
        const texts = ["%0", "%23.6", "%38.2", "%50", "%61.8", "%78.6", "%100", "%161.8"];
        texts.forEach((text, k) => {
          const v = shown(k, s.F[k][last]);
          if (isNaN(v))
            return;
          markers.push({
            id: `shape${k}`,
            time: barTime(bars, last + 15, interval),
            position: "atPriceTop",
            price: v,
            shape: "labelDown",
            color: fColor,
            text,
            textColor
          });
        });
        const yellow = "#FFEB3B";
        const lo = num(s.lowestArr[last]), hi = num(s.highestArr[last]);
        if (!isNaN(lo) && !isNaN(FL[last])) {
          markers.push({
            id: "shape8",
            time: barTime(bars, last + FL[last], interval),
            position: "atPriceBottom",
            price: lo,
            shape: "labelUp",
            color: yellow,
            text: "Low",
            textColor: color.black,
            size: "large"
          });
        }
        if (!isNaN(hi) && !isNaN(FH[last])) {
          markers.push({
            id: "shape9",
            time: barTime(bars, last + FH[last], interval),
            position: "atPriceTop",
            price: hi,
            shape: "labelDown",
            color: yellow,
            text: "High",
            textColor: color.black,
            size: "large"
          });
        }
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        markers,
        lines,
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
var alertConditions = ["Upward Buy", "Upward Sell", "Downward Buy", "Downward Sell"].flatMap((kind) => ["F236", "F382", "F500", "F618", "F786"].map((lvl) => `${kind} ${lvl}`)).map((m, k) => ({ id: `alert${k}`, title: `${m} Signal`, message: m }));
var AutoFib = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  AutoFib,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
