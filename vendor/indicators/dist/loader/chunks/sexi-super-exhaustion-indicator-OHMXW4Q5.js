import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sexi-super-exhaustion-indicator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  len: 14,
  lenAroon: 14,
  exhaustion: 5,
  topTrigger: 72,
  topExtremeTrigger: 80,
  bottomTrigger: 32,
  bottomExtremeTrigger: 25
};
var inputConfig = [
  { id: "src", type: "source", title: "RSI Source", defval: "close" },
  { id: "len", type: "int", title: "RSI Length", defval: 14 },
  { id: "lenAroon", type: "int", title: "Aroon Reference", defval: 14, min: 1 },
  { id: "exhaustion", type: "int", title: "Exhaustion Value", defval: 5, min: 1 },
  { id: "topTrigger", type: "int", title: "Top Trigger Line Value", defval: 72 },
  { id: "topExtremeTrigger", type: "int", title: "Extreme Top Line Value", defval: 80 },
  { id: "bottomTrigger", type: "int", title: "Bottom Trigger Line Value", defval: 32 },
  { id: "bottomExtremeTrigger", type: "int", title: "Extreme Bottom Line Value", defval: 25 }
];
var TOP_TRIGGER_COLOR = "rgb(110, 77, 255)";
var BOTTOM_TRIGGER_COLOR = "rgb(76, 109, 255)";
var BOTTOM_EXTREME_COLOR = "#2dff34";
var TOP_EXTREME_COLOR = "#d9c515";
var TRANSPARENT = "rgba(0, 0, 0, 0)";
var plotConfig = [
  { id: "plot0", title: "Top Trigger Line Background", color: color.black, lineWidth: 4 },
  { id: "plot1", title: "Top Trigger Line", color: TOP_TRIGGER_COLOR, lineWidth: 2 },
  { id: "plot2", title: "Bottom Trigger Line Background", color: color.black, lineWidth: 4 },
  { id: "plot3", title: "Bottom Trigger Line", color: BOTTOM_TRIGGER_COLOR, lineWidth: 2 },
  { id: "plot4", title: "Extreme Top Line Background", color: color.black, lineWidth: 4 },
  { id: "plot5", title: "Extreme Top Line", color: TOP_EXTREME_COLOR, lineWidth: 2 },
  { id: "plot6", title: "Extreme Bottom Line Background", color: color.black, lineWidth: 4 },
  { id: "plot7", title: "Extreme Bottom Line", color: BOTTOM_EXTREME_COLOR, lineWidth: 2 },
  { id: "plot8", title: "Upper Spacer", color: TRANSPARENT, lineWidth: 4 },
  { id: "plot9", title: "Lower Spacer", color: TRANSPARENT, lineWidth: 4 },
  { id: "plot10", title: "Exhaustion Top Background", color: color.black, lineWidth: 6, style: "linebr" },
  { id: "plot11", title: "Exhaustion Top", color: "rgb(254, 135, 135)", lineWidth: 4, style: "linebr" },
  { id: "plot12", title: "Exhaustion Bottom Background", color: color.black, lineWidth: 6, style: "linebr" },
  { id: "plot13", title: "Exhaustion Bottom", color: String(color.rgb(177, 255, 149, 10)), lineWidth: 4, style: "linebr" },
  { id: "plot14", title: "RSI Background", color: color.black, lineWidth: 4, style: "linebr" },
  { id: "plot15", title: "RSI", color: "#29dfff", lineWidth: 2, style: "linebr" }
];
var metadata = {
  title: "SExI - Super Exhaustion Indicator [Da_Prof]",
  shortTitle: "SExI [Da_Prof]",
  overlay: false
};
var EPS = 1e-10;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var HighestBarsStep = class {
  values = [];
  bars = [];
  pendingValue = NaN;
  pendingBar = -1;
  len;
  constructor(length) {
    this.len = Math.trunc(length);
  }
  step(bar, value) {
    const kept = Number.isFinite(value);
    this.pendingValue = kept ? value : NaN;
    this.pendingBar = kept ? bar : -1;
    const count = this.values.length + (kept ? 1 : 0);
    if (bar < this.len - 1 || count === 0)
      return NaN;
    const at = (j) => j === this.values.length ? value : this.values[j];
    const k = count - 1;
    let best = k;
    for (let j = k - 1; j >= 0 && j > k - this.len; j--)
      if (at(j) > at(best))
        best = j;
    const bestBar = best === this.values.length ? bar : this.bars[best];
    return -(bar - bestBar);
  }
  commit() {
    if (this.pendingBar >= 0) {
      this.values.push(this.pendingValue);
      this.bars.push(this.pendingBar);
      if (this.values.length > this.len * 2 + 1024) {
        this.values = this.values.slice(-this.len);
        this.bars = this.bars.slice(-this.len);
      }
    }
    this.pendingBar = -1;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const ex = cfg.exhaustion;
  const topColor = (t) => t === ex ? "rgb(254, 135, 135)" : t === ex + 1 ? "rgb(255, 92, 92)" : t === ex + 2 ? "rgb(255, 36, 36)" : t >= ex + 3 ? "rgb(200, 0, 0)" : t >= 1 && t < ex ? String(color.rgb(149, 191, 255, 60)) : TRANSPARENT;
  const bottomColor = (t) => t === ex ? String(color.rgb(177, 255, 149, 10)) : t === ex + 1 ? String(color.rgb(156, 255, 121, 7)) : t === ex + 2 ? "rgb(85, 235, 69)" : t >= ex + 3 ? "#25cb0f" : t >= 1 && t < ex ? String(color.rgb(149, 191, 255, 60)) : TRANSPARENT;
  const levels = [
    [cfg.topTrigger, color.black],
    [cfg.topTrigger, TOP_TRIGGER_COLOR],
    [cfg.bottomTrigger, color.black],
    [cfg.bottomTrigger, BOTTOM_TRIGGER_COLOR],
    [cfg.topExtremeTrigger, color.black],
    [cfg.topExtremeTrigger, TOP_EXTREME_COLOR],
    [cfg.bottomExtremeTrigger, color.black],
    [cfg.bottomExtremeTrigger, BOTTOM_EXTREME_COLOR],
    [cfg.topExtremeTrigger + 20, TRANSPARENT],
    [cfg.bottomExtremeTrigger - 20, TRANSPARENT]
  ];
  const topLine = cfg.topExtremeTrigger + 10;
  const bottomLine = cfg.bottomExtremeTrigger - 10;
  const bgAbove = color.maroon;
  const bgBelow = String(color.rgb(45, 255, 52, 60));
  const bgExtremeAbove = "#ffee00d9";
  const bgExtremeBelow = "rgb(2, 255, 166)";
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        rsi: taStep.rsi(cfg.len),
        hb: new HighestBarsStep(cfg.lenAroon + 1),
        aroon: [],
        topA: [],
        bottomA: [],
        plots: Array.from({ length: 16 }, () => []),
        bgColors: [],
        flags: alertConditions.map(() => []),
        times: alertConditions.map(() => []),
        vars: {},
        steps: [],
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.hb];
      s.lists = [s.bgColors, ...s.times];
      s.series = [s.aroon, s.topA, s.bottomA, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const rsi = s.rsi.step(value(b)) ?? NaN;
      const aroon = 100 * (s.hb.step(i, b.high) + cfg.lenAroon) / cfg.lenAroon;
      s.aroon[i] = aroon;
      const prevTop = i > 0 ? s.topA[i - 1] : NaN;
      const prevBottom = i > 0 ? s.bottomA[i - 1] : NaN;
      const prevAroon = i > 0 ? s.aroon[i - 1] : NaN;
      const topA = eq(aroon, 100) && lt(prevAroon, 100) ? prevTop + 1 : eq(aroon, 0) ? 0 : prevTop;
      const bottomA = eq(aroon, 0) && gt(prevAroon, 0) ? prevBottom + 1 : eq(aroon, 100) ? 0 : prevBottom;
      s.topA[i] = topA;
      s.bottomA[i] = bottomA;
      for (let k = 0; k < levels.length; k++) {
        s.plots[k][i] = { time, value: isNaN(rsi) ? NaN : levels[k][0], color: levels[k][1] };
      }
      s.plots[10][i] = { time, value: topLine, color: topA >= 1 ? color.black : TRANSPARENT };
      s.plots[11][i] = { time, value: topLine, color: topA >= 1 ? topColor(topA) : TRANSPARENT };
      s.plots[12][i] = { time, value: bottomLine, color: bottomA >= 1 ? color.black : TRANSPARENT };
      s.plots[13][i] = { time, value: bottomLine, color: bottomA >= 1 ? bottomColor(bottomA) : TRANSPARENT };
      s.plots[14][i] = { time, value: rsi, color: color.black };
      s.plots[15][i] = { time, value: rsi, color: "#29dfff" };
      const topOk = topA >= ex;
      const bottomOk = bottomA >= ex;
      const prxTop = ge(rsi, cfg.topTrigger) && topOk;
      const prxBottom = le(rsi, cfg.bottomTrigger) && bottomOk;
      const prxTopExtreme = ge(rsi, cfg.topExtremeTrigger) && topOk;
      const prxBottomExtreme = le(rsi, cfg.bottomExtremeTrigger) && bottomOk;
      if (prxTop)
        s.bgColors.push({ time, color: bgAbove });
      if (prxBottom)
        s.bgColors.push({ time, color: bgBelow });
      if (prxTopExtreme)
        s.bgColors.push({ time, color: bgExtremeAbove });
      if (prxBottomExtreme)
        s.bgColors.push({ time, color: bgExtremeBelow });
      const anyTop = prxTop || prxTopExtreme;
      const anyBottom = prxBottom || prxBottomExtreme;
      const flags = [anyBottom || anyTop, anyTop, anyBottom, prxTop, prxBottom, prxTopExtreme, prxBottomExtreme];
      for (let k = 0; k < flags.length; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        bgColors: s.bgColors.slice(),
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
  {
    id: "alert0",
    title: "SExI - Any Exhaustion Top or Bottom Triggered",
    message: "{{ticker}} {{interval}}: SExI - Any Exhaustion Top or Bottom Triggered"
  },
  { id: "alert1", title: "SExI - Any Exhaustion Top Triggered", message: "{{ticker}} {{interval}}: SExI - Any Exhaustion Top Triggered" },
  {
    id: "alert2",
    title: "SExI - Any Exhaustion Bottom Triggered",
    message: "{{ticker}} {{interval}}: SExI - Any Exhaustion Bottom Triggered"
  },
  { id: "alert3", title: "SExI - Exhaustion Top", message: "SExI - Exhaustion Top" },
  { id: "alert4", title: "SExI - Exhaustion Bottom", message: "SExI - Exhaustion Bottom" },
  { id: "alert5", title: "SExI - Extreme Exhaustion Top", message: "SExI - Extreme Exhaustion Top" },
  { id: "alert6", title: "SExI - Extreme Exhaustion Bottom", message: "SExI - Extreme Exhaustion Bottom" }
];
var SExISuperExhaustionIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SExISuperExhaustionIndicator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
