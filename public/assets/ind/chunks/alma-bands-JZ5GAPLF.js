import {
  AlmaStep,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/alma-bands.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  almaLength: 20,
  almaOffset: 0.85,
  almaSigma: 6,
  alma2Length: 20,
  alma2Offset: 0.77,
  alma2Sigma: 6,
  showAlma1: true,
  showAlma2: true,
  showFill: true,
  almaFillTransparency: 80,
  almaSource: "close"
};
var inputConfig = [
  { id: "almaLength", type: "int", title: "ALMA 1 Length", defval: 20, min: 1, group: "ALMA 1 Settings" },
  { id: "almaOffset", type: "float", title: "ALMA 1 Offset", defval: 0.85, min: 0, max: 1, step: 0.01, group: "ALMA 1 Settings" },
  { id: "almaSigma", type: "float", title: "ALMA 1 Sigma", defval: 6, min: 0.1, step: 0.1, group: "ALMA 1 Settings" },
  { id: "alma2Length", type: "int", title: "ALMA 2 Length", defval: 20, min: 1, group: "ALMA 2 Settings" },
  { id: "alma2Offset", type: "float", title: "ALMA 2 Offset", defval: 0.77, min: 0, max: 1, step: 0.01, group: "ALMA 2 Settings" },
  { id: "alma2Sigma", type: "float", title: "ALMA 2 Sigma", defval: 6, min: 0.1, step: 0.1, group: "ALMA 2 Settings" },
  { id: "showAlma1", type: "bool", title: "Show ALMA 1", defval: true, group: "Display Settings" },
  { id: "showAlma2", type: "bool", title: "Show ALMA 2", defval: true, group: "Display Settings" },
  { id: "showFill", type: "bool", title: "Show Fill Between ALMAs", defval: true, group: "Display Settings" },
  { id: "almaFillTransparency", type: "int", title: "Fill Transparency", defval: 80, min: 0, max: 100, group: "Display Settings" },
  { id: "almaSource", type: "source", title: "ALMA Source", defval: "close", group: "Source Settings" }
];
var ALMA_COLOR = "#00FFFF";
var plotConfig = [
  { id: "plot0", title: "ALMA 1", color: ALMA_COLOR, lineWidth: 2 },
  { id: "plot1", title: "ALMA 2", color: ALMA_COLOR, lineWidth: 2 }
];
var metadata = {
  title: "\u{1F30A} ALMA Bands",
  shortTitle: "\u{1F30A} ALMA Bands",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.almaSource);
  const up = String(color.new("#00FFFF", cfg.almaFillTransparency));
  const down = String(color.new("#FF0000", cfg.almaFillTransparency));
  return {
    fullRunReason: () => isBarSource(cfg.almaSource) ? null : "source of another study",
    init() {
      const a1 = new AlmaStep(cfg.almaLength, cfg.almaOffset, cfg.almaSigma);
      const a2 = new AlmaStep(cfg.alma2Length, cfg.alma2Offset, cfg.alma2Sigma);
      const s = {
        a1,
        a2,
        alma1: [],
        alma2: [],
        plot0: [],
        plot1: [],
        fillColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [a1, a2],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [...s.times];
      s.series = [s.alma1, s.alma2, s.plot0, s.plot1, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = value(b);
      const alma1 = s.a1.step(v);
      const alma2 = s.a2.step(v);
      s.alma1[i] = alma1;
      s.alma2[i] = alma2;
      s.fillColors[i] = cfg.showFill ? gt(alma1, alma2) ? up : down : "transparent";
      s.plot0[i] = { time: t, value: cfg.showAlma1 ? alma1 : NaN, color: ALMA_COLOR };
      s.plot1[i] = { time: t, value: cfg.showAlma2 ? alma2 : NaN, color: ALMA_COLOR };
      const p1 = i > 0 ? s.alma1[i - 1] : NaN;
      const p2 = i > 0 ? s.alma2[i - 1] : NaN;
      const over = alma1 > alma2 && p1 <= p2;
      const under = alma1 < alma2 && p1 >= p2;
      s.flags[0][i] = over;
      s.flags[1][i] = under;
      if (over)
        s.times[0].push(t);
      if (under)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "ALMA Fill" }, colors: s.fillColors.slice() }],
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
  { id: "alert0", title: "Bullish Crossover", message: "BULLISH: ALMA 1 crossed above ALMA 2" },
  { id: "alert1", title: "Bearish Crossover", message: "BEARISH: ALMA 1 crossed below ALMA 2" }
];
var AlmaBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AlmaBands,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
