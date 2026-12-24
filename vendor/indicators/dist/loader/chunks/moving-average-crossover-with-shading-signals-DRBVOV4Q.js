import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/moving-average-crossover-with-shading-signals.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len1: 5,
  src1: "close",
  ma1Type: "EMA",
  dynamic1: true,
  len2: 20,
  src2: "close",
  ma2Type: "SMA",
  dynamic2: false,
  len3: 50,
  src3: "close",
  ma3Type: "SMA",
  dynamic3: false
};
var inputConfig = [
  { id: "len1", type: "int", title: "Fast MA Length", defval: 5 },
  { id: "src1", type: "source", title: "Source", defval: "close" },
  { id: "ma1Type", type: "string", title: "Type", defval: "EMA", options: ["EMA", "SMA"] },
  { id: "dynamic1", type: "bool", title: "Use Dynamic Source?", defval: true },
  { id: "len2", type: "int", title: "Slow MA Length", defval: 20 },
  { id: "src2", type: "source", title: "Source", defval: "close" },
  { id: "ma2Type", type: "string", title: "Type", defval: "SMA", options: ["EMA", "SMA"] },
  { id: "dynamic2", type: "bool", title: "Use Dynamic Source?", defval: false },
  { id: "len3", type: "int", title: "Trend MA Length", defval: 50 },
  { id: "src3", type: "source", title: "Source", defval: "close" },
  { id: "ma3Type", type: "string", title: "Type", defval: "SMA", options: ["EMA", "SMA"] },
  { id: "dynamic3", type: "bool", title: "Use Dynamic Source?", defval: false }
];
var FAST_COL = String(color.new(color.black, 60));
var SLOW_COL = String(color.new(color.blue, 60));
var plotConfig = [
  { id: "plot0", title: "Fast MA", color: FAST_COL, lineWidth: 1 },
  { id: "plot1", title: "Slow MA", color: SLOW_COL, lineWidth: 1 },
  { id: "plot2", title: "Trend MA", color: color.green, lineWidth: 1 }
];
var metadata = {
  title: "MA Crossover",
  shortTitle: "MA Crossover",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const getMA = (len, type) => type === "EMA" ? taStep.ema(len) : new WindowSma(len);
  const src1 = barSource(cfg.src1);
  const src2 = barSource(cfg.src2);
  const src3 = barSource(cfg.src3);
  const lime = String(color.new(color.lime, 75));
  const yellow = String(color.new(color.yellow, 75));
  const maroon = String(color.new(color.maroon, 75));
  const dynamicSrc = (b, ma) => gt(b.close, ma) ? b.low : b.high;
  const crossed = (a, b, p1, p2) => a > b && p1 <= p2 || a < b && p1 >= p2;
  return {
    fullRunReason: () => isBarSource(cfg.src3) && (cfg.dynamic1 || isBarSource(cfg.src1)) && (cfg.dynamic2 || isBarSource(cfg.src2)) ? null : "source of another study",
    init() {
      const trendPlain = cfg.dynamic3 ? getMA(cfg.len3, cfg.ma3Type) : null;
      const trend = getMA(cfg.len3, cfg.ma3Type);
      const fast = getMA(cfg.len1, cfg.ma1Type);
      const slow = getMA(cfg.len2, cfg.ma2Type);
      const s = {
        trendPlain,
        trend,
        fast,
        slow,
        plots: [[], [], []],
        shading: [],
        markers: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [...trendPlain ? [trendPlain] : [], trend, fast, slow],
        vars: { fsA: NaN, fsB: NaN, stA: NaN, stB: NaN, prevUp: false, prevDown: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [...s.plots, s.shading, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const trendSrc = s.trendPlain ? dynamicSrc(b, s.trendPlain.step(src3(b))) : src3(b);
      const trend = s.trend.step(trendSrc);
      const fast = s.fast.step(cfg.dynamic1 ? dynamicSrc(b, trend) : src1(b));
      const slow = s.slow.step(cfg.dynamic2 ? dynamicSrc(b, trend) : src2(b));
      s.shading[i] = ge(fast, slow) ? gt(slow, trend) ? lime : yellow : lt(slow, trend) ? maroon : yellow;
      const uptrend = ge(fast, slow) && ge(slow, trend);
      const downtrend = le(fast, slow) && le(slow, trend);
      let justCrossed = crossed(fast, slow, v.fsA, v.fsB);
      if (!isNaN(fast) && !isNaN(slow)) {
        v.fsA = fast;
        v.fsB = slow;
      }
      if (!justCrossed) {
        justCrossed = crossed(slow, trend, v.stA, v.stB);
        if (!isNaN(slow) && !isNaN(trend)) {
          v.stA = slow;
          v.stB = trend;
        }
      }
      if (uptrend && justCrossed)
        s.markers.push({ time: t, position: "belowBar", shape: "labelUp", color: color.green, size: "tiny", id: "shape0" });
      if (downtrend && justCrossed)
        s.markers.push({ time: t, position: "aboveBar", shape: "labelDown", color: color.red, size: "tiny", id: "shape1" });
      if (v.prevUp && !uptrend)
        s.markers.push({ time: t, position: "aboveBar", shape: "xcross", color: color.green, size: "tiny", id: "shape2" });
      if (v.prevDown && !downtrend)
        s.markers.push({ time: t, position: "aboveBar", shape: "xcross", color: color.red, size: "tiny", id: "shape3" });
      const flags = s.flags;
      flags[0][i] = uptrend && justCrossed;
      flags[1][i] = downtrend && justCrossed;
      flags[2][i] = v.prevUp && !uptrend;
      flags[3][i] = v.prevDown && !downtrend;
      for (let k = 0; k < 4; k++)
        if (flags[k][i])
          s.times[k].push(t);
      v.prevUp = uptrend;
      v.prevDown = downtrend;
      s.plots[0][i] = { time: t, value: fast, color: FAST_COL };
      s.plots[1][i] = { time: t, value: slow, color: SLOW_COL };
      s.plots[2][i] = { time: t, value: trend, color: ge(b.close, trend) ? color.green : color.red };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        // fill(ma1, ma2, color = Shading)
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: s.shading.slice() }],
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Long Entry", message: "Buy" },
  { id: "alert1", title: "Short Entry", message: "Sell" },
  { id: "alert2", title: "Exit Long", message: "Exit Long" },
  { id: "alert3", title: "Exit Short", message: "Exit Short" }
];
var MovingAverageCrossoverWithShadingSignals = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MovingAverageCrossoverWithShadingSignals,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
