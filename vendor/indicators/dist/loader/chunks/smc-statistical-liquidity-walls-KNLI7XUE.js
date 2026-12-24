import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/smc-statistical-liquidity-walls.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 20,
  src: "close",
  colPrem: "#f23645",
  colDisc: "#089981",
  colEq: color.gray,
  centerAlpha: 100,
  edgeAlpha: 45,
  steepness: 2.5,
  midpoint: 1.5
};
var inputConfig = [
  { id: "len", type: "int", title: "Range Period", defval: 20, group: "Calculation" },
  { id: "src", type: "source", title: "Source", defval: "close", group: "Calculation" },
  { id: "colPrem", type: "color", title: "Premium (Resistance)", defval: "#f23645", group: "Wall Colors" },
  { id: "colDisc", type: "color", title: "Discount (Support)", defval: "#089981", group: "Wall Colors" },
  { id: "colEq", type: "color", title: "Equilibrium Line", defval: color.gray, group: "Wall Colors" },
  { id: "centerAlpha", type: "float", title: "Center Transparency (Clear)", defval: 100, min: 0, max: 100, group: "Wall Density (Opacity)" },
  { id: "edgeAlpha", type: "float", title: "Edge Transparency (Solid)", defval: 45, min: 0, max: 100, group: "Wall Density (Opacity)" },
  { id: "steepness", type: "float", title: "Wall Steepness", defval: 2.5, min: 0.1, max: 10, group: "Density Curve" },
  { id: "midpoint", type: "float", title: "Wall Start Point (SD)", defval: 1.5, min: 0, max: 3, group: "Density Curve" }
];
var plotConfig = [
  { id: "plot0", title: "EQ", color: color.gray, lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Upper 1 SD", color: color.blue, lineWidth: 1, display: "none" },
  { id: "plot2", title: "Upper 2 SD", color: color.blue, lineWidth: 1, display: "none" },
  { id: "plot3", title: "Upper 3 SD", color: color.blue, lineWidth: 1, display: "none" },
  { id: "plot4", title: "Lower 1 SD", color: color.blue, lineWidth: 1, display: "none" },
  { id: "plot5", title: "Lower 2 SD", color: color.blue, lineWidth: 1, display: "none" },
  { id: "plot6", title: "Lower 3 SD", color: color.blue, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "SMC Statistical Liquidity Walls [PhenLabs]",
  shortTitle: "Liq Walls - PhenLabs",
  overlay: true
};
var EPS = 1e-10;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function invertedSigmoid(x, k, x0, startA, endA) {
  const sigmoidRaw = 1 / (1 + Math.exp(-k * (x - x0)));
  const alpha = startA - (startA - endA) * sigmoidRaw;
  return Math.min(Math.max(alpha, 0), 100);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const source = barSource(cfg.src);
  const a = [0, 1, 2, 3].map((x) => invertedSigmoid(x, cfg.steepness, cfg.midpoint, cfg.centerAlpha, cfg.edgeAlpha));
  const cp = a.map((t) => String(color.new(cfg.colPrem, t)));
  const cd = a.map((t) => String(color.new(cfg.colDisc, t)));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        sma: new WindowSma(cfg.len),
        dev: new WindowStdev(cfg.len),
        tr: taStep.tr(false),
        values: Array.from({ length: 7 }, () => []),
        plots: Array.from({ length: 7 }, () => []),
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.sma, s.dev, s.tr];
      s.lists = s.times;
      s.series = [...s.values, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = source(b);
      const basis = s.sma.step(v);
      const dev = s.dev.step(v);
      const tr = s.tr.step(b.high, b.low, b.close);
      const safeDev = eq(dev, 0) ? tr : dev;
      const vals = s.values;
      vals[0][i] = basis;
      vals[1][i] = basis + safeDev;
      vals[2][i] = basis + safeDev * 2;
      vals[3][i] = basis + safeDev * 3;
      vals[4][i] = basis - safeDev;
      vals[5][i] = basis - safeDev * 2;
      vals[6][i] = basis - safeDev * 3;
      const time = b.time;
      s.plots[0][i] = { time, value: basis, ...cfg.colEq ? { color: cfg.colEq } : {} };
      for (let k = 1; k < 7; k++)
        s.plots[k][i] = { time, value: vals[k][i] };
      const prem = ge(b.high, vals[2][i]);
      const disc = le(b.low, vals[5][i]);
      s.flags[0][i] = prem;
      s.flags[1][i] = disc;
      if (prem)
        s.times[0].push(time);
      if (disc)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const [basis, u1, u2, u3, l1, l2, l3] = s.values;
      const p = s.plots;
      const same = (c) => new Array(n).fill(c);
      const gradient = (top, bottom, topColor, bottomColor) => ({
        topValue: top.slice(),
        bottomValue: bottom.slice(),
        topColor: same(topColor),
        bottomColor: same(bottomColor)
      });
      const fills = [
        { plot1: "plot0", plot2: "plot1", options: { title: "Prem Wall 1" }, gradient: gradient(u1, basis, cp[1], cp[0]) },
        { plot1: "plot1", plot2: "plot2", options: { title: "Prem Wall 2" }, gradient: gradient(u2, u1, cp[2], cp[1]) },
        { plot1: "plot2", plot2: "plot3", options: { title: "Prem Wall 3" }, gradient: gradient(u3, u2, cp[3], cp[2]) },
        { plot1: "plot0", plot2: "plot4", options: { title: "Disc Wall 1" }, gradient: gradient(basis, l1, cd[0], cd[1]) },
        { plot1: "plot4", plot2: "plot5", options: { title: "Disc Wall 2" }, gradient: gradient(l1, l2, cd[1], cd[2]) },
        { plot1: "plot5", plot2: "plot6", options: { title: "Disc Wall 3" }, gradient: gradient(l2, l3, cd[2], cd[3]) }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice(),
          plot6: p[6].slice()
        },
        fills,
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
  { id: "alert0", title: "Hit Premium Wall", message: "Price touched the solid Premium Liquidity Wall" },
  { id: "alert1", title: "Hit Discount Wall", message: "Price touched the solid Discount Liquidity Wall" }
];
var SmcStatisticalLiquidityWalls = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SmcStatisticalLiquidityWalls,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
