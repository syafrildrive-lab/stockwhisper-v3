import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/harmonic-periodicity-matrix.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  cycleLen: 20,
  smooth: 6,
  upColor: "#089981",
  dnColor: "#F23645",
  midColor: "#787b86"
};
var inputConfig = [
  {
    id: "cycleLen",
    type: "int",
    title: "Primary Cycle Length",
    defval: 20,
    min: 2,
    tooltip: "The core lookback period for detecting market cycles."
  },
  { id: "smooth", type: "int", title: "Smoothing Factor", defval: 6, min: 1, tooltip: "Smooths out the noise in the cycle wave." },
  { id: "upColor", type: "color", title: "Bullish Wave", defval: "#089981" },
  { id: "dnColor", type: "color", title: "Bearish Wave", defval: "#F23645" },
  { id: "midColor", type: "color", title: "Equilibrium", defval: "#787b86" }
];
var SIGNAL_COLOR = String(color.new(color.gray, 40));
var plotConfig = [
  { id: "plot0", title: "Harmonic Cycle", color: "#787b86", lineWidth: 3 },
  { id: "plot1", title: "Signal Line", color: SIGNAL_COLOR, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_ob", price: 25, title: "Overbought", color: String(color.new("#F23645", 70)), linestyle: "dashed" },
  { id: "hline_os", price: -25, title: "Oversold", color: String(color.new("#089981", 70)), linestyle: "dashed" },
  { id: "hline_mid", price: 0, title: "Equilibrium", color: String(color.new(color.gray, 50)), linestyle: "dotted" },
  { id: "hline_top", price: 50, title: "Level", color: "#787B86", linestyle: "dashed", display: "none" },
  { id: "hline_bottom", price: -50, title: "Level", color: "#787B86", linestyle: "dashed", display: "none" }
];
var fillConfig = [
  { id: "fill_ob", plot1: "hline_ob", plot2: "hline_top", color: String(color.new("#F23645", 90)), title: "OB Zone" },
  { id: "fill_os", plot1: "hline_os", plot2: "hline_bottom", color: String(color.new("#089981", 90)), title: "OS Zone" }
];
var metadata = {
  title: "Harmonic Periodicity Matrix [Pineify]",
  shortTitle: "Harmonic Periodicity Matrix",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const ribbonUp = String(color.new(cfg.upColor, 75));
  const ribbonDn = String(color.new(cfg.dnColor, 75));
  return {
    init() {
      const s = {
        // Three stochastic %K: cycleLen, max(2, round(cycleLen * 1.5)), max(2, round(cycleLen / 2))
        stochs: [cfg.cycleLen, Math.max(2, Math.round(cfg.cycleLen * 1.5)), Math.max(2, Math.round(cfg.cycleLen / 2))].map((l) => taStep.stoch(l)),
        wma: taStep.wma(),
        ema: taStep.ema(cfg.smooth * 2),
        cycleWave: [],
        signalLine: [],
        plot0: [],
        plot1: [],
        ribbon: [],
        markers: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [...s.stochs, s.wma, s.ema];
      s.lists = [s.markers];
      s.series = [s.cycleWave, s.signalLine, s.plot0, s.plot1, s.ribbon];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const st = s.stochs;
      const stoch1 = st[0].step(b.close, b.high, b.low);
      const stoch2 = st[1].step(b.close, b.high, b.low);
      const stoch3 = st[2].step(b.close, b.high, b.low);
      const avgCycle = (stoch1 + stoch2 + stoch3) / 3;
      const w = s.wma.step(avgCycle, cfg.smooth) - 50;
      const sig = s.ema.step(w);
      s.cycleWave[i] = w;
      s.signalLine[i] = sig;
      const gradColor = gt(w, 0) ? color.from_gradient(w, 0, 40, cfg.midColor, cfg.upColor) : color.from_gradient(w, -40, 0, cfg.midColor, cfg.dnColor);
      s.plot0[i] = { time: b.time, value: w, color: gradColor };
      s.plot1[i] = { time: b.time, value: sig, color: SIGNAL_COLOR };
      s.ribbon[i] = gt(w, sig) ? ribbonUp : ribbonDn;
      if (i > 0) {
        const crossUp = w > sig && s.cycleWave[i - 1] <= s.signalLine[i - 1];
        const crossDn = w < sig && s.cycleWave[i - 1] >= s.signalLine[i - 1];
        if (crossUp && lt(w, -15)) {
          s.markers.push({ time: b.time, position: "atPriceMiddle", price: w - 8, shape: "circle", color: cfg.upColor, size: "tiny", id: "shape0" });
        }
        if (crossDn && gt(w, 15)) {
          s.markers.push({ time: b.time, position: "atPriceMiddle", price: w + 8, shape: "circle", color: cfg.dnColor, size: "tiny", id: "shape1" });
        }
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [
          { value: 25, options: { title: "Overbought", color: String(color.new(cfg.dnColor, 70)), linestyle: "dashed" } },
          { value: -25, options: { title: "Oversold", color: String(color.new(cfg.upColor, 70)), linestyle: "dashed" } },
          { value: 0, options: { title: "Equilibrium", color: String(color.new(color.gray, 50)), linestyle: "dotted" } }
        ],
        fills: [
          // fill(obLevel, hline(50, display = display.none), color.new(dnColor, 90), title = "OB Zone")
          {
            plot1: "hline_ob",
            plot2: "hline_top",
            options: { title: "OB Zone" },
            colors: new Array(n).fill(String(color.new(cfg.dnColor, 90)))
          },
          // fill(osLevel, hline(-50, display = display.none), color.new(upColor, 90), title = "OS Zone")
          {
            plot1: "hline_os",
            plot2: "hline_bottom",
            options: { title: "OS Zone" },
            colors: new Array(n).fill(String(color.new(cfg.upColor, 90)))
          },
          // fill(p1, p2, cycleWave > signalLine ? color.new(upColor, 75) : color.new(dnColor, 75), title = "Momentum Ribbon")
          { plot1: "plot0", plot2: "plot1", options: { title: "Momentum Ribbon" }, colors: s.ribbon.slice() }
        ],
        markers: s.markers.slice()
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
var HarmonicPeriodicityMatrix = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  HarmonicPeriodicityMatrix,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
