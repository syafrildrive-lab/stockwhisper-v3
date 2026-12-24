import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trendshift-detector.ts
import { time, color } from "oakscriptjs";
var defaultInputs = {
  minSequence: 1,
  minBodyPercent: 0.1,
  wickTolerancePercent: 0.05,
  maxLookback: 5,
  enableTimeFilter: true,
  utcOffset: 1,
  startHour: 7,
  startMinute: 0,
  endHour: 16,
  endMinute: 0,
  colorShort: color.red,
  colorLong: color.green
};
var G_DETECT = "\u{1F50D} D\xE9tection";
var G_TIME = "\u23F0 Plage Horaire";
var G_VISUAL = "\u{1F3A8} Visuel";
var inputConfig = [
  { id: "minSequence", type: "int", title: "S\xE9quence min (bougies)", defval: 1, min: 1, max: 10, group: G_DETECT },
  { id: "minBodyPercent", type: "float", title: "Taille min corps (%)", defval: 0.1, min: 0.01, max: 5, step: 0.1, group: G_DETECT },
  { id: "wickTolerancePercent", type: "float", title: "Tol\xE9rance m\xE8che (%)", defval: 0.05, min: 0, max: 2, step: 0.05, group: G_DETECT },
  { id: "maxLookback", type: "int", title: "Bougies max \xE0 chercher", defval: 5, min: 1, max: 10, group: G_DETECT },
  { id: "enableTimeFilter", type: "bool", title: "Activer filtre horaire", defval: true, group: G_TIME },
  {
    id: "utcOffset",
    type: "int",
    title: "Fuseau horaire (UTC)",
    defval: 1,
    min: -12,
    max: 14,
    group: G_TIME,
    tooltip: "UTC+1 pour Paris/Bordeaux, UTC+0 pour Londres, UTC-5 pour New York"
  },
  { id: "startHour", type: "int", title: "Heure de d\xE9but", defval: 7, min: 0, max: 23, group: G_TIME },
  { id: "startMinute", type: "int", title: "Minute de d\xE9but", defval: 0, min: 0, max: 59, group: G_TIME },
  { id: "endHour", type: "int", title: "Heure de fin", defval: 16, min: 0, max: 23, group: G_TIME },
  { id: "endMinute", type: "int", title: "Minute de fin", defval: 0, min: 0, max: 59, group: G_TIME },
  { id: "colorShort", type: "color", title: "Couleur SHORT (vente)", defval: color.red, group: G_VISUAL },
  { id: "colorLong", type: "color", title: "Couleur LONG (achat)", defval: color.green, group: G_VISUAL }
];
var plotConfig = [];
var metadata = {
  title: "TrendShift Detector",
  shortTitle: "TrendShift Detector",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const tz = cfg.utcOffset >= 0 ? `UTC+${cfg.utcOffset}` : `UTC${cfg.utcOffset}`;
  const startTime = cfg.startHour * 60 + cfg.startMinute;
  const endTime = cfg.endHour * 60 + cfg.endMinute;
  return {
    init() {
      const s = {
        markers: [],
        steps: [],
        vars: { bullCount: 0, bearCount: 0, barsAfterChange: 0, lookingForShort: false, lookingForLong: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const ms = b.time * 1e3;
      const cur = time.hour(ms, tz) * 60 + time.minute(ms, tz);
      let isInTimeRange = true;
      if (cfg.enableTimeFilter) {
        isInTimeRange = startTime <= endTime ? cur >= startTime && cur <= endTime : cur >= startTime || cur <= endTime;
      }
      const bullNow = gt(b.close, b.open);
      const bearNow = lt(b.close, b.open);
      const bull1 = i > 0 && gt(bars[i - 1].close, bars[i - 1].open);
      const bear1 = i > 0 && lt(bars[i - 1].close, bars[i - 1].open);
      const bullCountPrev = i > 0 ? v.bullCount : NaN;
      const bearCountPrev = i > 0 ? v.bearCount : NaN;
      if (bullNow) {
        v.bullCount += 1;
        v.bearCount = 0;
      } else if (bearNow) {
        v.bearCount += 1;
        v.bullCount = 0;
      }
      const colorChangeNow = bullNow && bear1 || bearNow && bull1;
      if (colorChangeNow) {
        v.barsAfterChange = 0;
        if (bearNow && bullCountPrev >= cfg.minSequence) {
          v.lookingForShort = true;
          v.lookingForLong = false;
        } else if (bullNow && bearCountPrev >= cfg.minSequence) {
          v.lookingForLong = true;
          v.lookingForShort = false;
        }
      } else {
        v.barsAfterChange += 1;
      }
      const wickTol = b.open * cfg.wickTolerancePercent / 100;
      const bodyPercent = Math.abs(b.close - b.open) / b.open * 100;
      const bearishNoUpperWick = bearNow && le(b.high - Math.max(b.open, b.close), wickTol);
      const bullishNoLowerWick = bullNow && le(Math.min(b.open, b.close) - b.low, wickTol);
      const bodyOk = ge(bodyPercent, cfg.minBodyPercent);
      const isShortSetup = isInTimeRange && v.lookingForShort && bearishNoUpperWick && bodyOk && v.barsAfterChange <= cfg.maxLookback;
      const isLongSetup = isInTimeRange && v.lookingForLong && bullishNoLowerWick && bodyOk && v.barsAfterChange <= cfg.maxLookback;
      if (isShortSetup)
        v.lookingForShort = false;
      if (isLongSetup)
        v.lookingForLong = false;
      if (v.barsAfterChange > cfg.maxLookback) {
        v.lookingForShort = false;
        v.lookingForLong = false;
      }
      const t = b.time;
      if (isShortSetup)
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: cfg.colorShort, size: "small" });
      if (isLongSetup)
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: cfg.colorLong, size: "small" });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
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
var TrendShiftDetector = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TrendShiftDetector,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
