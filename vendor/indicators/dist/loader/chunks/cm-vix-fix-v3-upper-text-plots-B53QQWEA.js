import {
  WindowExtreme,
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-vix-fix-v3-upper-text-plots.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  pd: 22,
  bbl: 20,
  mult: 2,
  lb: 50,
  ph: 0.85,
  new: false,
  sbc: false,
  sbcc: false,
  new2: false,
  sbcFilt: true,
  sbcAggr: true,
  ltLB: 40,
  mtLB: 14,
  str: 3,
  new4: false,
  new5: false,
  sa1: false,
  sa2: false,
  sa3: false,
  sa4: false
};
var inputConfig = [
  { id: "pd", type: "int", title: "LookBack Period Standard Deviation High", defval: 22 },
  { id: "bbl", type: "int", title: "Bolinger Band Length", defval: 20 },
  { id: "mult", type: "float", title: "Bollinger Band Standard Devaition Up", defval: 2, min: 1, max: 5 },
  { id: "lb", type: "int", title: "Look Back Period Percentile High", defval: 50 },
  { id: "ph", type: "float", title: "Highest Percentile - 0.90=90%, 0.95=95%, 0.99=99%", defval: 0.85 },
  { id: "new", type: "bool", title: "-------Text Plots Below Use Original Criteria-------", defval: false },
  { id: "sbc", type: "bool", title: "Show Text Plot if WVF WAS True and IS Now False", defval: false },
  { id: "sbcc", type: "bool", title: "Show Text Plot if WVF IS True", defval: false },
  { id: "new2", type: "bool", title: "-------Text Plots Below Use FILTERED Criteria-------", defval: false },
  { id: "sbcFilt", type: "bool", title: "Show Text Plot For Filtered Entry", defval: true },
  { id: "sbcAggr", type: "bool", title: "Show Text Plot For AGGRESSIVE Filtered Entry", defval: true },
  { id: "ltLB", type: "int", title: "Long-Term Look Back Current Bar Has To Close Below This Value OR Medium Term--Default=40", defval: 40, min: 25, max: 99 },
  { id: "mtLB", type: "int", title: "Medium-Term Look Back Current Bar Has To Close Below This Value OR Long Term--Default=14", defval: 14, min: 10, max: 20 },
  { id: "str", type: "int", title: "Entry Price Action Strength--Close > X Bars Back---Default=3", defval: 3, min: 1, max: 9 },
  { id: "new4", type: "bool", title: "-------------------------Turn On/Off ALERTS Below---------------------", defval: false },
  { id: "new5", type: "bool", title: "----To Activate Alerts You HAVE To Check The Boxes Below For Any Alert Criteria You Want----", defval: false },
  { id: "sa1", type: "bool", title: "Show Alert WVF = True?", defval: false },
  { id: "sa2", type: "bool", title: "Show Alert WVF Was True Now False?", defval: false },
  { id: "sa3", type: "bool", title: "Show Alert WVF Filtered?", defval: false },
  { id: "sa4", type: "bool", title: "Show Alert WVF AGGRESSIVE Filter?", defval: false }
];
var LIME = "#00FF00";
var AQUA = "#00FFFF";
var ORANGE = "#FF7F00";
var FUCHSIA = "#FF00FF";
var V1 = (hex) => String(color.new(hex, 35));
var TEXT_BLUE = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "Alert If WVF = True", color: V1(LIME), lineWidth: 2 },
  { id: "plot1", title: "Alert If WVF Was True Now False", color: V1(AQUA), lineWidth: 2 },
  { id: "plot2", title: "Alert Filtered Entry", color: V1(FUCHSIA), lineWidth: 2 },
  { id: "plot3", title: "Alert Aggressive Filtered Entry", color: V1(ORANGE), lineWidth: 2 }
];
var metadata = {
  title: "CM_Williams_Vix_Fix_V3_Upper_Text-Plots",
  shortTitle: "CM_WVF_V3_Upper_Text-Plots",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const highestClose = new WindowExtreme(false, cfg.pd);
      const dev = new WindowStdev(cfg.bbl);
      const mid = new WindowSma(cfg.bbl);
      const wvfHigh = new WindowExtreme(false, cfg.lb);
      const s = {
        highestClose,
        dev,
        mid,
        wvfHigh,
        wvf: [],
        upperBand: [],
        rangeHigh: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        markers: [],
        steps: [highestClose, dev, mid, wvfHigh],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.wvf, s.upperBand, s.rangeHigh, s.plot0, s.plot1, s.plot2, s.plot3];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const { wvf, upperBand, rangeHigh } = s;
      const hc = s.highestClose.step(b.close);
      wvf[i] = (hc - b.low) / hc * 100;
      const stdev = s.dev.step(wvf[i]);
      const midLine = s.mid.step(wvf[i]);
      upperBand[i] = midLine + cfg.mult * stdev;
      rangeHigh[i] = s.wvfHigh.step(wvf[i]) * cfg.ph;
      const close = (k) => k >= 0 ? bars[k].close : NaN;
      const mark = (time, shapeColor, text, id) => {
        s.markers.push({ time, position: "belowBar", shape: "arrowUp", color: shapeColor, text, textColor: TEXT_BLUE, id });
      };
      const p = i > 0 ? bars[i - 1] : void 0;
      const isTrue = ge(wvf[i], upperBand[i]) || ge(wvf[i], rangeHigh[i]);
      const wasTrue = i > 0 && (ge(wvf[i - 1], upperBand[i - 1]) || ge(wvf[i - 1], rangeHigh[i - 1]));
      const below = lt(wvf[i], upperBand[i]) && lt(wvf[i], rangeHigh[i]);
      const upRange = !!p && gt(b.low, p.low) && gt(b.close, p.high);
      const upRangeAggr = !!p && gt(b.close, p.close) && gt(b.close, p.open);
      const filtered = wasTrue && below;
      const filteredAggr = wasTrue && !below;
      const strength = gt(b.close, close(i - cfg.str)) && (lt(b.close, close(i - cfg.ltLB)) || lt(b.close, close(i - cfg.mtLB)));
      const alert1 = isTrue;
      const alert2 = wasTrue && below;
      const alert3 = upRange && strength && filtered;
      const alert4 = upRangeAggr && strength && filteredAggr;
      if (cfg.sbcc && alert1)
        mark(b.time, LIME, "WVF", "shape0");
      if (cfg.sbc && alert2)
        mark(b.time, AQUA, "WVF Was True\nNow False", "shape1");
      if (cfg.sbcAggr && alert4)
        mark(b.time, ORANGE, "Aggressive\nEntry", "shape2");
      if (cfg.sbcFilt && alert3)
        mark(b.time, FUCHSIA, "Filtered\nEntry", "shape3");
      s.plot0[i] = { time: b.time, value: cfg.sa1 && alert1 ? 1 : 0 };
      s.plot1[i] = { time: b.time, value: cfg.sa2 && alert2 ? 1 : 0 };
      s.plot2[i] = { time: b.time, value: cfg.sa3 && alert3 ? 1 : 0 };
      s.plot3[i] = { time: b.time, value: cfg.sa4 && alert4 ? 1 : 0 };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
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
var CmVixFixV3UpperTextPlots = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CmVixFixV3UpperTextPlots,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
