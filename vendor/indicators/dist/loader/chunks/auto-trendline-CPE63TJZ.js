import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/auto-trendline.ts
var defaultInputs = {
  fractalPeriod: 10,
  colHL: "#2962FF",
  showHL: true,
  colLL: "#787B86",
  showLL: false,
  colLH: "#FF5252",
  showLH: true,
  colHH: "#787B86",
  showHH: false,
  lnColRecent: "#9C27B0",
  lnWidthRecent: "Width 1",
  lnColPrev: "rgba(120,123,134,0.5)",
  lnWidthPrev: "Width 1",
  maxPairs: 1,
  extend: "Right",
  showCrosses: false
};
var WIDTHS = ["Width 1", "Width 2"];
var inputConfig = [
  { id: "fractalPeriod", type: "int", title: "Fractal Period", defval: 10, min: 2 },
  { id: "colHL", type: "color", title: "Plot: HL", defval: "#2962FF" },
  { id: "showHL", type: "bool", title: "HL", defval: true },
  { id: "colLL", type: "color", title: "Plot: LL", defval: "#787B86" },
  { id: "showLL", type: "bool", title: "LL", defval: false },
  { id: "colLH", type: "color", title: "Plot: LH", defval: "#FF5252" },
  { id: "showLH", type: "bool", title: "LH", defval: true },
  { id: "colHH", type: "color", title: "Plot: HH", defval: "#787B86" },
  { id: "showHH", type: "bool", title: "HH", defval: false },
  { id: "lnColRecent", type: "color", title: "Recent Line", defval: "#9C27B0" },
  // Pine title '' (same inline row as 'Recent Line')
  { id: "lnWidthRecent", type: "string", title: "Recent Line Width", defval: "Width 1", options: WIDTHS },
  { id: "lnColPrev", type: "color", title: "Historical Line", defval: "rgba(120,123,134,0.5)" },
  { id: "lnWidthPrev", type: "string", title: "Historical Line Width", defval: "Width 1", options: WIDTHS },
  { id: "maxPairs", type: "int", title: "Max pair of lines", defval: 1, min: 1, max: 250 },
  { id: "extend", type: "string", title: "Which way to extend lines", defval: "Right", options: ["Right", "Both ways"] },
  { id: "showCrosses", type: "bool", title: "Show crosses", defval: false }
];
var plotConfig = [];
var metadata = {
  title: "Auto Trendline [DojiEmoji]",
  shortTitle: "AutoTL",
  overlay: true
};
function marker(markers, bars, id, bar, text, above, color) {
  if (bar < 0)
    return;
  markers.push({
    id,
    time: bars[bar].time,
    position: above ? "aboveBar" : "belowBar",
    shape: "circle",
    color: "transparent",
    text,
    textColor: color,
    size: "tiny"
  });
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { fractalPeriod: nPeriod, maxPairs } = cfg;
  const extendDir = cfg.extend === "Both ways" ? "both" : "right";
  const widthOf = (s) => s === "Width 2" ? 2 : 1;
  const widthRecent = widthOf(cfg.lnWidthRecent);
  const widthPrev = widthOf(cfg.lnWidthPrev);
  return {
    init() {
      const phStep = new PivotStep(nPeriod, nPeriod, true);
      const plStep = new PivotStep(nPeriod, nPeriod, false);
      const s = {
        phStep,
        plStep,
        phArr: [],
        plArr: [],
        upLines: [],
        downLines: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [phStep, plStep],
        vars: {
          recentDn1: NaN,
          iRecentDn1: NaN,
          recentDn2: NaN,
          iRecentDn2: NaN,
          recentUp1: NaN,
          iRecentUp1: NaN,
          recentUp2: NaN,
          iRecentUp2: NaN,
          yUpPrev: NaN,
          yDnPrev: NaN
        },
        lists: [],
        series: []
      };
      s.lists = [s.upLines, s.downLines, s.markers, ...s.times];
      s.series = [s.phArr, s.plArr, ...s.flags];
      return s;
    },
    bar(s, t, bars) {
      const v = s.vars;
      const markers = s.markers;
      s.phArr[t] = s.phStep.step(t, bars[t].high);
      s.plArr[t] = s.plStep.step(t, bars[t].low);
      const ph = t >= 1 ? s.phArr[t - 1] ?? NaN : NaN;
      const pl = t >= 1 ? s.plArr[t - 1] ?? NaN : NaN;
      const upfract = !Number.isNaN(ph);
      const downfract = !Number.isNaN(pl);
      const fractBar = t - nPeriod - 1;
      const newFlag = upfract || downfract;
      if (downfract) {
        v.recentDn2 = v.recentDn1;
        v.iRecentDn2 = v.iRecentDn1;
        v.recentDn1 = bars[fractBar].low;
        v.iRecentDn1 = fractBar;
        s.downLines.push({ x1: v.iRecentDn2, y1: v.recentDn2, x2: v.iRecentDn1, y2: v.recentDn1 });
      }
      if (upfract) {
        v.recentUp2 = v.recentUp1;
        v.iRecentUp2 = v.iRecentUp1;
        v.recentUp1 = bars[fractBar].high;
        v.iRecentUp1 = fractBar;
        s.upLines.push({ x1: v.iRecentUp2, y1: v.recentUp2, x2: v.iRecentUp1, y2: v.recentUp1 });
      }
      const hh = upfract && v.recentUp1 > v.recentUp2;
      const lh = upfract && v.recentUp1 < v.recentUp2;
      const hl = downfract && v.recentDn1 > v.recentDn2;
      const ll = downfract && v.recentDn1 < v.recentDn2;
      if (cfg.showHH && hh)
        marker(markers, bars, "shape0", fractBar, "HH", true, cfg.colHH);
      if (cfg.showLH && lh)
        marker(markers, bars, "shape1", fractBar, "LH", true, cfg.colLH);
      if (cfg.showLL && ll)
        marker(markers, bars, "shape2", fractBar, "LL", false, cfg.colLL);
      if (cfg.showHL && hl)
        marker(markers, bars, "shape3", fractBar, "HL", false, cfg.colHL);
      const mDn = (v.recentDn2 - v.recentDn1) / (v.iRecentDn2 - v.iRecentDn1);
      const yDn = mDn * t + v.recentDn1 - mDn * v.iRecentDn1;
      const mUp = (v.recentUp2 - v.recentUp1) / (v.iRecentUp2 - v.iRecentUp1);
      const yUp = mUp * t + v.recentUp1 - mUp * v.iRecentUp1;
      let crossUpper = false, crossLower = false;
      if (t >= 1) {
        const c = bars[t].close;
        const c1 = bars[t - 1].close;
        const cross = (y, y1) => !Number.isNaN(y) && !Number.isNaN(y1) && (c > y && c1 <= y1 || c < y && c1 >= y1);
        crossUpper = cross(yUp, v.yUpPrev);
        crossLower = cross(yDn, v.yDnPrev);
      }
      const crossFlag = crossUpper || crossLower;
      if (cfg.showCrosses && crossUpper) {
        markers.push({ id: "shape4", time: bars[t].time, position: "belowBar", shape: "xcross", color: "rgba(41,98,255,0.5)", size: "small" });
      }
      if (cfg.showCrosses && crossLower) {
        markers.push({ id: "shape5", time: bars[t].time, position: "aboveBar", shape: "xcross", color: "rgba(255,82,82,0.5)", size: "small" });
      }
      v.yUpPrev = yUp;
      v.yDnPrev = yDn;
      s.flags[0][t] = newFlag;
      s.flags[1][t] = crossFlag;
      if (newFlag)
        s.times[0].push(bars[t].time);
      if (crossFlag)
        s.times[1].push(bars[t].time);
    },
    result(s, bars) {
      const n = bars.length;
      const markers = s.markers.slice().sort((a, b) => a.time - b.time);
      const lines = [];
      const addLines = (all) => {
        const kept = all.slice(-maxPairs);
        kept.forEach((tl, i) => {
          if (Number.isNaN(tl.x1))
            return;
          const isRecent = i === kept.length - 1;
          lines.push({
            time1: bars[tl.x1].time,
            price1: tl.y1,
            time2: bars[tl.x2].time,
            price2: tl.y2,
            color: isRecent ? cfg.lnColRecent : cfg.lnColPrev,
            width: isRecent ? widthRecent : widthPrev,
            style: "dashed",
            extend: extendDir
          });
        });
      };
      addLines(s.upLines);
      addLines(s.downLines);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines,
        markers,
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
  { id: "alert0", title: "New trendline formed", message: "New trendline formed" },
  { id: "alert1", title: "Upper/lower trendline crossed", message: "Upper/lower trendline crossed" }
];
var AutoTrendline = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  AutoTrendline,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
