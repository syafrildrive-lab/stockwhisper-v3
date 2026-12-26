import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/oa-smes.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  flowPeriod: 5,
  smoothingPeriod: 5,
  pricePer: 21,
  fibPer: 34,
  showFlow: true,
  showZones: true,
  showGlow: true
};
var inputConfig = [
  { id: "flowPeriod", type: "int", title: "Smart Money Flow Period", defval: 5, min: 1 },
  { id: "smoothingPeriod", type: "int", title: "Smart Money Smoothing", defval: 5, min: 1 },
  { id: "pricePer", type: "int", title: "Price Analysis Period", defval: 21, min: 5, max: 200 },
  { id: "fibPer", type: "int", title: "Fibonacci Period", defval: 34, min: 5, max: 200 },
  { id: "showFlow", type: "bool", title: "Show Smart Money Flow", defval: true },
  { id: "showZones", type: "bool", title: "Show Extreme Zones", defval: true },
  { id: "showGlow", type: "bool", title: "Show Glow Effects", defval: true }
];
var FLOW_COLOR = String(color.new(color.blue, 0));
var FLOW_GLOW_COLOR = String(color.new(color.blue, 80));
var ENTRY_COLOR = String(color.new(color.blue, 0));
var ENTRY_GLOW_COLOR = String(color.new(color.blue, 70));
var ENTRY_COLOR_2 = String(color.new(color.green, 0));
var ENTRY_GLOW_COLOR_2 = String(color.new(color.green, 70));
var OB_COLOR = String(color.new(color.red, 50));
var OS_COLOR = String(color.new(color.green, 50));
var OB_GLOW_COLOR = String(color.new(color.red, 80));
var OS_GLOW_COLOR = String(color.new(color.green, 80));
var EXIT_COLOR = String(color.new(color.red, 0));
var EXIT_GLOW_COLOR = String(color.new(color.red, 70));
var plotConfig = [
  { id: "plot0", title: "Smart Money Flow", color: FLOW_COLOR, lineWidth: 2 },
  { id: "plot1", title: "Smart Money Flow Glow", color: FLOW_GLOW_COLOR, lineWidth: 6, display: "pane" }
];
var hlineConfig = [
  { id: "hline_ob", price: 75, title: "Overbought Zone", color: String(color.new(color.red, 0)), linestyle: "dashed", display: "none" },
  { id: "hline_ob_glow", price: 60, title: "Overbought Glow Zone", color: String(color.new(color.red, 40)), linestyle: "dashed", display: "none" },
  { id: "hline_ob_upper", price: 100, title: "Overbought Zone Upper", color: String(color.new(color.maroon, 0)), linestyle: "dashed", display: "none" },
  { id: "hline_os", price: 25, title: "Oversold Zone", color: String(color.new(color.green, 0)), linestyle: "dashed", display: "none" },
  { id: "hline_os_glow", price: 40, title: "Oversold Glow Zone", color: String(color.new(color.green, 40)), linestyle: "dashed", display: "none" },
  { id: "hline_os_lower", price: 0, title: "Oversold Zone Lower", color: String(color.new(color.lime, 0)), linestyle: "dashed", display: "none" }
];
var fillConfig = [
  { id: "fill_ob", plot1: "hline_ob", plot2: "hline_ob_upper", color: OB_COLOR, title: "Overbought Main Region" },
  { id: "fill_ob_glow", plot1: "hline_ob_glow", plot2: "hline_ob", color: OB_GLOW_COLOR, title: "Overbought Glow Region" },
  { id: "fill_os", plot1: "hline_os", plot2: "hline_os_lower", color: OS_COLOR, title: "Oversold Main Region" },
  { id: "fill_os_glow", plot1: "hline_os_glow", plot2: "hline_os", color: OS_GLOW_COLOR, title: "Oversold Glow Region" }
];
var metadata = {
  title: "OA - SMES",
  shortTitle: "OA - SMES",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const mWeight = 1.032;
  return {
    init() {
      const s = {
        ll: new WindowExtreme(true, cfg.pricePer),
        hh: new WindowExtreme(false, cfg.pricePer),
        smooth: new WindowSma(cfg.flowPeriod),
        dbl: new WindowSma(3),
        plot0: [],
        plot1: [],
        markers: [],
        steps: [],
        vars: { prevSmf: NaN, prevEntry: false, prevClose: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.ll, s.hh, s.smooth, s.dbl];
      s.lists = [s.markers];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const ll = s.ll.step(b.low);
      const hh = s.hh.step(b.high);
      const range = hh - ll;
      const norm = range === 0 ? NaN : (b.close - ll) / range * 100;
      const smoothNorm = s.smooth.step(norm);
      const doubleSmooth = s.dbl.step(smoothNorm);
      const smf = (3 * smoothNorm - 2 * doubleSmooth - 50) * mWeight + 50;
      const entry = i > 0 && smf > 0 && v.prevSmf <= 0;
      const exit = i > 0 && smf < 100 && v.prevSmf >= 100;
      const filtered = i > 0 && v.prevEntry && gt(b.close, v.prevClose);
      v.prevSmf = smf;
      v.prevEntry = entry;
      v.prevClose = b.close;
      const circle = (price, c, size, id) => {
        if (!isNaN(price))
          s.markers.push({ time: t, position: "atPriceMiddle", price, shape: "circle", color: c, size, id });
      };
      if (entry) {
        circle(smf, ENTRY_COLOR, "small", "shape0");
        if (cfg.showGlow)
          circle(smf, ENTRY_GLOW_COLOR, "normal", "shape1");
      }
      if (filtered) {
        circle(smf, ENTRY_COLOR_2, "small", "shape2");
        if (cfg.showGlow)
          circle(smf, ENTRY_GLOW_COLOR_2, "normal", "shape3");
      }
      if (exit) {
        circle(smf, EXIT_COLOR, "small", "shape4");
        if (cfg.showGlow)
          circle(smf, EXIT_GLOW_COLOR, "normal", "shape5");
      }
      s.plot0[i] = { time: t, value: cfg.showFlow ? smf : NaN, color: FLOW_COLOR };
      s.plot1[i] = { time: t, value: cfg.showFlow && cfg.showGlow ? smf : NaN, color: FLOW_GLOW_COLOR };
    },
    result(s, bars) {
      const n = bars.length;
      const levelOn = {
        hline_ob: cfg.showZones,
        hline_ob_glow: cfg.showZones && cfg.showGlow,
        hline_ob_upper: cfg.showZones,
        hline_os: cfg.showZones,
        hline_os_glow: cfg.showZones && cfg.showGlow,
        hline_os_lower: cfg.showZones
      };
      const fillColors = (on, c) => new Array(n).fill(on ? c : "transparent");
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: hlineConfig.filter((h) => levelOn[h.id]).map((h) => ({ value: h.price, options: { title: h.title, color: h.color, linestyle: h.linestyle } })),
        fills: [
          {
            plot1: "hline_ob",
            plot2: "hline_ob_upper",
            options: { title: "Overbought Main Region" },
            colors: fillColors(cfg.showZones, OB_COLOR)
          },
          {
            plot1: "hline_ob_glow",
            plot2: "hline_ob",
            options: { title: "Overbought Glow Region" },
            colors: fillColors(cfg.showZones && cfg.showGlow, OB_GLOW_COLOR)
          },
          {
            plot1: "hline_os",
            plot2: "hline_os_lower",
            options: { title: "Oversold Main Region" },
            colors: fillColors(cfg.showZones, OS_COLOR)
          },
          {
            plot1: "hline_os_glow",
            plot2: "hline_os",
            options: { title: "Oversold Glow Region" },
            colors: fillColors(cfg.showZones && cfg.showGlow, OS_GLOW_COLOR)
          }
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
var OaSmes = {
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
  OaSmes,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
