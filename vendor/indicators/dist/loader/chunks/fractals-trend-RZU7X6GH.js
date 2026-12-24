import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fractals-trend.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  showFractals: true,
  fractalLength: 5,
  storage: 3,
  bandsType: "avg",
  colorSup: color.aqua,
  colorRes: color.orange,
  shadow: 80
};
var inputConfig = [
  { id: "showFractals", type: "bool", title: "Show Fractals", defval: true },
  { id: "fractalLength", type: "int", title: "Fractals Detection Length", defval: 5 },
  { id: "storage", type: "int", title: "Fractals Storage Qty", defval: 3 },
  { id: "bandsType", type: "string", title: "Bands Type", defval: "avg", options: ["avg", "min/max", "median"] },
  { id: "colorSup", type: "color", title: "Support Color", defval: color.aqua },
  { id: "colorRes", type: "color", title: "Resistance Color", defval: color.orange },
  { id: "shadow", type: "int", title: "Shadow Transparency", defval: 80 }
];
var plotConfig = [
  { id: "plot0", title: "Fractal Line", color: color.aqua, lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "hl2", color: "transparent", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Fractals Trend [BigBeluga]",
  shortTitle: "Fractals Trend [BigBeluga]",
  overlay: true
};
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > 1e-10);
function arrAvg(a) {
  if (a.length === 0)
    return NaN;
  let s = 0;
  for (const v of a)
    s += v;
  return s / a.length;
}
function arrMedian(a) {
  if (a.length === 0)
    return NaN;
  const s = [...a].sort((x, y) => x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[m] : (s[m - 1] + s[m]) / 2;
}
var arrMax = (a) => a.length === 0 ? NaN : Math.max(...a);
var arrMin = (a) => a.length === 0 ? NaN : Math.min(...a);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { fractalLength: len, storage, bandsType } = cfg;
  const resLabel = String(color.new(cfg.colorRes, 50));
  const supLabel = String(color.new(cfg.colorSup, 50));
  return {
    init() {
      const highest = new WindowExtreme(false, len * 2 + 1);
      const lowest = new WindowExtreme(true, len * 2 + 1);
      const s = {
        highest,
        lowest,
        lineUpper: [],
        lineLower: [],
        trend: [],
        fractalLine: [],
        hl2: [],
        topColor: [],
        plot0: [],
        plot1: [],
        flags: [[], []],
        times: [[], []],
        markers: [],
        steps: [highest, lowest],
        // var FracrtalsUpper = array.new<float>(fCount, 0); var FracrtalsLower = array.new<float>(fCount, 0)
        vars: { upperArr: new Array(storage).fill(0), lowerArr: new Array(storage).fill(0), trend: false },
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers];
      s.series = [s.lineUpper, s.lineLower, s.trend, s.fractalLine, s.hl2, s.topColor, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { upperArr, lowerArr } = v;
      const b = bars[i];
      const highest = s.highest.step(b.high);
      const lowest = s.lowest.step(b.low);
      const hBack = i >= len ? bars[i - len].high : NaN;
      const lBack = i >= len ? bars[i - len].low : NaN;
      const upperF = ge(hBack, highest);
      const lowerF = ge(lowest, lBack);
      if (upperF)
        upperArr.push(hBack);
      else if (lowerF)
        lowerArr.push(lBack);
      else if (upperArr.length > storage)
        upperArr.shift();
      else if (lowerArr.length > storage)
        lowerArr.shift();
      const lineUpper = bandsType === "avg" ? arrAvg(upperArr) : bandsType === "min/max" ? arrMax(upperArr) : arrMedian(upperArr);
      const lineLower = bandsType === "avg" ? arrAvg(lowerArr) : bandsType === "min/max" ? arrMin(lowerArr) : arrMedian(lowerArr);
      s.lineUpper[i] = lineUpper;
      s.lineLower[i] = lineLower;
      const close = b.close;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      if (i > 0 && close > lineUpper && prevClose <= s.lineUpper[i - 1])
        v.trend = true;
      if (i > 0 && close < lineLower && prevClose >= s.lineLower[i - 1])
        v.trend = false;
      const trend = v.trend;
      s.trend[i] = trend;
      const t = b.time;
      const hl2 = (b.high + b.low) / 2;
      const fractalLine = trend ? lineLower : lineUpper;
      s.fractalLine[i] = fractalLine;
      s.hl2[i] = hl2;
      const trendColor = trend ? cfg.colorSup : cfg.colorRes;
      const prevTrend = i > 0 ? s.trend[i - 1] : false;
      s.plot0[i] = { time: t, value: trend !== prevTrend ? NaN : fractalLine, color: trendColor };
      s.plot1[i] = { time: t, value: hl2 };
      s.topColor[i] = String(color.new(trendColor, cfg.shadow));
      if (cfg.showFractals && i >= 5) {
        const tShift = bars[i - 5].time;
        if (upperF)
          s.markers.push({ time: tShift, position: "aboveBar", shape: "labelDown", color: resLabel, size: "tiny" });
        if (lowerF)
          s.markers.push({ time: tShift, position: "belowBar", shape: "labelUp", color: supLabel, size: "tiny" });
      }
      const up = trend !== prevTrend && trend;
      const down = trend !== prevTrend && !trend;
      s.flags[0][i] = up;
      s.flags[1][i] = down;
      if (up)
        s.times[0].push(t);
      if (down)
        s.times[1].push(t);
    },
    copyVars: (v) => ({ upperArr: v.upperArr.slice(), lowerArr: v.lowerArr.slice(), trend: v.trend }),
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [{
          plot1: "plot0",
          plot2: "plot1",
          gradient: {
            topValue: s.fractalLine.slice(),
            bottomValue: s.hl2.slice(),
            topColor: s.topColor.slice(),
            bottomColor: new Array(n).fill(null)
          }
        }],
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
  { id: "alert0", title: "Trend Up", message: "Alert Fired!" },
  { id: "alert1", title: "Trend Down", message: "Alert Fired!" }
];
var FractalsTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  FractalsTrend,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
