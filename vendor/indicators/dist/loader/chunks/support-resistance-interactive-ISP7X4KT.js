import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/support-resistance-interactive.ts
import { str, math } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  srnum: 5,
  threshold: 1,
  sr1: 0,
  sr2: 0,
  sr3: 0,
  sr4: 0,
  sr5: 0,
  supportcol: "rgba(0, 255, 0, 0.5)",
  resistancecol: "rgba(255, 0, 0, 0.5)",
  notrcol: "rgba(100, 100, 100, 0.5)",
  showlabel: true,
  labelloc: 40,
  supporttcol: "#FFFFFF",
  resistancetcol: "#FFFFFF",
  notrtcol: "#FFFFFF",
  enablesrbroken: true,
  supporsrbrknfreq: "once_per_bar",
  enablepiz: true,
  pizfreq: "once_per_bar_close"
};
var inputConfig = [
  { id: "srnum", type: "int", title: "Number of Support/Resistance", defval: 5, min: 1, max: 5, group: "Setup" },
  { id: "threshold", type: "float", title: "% Threshold", defval: 1, min: 0, group: "Setup" },
  { id: "sr1", type: "float", title: "S/R level 1", defval: 0, group: "Setup" },
  { id: "sr2", type: "float", title: "S/R level 2", defval: 0, group: "Setup" },
  { id: "sr3", type: "float", title: "S/R level 3", defval: 0, group: "Setup" },
  { id: "sr4", type: "float", title: "S/R level 4", defval: 0, group: "Setup" },
  { id: "sr5", type: "float", title: "S/R level 5", defval: 0, group: "Setup" },
  { id: "supportcol", type: "color", title: "Support/Resistance", defval: "rgba(0, 255, 0, 0.5)", inline: "srcol", group: "Colors" },
  { id: "resistancecol", type: "color", title: "", defval: "rgba(255, 0, 0, 0.5)", inline: "srcol", group: "Colors" },
  { id: "notrcol", type: "color", title: "", defval: "rgba(100, 100, 100, 0.5)", inline: "srcol", group: "Colors" },
  { id: "showlabel", type: "bool", title: "Label", defval: true, inline: "labs", group: "Colors" },
  { id: "labelloc", type: "int", title: "Location +-", defval: 40, inline: "labs", group: "Colors" },
  { id: "supporttcol", type: "color", title: "Text Color", defval: "#FFFFFF", inline: "srtcol", group: "Colors" },
  { id: "resistancetcol", type: "color", title: "", defval: "#FFFFFF", inline: "srtcol", group: "Colors" },
  { id: "notrtcol", type: "color", title: "", defval: "#FFFFFF", inline: "srtcol", group: "Colors" },
  { id: "enablesrbroken", type: "bool", title: "SR Broken Alert", defval: true, inline: "srb", group: "Alerts" },
  { id: "supporsrbrknfreq", type: "string", title: "", defval: "once_per_bar", options: ["once_per_bar", "once_per_bar_close"], inline: "srb", group: "Alerts" },
  { id: "enablepiz", type: "bool", title: "Price in SR Zone Alert", defval: true, inline: "piz", group: "Alerts" },
  { id: "pizfreq", type: "string", title: "", defval: "once_per_bar_close", options: ["once_per_bar", "once_per_bar_close"], inline: "piz", group: "Alerts" }
];
var plotConfig = [];
var metadata = {
  title: "Support Resistance Interactive",
  shortTitle: "Support Resistance Interactive",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const highest = new WindowExtreme(false, 300);
      const lowest = new WindowExtreme(true, 300);
      const s = { highest, lowest, hh: [], ll: [], steps: [highest, lowest], vars: {}, lists: [], series: [] };
      s.series = [s.hh, s.ll];
      return s;
    },
    bar(s, i, bars) {
      s.hh[i] = s.highest.step(bars[i].high);
      s.ll[i] = s.lowest.step(bars[i].low);
    },
    result(s, bars, chart) {
      return lastBar(cfg, bars, chart, s.hh, s.ll);
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
function lastBar(cfg, bars, chart, hhs, lls) {
  const n = bars.length;
  const MINTICK = mintickOf(chart);
  const boxes = [];
  const labels = [];
  const alertCalls = [];
  if (n > 0) {
    const last = n - 1;
    const hh = hhs[last] ?? NaN;
    const ll = lls[last] ?? NaN;
    const thold = (hh - ll) * Math.max(cfg.threshold, 0.1) / 100;
    const levels = [cfg.sr1, cfg.sr2, cfg.sr3, cfg.sr4, cfg.sr5].map((v, k) => cfg.srnum > k ? v : NaN);
    const close = bars[last].close;
    const interval = barInterval(bars);
    const T = (index) => barTime(bars, index, interval);
    const tick = (v) => str.tostring(math.round_to_mintick(v, MINTICK));
    let supportBroken = -1;
    let resistanceBroken = -1;
    let priceisSRzone = -1;
    const close1 = last > 0 ? bars[last - 1].close : NaN;
    const le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !gt(a, b);
    const ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !lt(a, b);
    for (let x = 0; x <= 4; x++) {
      const sr = levels[x];
      if (Number.isNaN(sr))
        break;
      const above = gt(close, sr + thold);
      const below = lt(close, sr - thold);
      const col = above ? cfg.supportcol : below ? cfg.resistancecol : cfg.notrcol;
      const tcol = above ? cfg.supporttcol : below ? cfg.resistancetcol : cfg.notrtcol;
      if (!Number.isNaN(thold) && last - 280 >= 0) {
        boxes.push({
          time1: T(last - 280),
          price1: sr + thold,
          time2: T(last),
          price2: sr - thold,
          bgColor: col,
          borderWidth: 0,
          extend: "right"
        });
      }
      if (cfg.showlabel) {
        labels.push({
          time: T(last + cfg.labelloc),
          price: sr,
          text: "SR: " + str.tostring(x + 1) + " Upper: " + tick(sr + thold) + " Lower: " + tick(sr - thold),
          color: col,
          textColor: tcol
        });
      }
      if (le(close1, sr + thold) && gt(close, sr + thold))
        resistanceBroken = x;
      if (ge(close1, sr - thold) && lt(close, sr - thold))
        supportBroken = x;
      if (ge(close, sr - thold) && le(close, sr + thold))
        priceisSRzone = x;
    }
    const time = bars[last].time;
    const closeText = str.tostring(close);
    if (cfg.enablesrbroken) {
      if (supportBroken >= 0) {
        alertCalls.push({
          time,
          freq: cfg.supporsrbrknfreq,
          message: "Support Broken, Close :" + closeText + " Support :" + tick(levels[supportBroken] - thold)
        });
      }
      if (resistanceBroken >= 0) {
        alertCalls.push({
          time,
          freq: cfg.supporsrbrknfreq,
          message: "Resistance Broken, Close :" + closeText + " Resistance :" + tick(levels[resistanceBroken] + thold)
        });
      }
    }
    if (cfg.enablepiz && priceisSRzone >= 0) {
      const rounded = math.round_to_mintick(levels[priceisSRzone], MINTICK);
      alertCalls.push({
        time,
        freq: cfg.pizfreq,
        message: "Price in SR Zone, Close :" + closeText + " Upper Band :" + str.tostring(rounded + thold) + " Lower Band :" + str.tostring(rounded - thold)
      });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes,
    labels,
    alertCalls
  };
}
var SupportResistanceInteractive = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  SupportResistanceInteractive,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
