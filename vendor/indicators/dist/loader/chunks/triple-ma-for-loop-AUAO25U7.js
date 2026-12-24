import {
  AlmaStep,
  WindowSma,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/triple-ma-for-loop.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  maLen: 45,
  src: "close",
  maType: "EMA",
  sl: 5,
  el: 55,
  thrUp: 45,
  thrDown: 0,
  paint: false,
  colScheme: "Default"
};
var inputConfig = [
  { id: "maLen", type: "int", title: "MA Length", defval: 45 },
  { id: "src", type: "source", title: "MA Source", defval: "close" },
  { id: "maType", type: "string", title: "MA Type", defval: "EMA", options: ["SMA", "EMA", "SMMA", "WMA", "VWMA", "LSMA", "HMA", "ALMA"] },
  { id: "sl", type: "int", title: "Loop Start", defval: 5 },
  { id: "el", type: "int", title: "Loop End", defval: 55 },
  { id: "thrUp", type: "float", title: "Threshold Uptrend", defval: 45 },
  { id: "thrDown", type: "float", title: "Threshold Downtrend", defval: 0 },
  { id: "paint", type: "bool", title: "Colour Candles?", defval: false },
  { id: "colScheme", type: "string", title: "Color Scheme", defval: "Default", options: ["Default", "Modern", "Cool", "Alternate", "Bright"] }
];
var SCHEMES = {
  Default: ["#00ff73", "#ff0040"],
  Modern: ["#23d7e4", "#e11179"],
  Cool: ["#00ffcc", "#1600db"],
  Alternate: ["#00ff80", "#ff6600"],
  Bright: ["#e8ec00", "#f200fa"]
};
var plotConfig = [
  { id: "plot0", title: "FL Histogram", color: "#00ff73", lineWidth: 3 },
  { id: "plot1", title: "Threshold Uptrend", color: String(color.new("#00ff73", 50)), lineWidth: 2 },
  { id: "plot2", title: "Threshold Downtrend", color: String(color.new("#ff0040", 50)), lineWidth: 2 },
  // Pine force_overlay = true: the two SMA plots (and so their fill) are drawn on the price pane
  { id: "plot3", title: "SMA", color: "#00ff73", lineWidth: 2, forceOverlay: true },
  { id: "plot4", title: "SMA [2]", color: "#00ff73", lineWidth: 2, forceOverlay: true }
];
var metadata = {
  title: "Triple MA For Loop [SeerQuant]",
  shortTitle: "TMA FL",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
function maStep(maType, length) {
  switch (maType) {
    case "SMA": {
      const m = new WindowSma(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "SMMA": {
      const m = taStep.rma(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "WMA": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, length), commit: () => m.commit() };
    }
    case "VWMA":
      return new WindowVwma(length);
    case "LSMA": {
      const m = taStep.linreg(length, 0);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "HMA": {
      const w1 = taStep.wma();
      const w2 = taStep.wma();
      const w3 = taStep.wma();
      const half = Math.floor(length / 2);
      const root = Math.floor(Math.sqrt(length));
      return {
        step: (v) => {
          const a = w1.step(v, half);
          const b = w2.step(v, length);
          return w3.step(2 * a - b, root);
        },
        commit: () => {
          w1.commit();
          w2.commit();
          w3.commit();
        }
      };
    }
    case "ALMA": {
      const m = new AlmaStep(length, 0.85, 6);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "EMA":
    default: {
      const m = taStep.ema(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
  }
}
function tmaStep(maType, length) {
  const m1 = maStep(maType, length);
  const m2 = maStep(maType, length);
  const m3 = maStep(maType, length);
  return {
    step: (v, vol) => {
      const a = m1.step(v, vol);
      const b = m2.step(a, vol);
      const c = m3.step(b, vol);
      return 3 * (a - b) + c;
    },
    commit: () => {
      m1.commit();
      m2.commit();
      m3.commit();
    }
  };
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const [bull, bear] = SCHEMES[cfg.colScheme] ?? SCHEMES.Default;
  const value = barSource(cfg.src);
  const upCol = String(color.new(bull, 50));
  const downCol = String(color.new(bear, 50));
  const step = cfg.sl <= cfg.el ? 1 : -1;
  const future = Math.min(cfg.sl, cfg.el) < 0;
  return {
    fullRunReason: () => !isBarSource(cfg.src) ? "source of another study" : future ? "negative loop index reads the next bars" : null,
    init(bars) {
      const tma = tmaStep(cfg.maType, cfg.maLen);
      const smaStep = new WindowSma(14);
      const s = {
        tmaStep: tma,
        smaStep,
        tma: [],
        sma: [],
        plots: [[], [], [], [], []],
        fill: [],
        bar: [],
        markers: [],
        steps: [tma, smaStep],
        vars: { c: null, prevTrendState: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.tma, s.sma, ...s.plots, s.fill, s.bar];
      if (future) {
        const all = tmaStep(cfg.maType, cfg.maLen);
        for (let j = 0; j < bars.length; j++) {
          s.tma[j] = all.step(value(bars[j]), bars[j].volume ?? NaN);
          all.commit();
        }
      }
      return s;
    },
    copyVars: (v) => ({ ...v }),
    bar(s, b, bars) {
      const bar = bars[b];
      const n = bars.length;
      const src = value(bar);
      const tma = s.tma;
      tma[b] = s.tmaStep.step(src, bar.volume ?? NaN);
      const sma = s.smaStep.step(bar.close);
      s.sma[b] = sma;
      const v = s.vars;
      let sum = 0;
      for (let i = cfg.sl; step > 0 ? i <= cfg.el : i >= cfg.el; i += step) {
        const past = b - i >= 0 && b - i < n ? tma[b - i] : NaN;
        sum += gt(src, past) ? 1 : -1;
      }
      if (gt(sum, cfg.thrUp))
        v.c = bull;
      if (lt(sum, cfg.thrDown))
        v.c = bear;
      const c = v.c;
      const current = gt(sum, cfg.thrUp) ? 1 : lt(sum, cfg.thrDown) ? -1 : 0;
      const bullishTransition = v.prevTrendState !== 1 && current === 1;
      const bearishTransition = v.prevTrendState !== -1 && current === -1;
      if (bullishTransition || bearishTransition)
        v.prevTrendState = current;
      const t = bar.time;
      const lo = sma - sma * 0.075;
      if (bullishTransition && !isNaN(lo)) {
        s.markers.push({
          time: t,
          position: "atPriceBottom",
          price: lo,
          shape: "labelUp",
          color: bull,
          text: "\u25B2",
          textColor: "#000000",
          size: "small",
          forceOverlay: true
        });
      }
      const hi = sma + sma * 0.075;
      if (bearishTransition && !isNaN(hi)) {
        s.markers.push({
          time: t,
          position: "atPriceTop",
          price: hi,
          shape: "labelDown",
          color: bear,
          text: "\u25BC",
          textColor: "#000000",
          size: "small",
          forceOverlay: true
        });
      }
      const lineCol = c ?? "transparent";
      s.plots[0][b] = { time: t, value: sum, color: lineCol };
      s.plots[1][b] = { time: t, value: cfg.thrUp, color: upCol };
      s.plots[2][b] = { time: t, value: cfg.thrDown, color: downCol };
      s.plots[3][b] = { time: t, value: sma, color: lineCol };
      s.plots[4][b] = { time: t, value: b >= 2 ? s.sma[b - 2] : NaN, color: lineCol };
      s.fill[b] = String(color.new(c, 70));
      s.bar[b] = c === null ? null : { time: t, color: c };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice()
        },
        fills: [{ plot1: "plot3", plot2: "plot4", colors: s.fill.slice() }],
        markers: s.markers.slice(),
        barColors: cfg.paint ? s.bar.filter((x) => x !== null) : []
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
var TripleMaForLoop = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TripleMaForLoop,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
