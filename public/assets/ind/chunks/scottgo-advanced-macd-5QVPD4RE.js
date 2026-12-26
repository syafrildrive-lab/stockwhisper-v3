import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/scottgo-advanced-macd.ts
import {
  taStep,
  getSourceSeries,
  color
} from "oakscriptjs";
var defaultInputs = {
  src: "close",
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  oscType: "EMA",
  sigType: "EMA",
  showShadow: true,
  shadowColorUp: "rgba(76, 175, 80, 0.15)",
  shadowColorDown: "rgba(242, 54, 69, 0.15)",
  showCrossoverMarkers: true,
  showCrossoverCircles: true,
  circleColor: "rgba(255, 255, 255, 0.8)"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "fastLength", type: "int", title: "Fast length", defval: 12, min: 1 },
  { id: "slowLength", type: "int", title: "Slow length", defval: 26, min: 1 },
  { id: "signalLength", type: "int", title: "Signal length", defval: 9, min: 1 },
  { id: "oscType", type: "string", title: "Oscillator MA type", defval: "EMA", options: ["EMA", "SMA"] },
  { id: "sigType", type: "string", title: "Signal MA type", defval: "EMA", options: ["EMA", "SMA"] },
  { id: "showShadow", type: "bool", title: "Show Crossover Shadow", defval: true },
  { id: "shadowColorUp", type: "color", title: "Up Shadow Color", defval: "rgba(76, 175, 80, 0.15)" },
  { id: "shadowColorDown", type: "color", title: "Down Shadow Color", defval: "rgba(242, 54, 69, 0.15)" },
  { id: "showCrossoverMarkers", type: "bool", title: "Show MACD/Signal Crossover Markers (Arrows & Dot)", defval: true },
  { id: "showCrossoverCircles", type: "bool", title: "Show Crossover Dot", defval: true },
  { id: "circleColor", type: "color", title: "Dot Color & Opacity (0=Solid)", defval: "rgba(255, 255, 255, 0.8)" }
];
var plotConfig = [
  { id: "plot0", title: "Histogram", color: "#2962FF", lineWidth: 1, style: "columns" },
  { id: "plot1", title: "MACD", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "Signal line", color: "#ff6d00", lineWidth: 1 },
  { id: "plot3", title: "ShadowFill", color: String(color.new(color.gray, 100)), lineWidth: 1 }
];
var metadata = {
  title: "MACD: Clean Visuals (Fixed Arrows)",
  shortTitle: "MACD",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const ma = (len, type) => type === "EMA" ? taStep.ema(len) : new WindowSma(len);
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const noFill = String(color.new(color.white, 100));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init(bars) {
      const fast = ma(cfg.fastLength, cfg.oscType);
      const slow = ma(cfg.slowLength, cfg.oscType);
      const sig = ma(cfg.signalLength, cfg.sigType);
      const crossUp = taStep.crossover();
      const crossDown = taStep.crossunder();
      const crossZero = taStep.cross();
      const s = {
        fast,
        slow,
        sig,
        crossUp,
        crossDown,
        crossZero,
        ext: isBarSource(cfg.src) ? null : getSourceSeries(bars, cfg.src).toArray(),
        macdArr: [],
        histArr: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        fillColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [fast, slow, sig, crossUp, crossDown, crossZero],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.macdArr, s.histArr, s.plot0, s.plot1, s.plot2, s.plot3, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const v = s.ext ? s.ext[i] : value(bars[i]);
      const num = (x) => x ?? NaN;
      const macd = num(s.fast.step(v)) - num(s.slow.step(v));
      const signal = num(s.sig.step(macd));
      const h = macd - signal;
      s.macdArr[i] = macd;
      s.histArr[i] = h;
      const up = s.crossUp.step(macd, signal);
      const down = s.crossDown.step(macd, signal);
      const cz = s.crossZero.step(macd, 0);
      const h1 = i > 0 ? s.histArr[i - 1] : NaN;
      const hColor = ge(h, 0) ? gt(h, h1) ? "#26a69a" : "#b2dfdb" : gt(h, h1) ? "#ffcdd2" : "#ff5252";
      s.plot0[i] = { time: t, value: fin(h), color: hColor };
      [ge(h1, 0) && lt(h, 0), le(h1, 0) && gt(h, 0)].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(t);
      });
      s.plot1[i] = { time: t, value: fin(macd) };
      s.plot2[i] = { time: t, value: fin(signal) };
      s.plot3[i] = { time: t, value: cfg.showShadow ? fin(macd) : NaN };
      s.fillColors[i] = cfg.showShadow ? gt(macd, signal) ? cfg.shadowColorUp : cfg.shadowColorDown : noFill;
      if (cfg.showCrossoverCircles && (up || down) && Number.isFinite(signal)) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: signal, shape: "circle", color: cfg.circleColor, size: "small", id: "shape0" });
      }
      if (cfg.showCrossoverMarkers && up && Number.isFinite(signal - 5e-3)) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: signal - 5e-3, shape: "triangleUp", color: color.lime, size: "small", id: "shape1" });
      }
      if (cfg.showCrossoverMarkers && down && Number.isFinite(signal + 5e-3)) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: signal + 5e-3, shape: "triangleDown", color: color.red, size: "small", id: "shape2" });
      }
      const m1 = i > 0 ? s.macdArr[i - 1] : NaN;
      if (cfg.showCrossoverMarkers && cz && gt(macd, m1)) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: -0.01, shape: "circle", color: color.green, size: "tiny", id: "shape3" });
      }
      if (cfg.showCrossoverMarkers && cz && lt(macd, m1)) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: 0.01, shape: "diamond", color: color.red, size: "tiny", id: "shape4" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        hlines: [{ value: 0, options: { title: "Zero", color: "#787b8680", linestyle: "dashed" } }],
        // fill(plotShadow, plotSignal, color = fillColor, title = "Crossover Shadow")
        fills: [{ plot1: "plot3", plot2: "plot2", options: { title: "Crossover Shadow" }, colors: s.fillColors.slice() }],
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
  { id: "alert0", title: "Rising to falling", message: "MACD histogram switched from a rising to falling state" },
  { id: "alert1", title: "Falling to rising", message: "MACD histogram switched from a falling to rising state" }
];
var ScottgoAdvancedMacd = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ScottgoAdvancedMacd,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
