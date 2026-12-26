import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/advanced-dual-hull-cross-suite-v6-precision-signals.ts
import { taStep, color, str } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  src1: "close",
  mode1: "Hma",
  len1: 14,
  vis1: true,
  colorUp1: "#00ff00",
  colorDown1: "#ff0000",
  thick1: 2,
  src2: "close",
  mode2: "Thma",
  len2: 16,
  vis2: true,
  colorUp2: "#00bcd4",
  colorDown2: "#e91e63",
  thick2: 2
};
var MODES = ["Hma", "Thma", "Ehma"];
var inputConfig = [
  { id: "src1", type: "source", title: "Source", defval: "close", group: "Suite 1 (Slow/Base)" },
  { id: "mode1", type: "string", title: "Variation", defval: "Hma", options: MODES, group: "Suite 1 (Slow/Base)" },
  { id: "len1", type: "int", title: "Length", defval: 14, group: "Suite 1 (Slow/Base)" },
  { id: "vis1", type: "bool", title: "Show Suite 1?", defval: true, group: "Suite 1 (Slow/Base)" },
  { id: "colorUp1", type: "color", title: "Color Up", defval: "#00ff00", group: "Suite 1 (Slow/Base)" },
  { id: "colorDown1", type: "color", title: "Color Down", defval: "#ff0000", group: "Suite 1 (Slow/Base)" },
  { id: "thick1", type: "int", title: "Thickness", defval: 2, min: 1, max: 5, group: "Suite 1 (Slow/Base)" },
  { id: "src2", type: "source", title: "Source", defval: "close", group: "Suite 2 (Fast/Cross)" },
  { id: "mode2", type: "string", title: "Variation", defval: "Thma", options: MODES, group: "Suite 2 (Fast/Cross)" },
  { id: "len2", type: "int", title: "Length", defval: 16, group: "Suite 2 (Fast/Cross)" },
  { id: "vis2", type: "bool", title: "Show Suite 2?", defval: true, group: "Suite 2 (Fast/Cross)" },
  { id: "colorUp2", type: "color", title: "Color Up", defval: "#00bcd4", group: "Suite 2 (Fast/Cross)" },
  { id: "colorDown2", type: "color", title: "Color Down", defval: "#e91e63", group: "Suite 2 (Fast/Cross)" },
  { id: "thick2", type: "int", title: "Thickness", defval: 2, min: 1, max: 5, group: "Suite 2 (Fast/Cross)" }
];
var plotConfig = [
  { id: "plot0", title: "Suite 1 Line", color: "#00ff00", lineWidth: 2 },
  { id: "plot1", title: "Suite 2 Line", color: "#00bcd4", lineWidth: 2 }
];
var metadata = {
  title: "Advanced Dual Hull Cross Suite v6 - Precision Signals",
  shortTitle: "Advanced Dual Hull Cross Suite v6 - Precision Signals",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function wmaStep(length) {
  const m = taStep.wma();
  return { step: (v) => m.step(v, length), commit: () => m.commit() };
}
function hullStep(mode, length) {
  switch (mode) {
    case "Hma": {
      const a = wmaStep(length / 2), b = wmaStep(length), c = wmaStep(Math.round(Math.sqrt(length)));
      return { step: (v) => {
        const x = a.step(v);
        const y = b.step(v);
        return c.step(2 * x - y);
      }, steps: [a, b, c] };
    }
    case "Ehma": {
      const a = taStep.ema(length / 2), b = taStep.ema(length), c = taStep.ema(Math.round(Math.sqrt(length)));
      return { step: (v) => {
        const x = a.step(v);
        const y = b.step(v);
        return c.step(2 * x - y);
      }, steps: [a, b, c] };
    }
    case "Thma": {
      const l = length / 2;
      const a = wmaStep(l / 3), b = wmaStep(l / 2), c = wmaStep(l), d = wmaStep(l);
      return {
        step: (v) => {
          const x = a.step(v);
          const y = b.step(v);
          const z = c.step(v);
          return d.step(x * 3 - y - z);
        },
        steps: [a, b, c, d]
      };
    }
    default:
      return { step: () => NaN, steps: [] };
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value1 = barSource(cfg.src1);
  const value2 = barSource(cfg.src2);
  const val = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src1) && isBarSource(cfg.src2) ? null : "source of another study",
    init() {
      const hull1 = hullStep(cfg.mode1, cfg.len1);
      const hull2 = hullStep(cfg.mode2, cfg.len2);
      const buy = taStep.crossover();
      const sell = taStep.crossunder();
      const s = {
        hull1,
        hull2,
        buy,
        sell,
        m1: [],
        m2: [],
        plot0: [],
        plot1: [],
        markers: [],
        alertCalls: [],
        steps: [...hull1.steps, ...hull2.steps, buy, sell],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.alertCalls];
      s.series = [s.m1, s.m2, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const h1 = s.hull1.step(value1(b));
      const h2 = s.hull2.step(value2(b));
      s.m1[i] = h1;
      s.m2[i] = h2;
      const isBuy = s.buy.step(h2, h1);
      const isSell = s.sell.step(h2, h1);
      const up1 = i > 0 && gt(h1, s.m1[i - 1]);
      const up2 = i > 0 && gt(h2, s.m2[i - 1]);
      s.plot0[i] = { time: b.time, value: cfg.vis1 ? val(h1) : NaN, color: up1 ? cfg.colorUp1 : cfg.colorDown1 };
      s.plot1[i] = { time: b.time, value: cfg.vis2 ? val(h2) : NaN, color: up2 ? cfg.colorUp2 : cfg.colorDown2 };
      if (isBuy)
        s.alertCalls.push({ time: b.time, message: "Bullish Cross at " + str.tostring(h2), freq: "once_per_bar_close" });
      if (isSell)
        s.alertCalls.push({ time: b.time, message: "Bearish Cross at " + str.tostring(h2), freq: "once_per_bar_close" });
      const price = val(h2);
      if (Number.isNaN(price))
        return;
      if (isBuy) {
        s.markers.push({
          time: b.time,
          position: "atPriceBottom",
          price,
          shape: "labelUp",
          color: color.green,
          text: "BUY",
          textColor: color.white,
          size: "small"
        });
      }
      if (isSell) {
        s.markers.push({
          time: b.time,
          position: "atPriceTop",
          price,
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: color.white,
          size: "small"
        });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        alertCalls: s.alertCalls.slice()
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
var AdvancedDualHullCrossSuite = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  AdvancedDualHullCrossSuite,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
