import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/golden-ratio-trend-persistence.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  pivotLeft: 15,
  pivotRight: 10,
  fibRatio: 0.618,
  extremitySource: "High/Low"
};
var inputConfig = [
  { id: "pivotLeft", type: "int", title: "Pivot Lookback Left", defval: 15, min: 1 },
  { id: "pivotRight", type: "int", title: "Pivot Lookback Right", defval: 10, min: 1 },
  { id: "fibRatio", type: "float", title: "Fibonacci Ratio", defval: 0.618, min: 0, max: 1 },
  { id: "extremitySource", type: "string", title: "Source for Extremity", defval: "High/Low", options: ["High/Low", "Close"] }
];
var UP_COL = String(color.new(color.teal, 0));
var DOWN_COL = String(color.new(color.maroon, 0));
var UP_BG = String(color.new(color.teal, 90));
var DOWN_BG = String(color.new(color.maroon, 90));
var plotConfig = [
  { id: "plot0", title: "Trend Level", color: UP_COL, lineWidth: 2, style: "stepline" }
];
var metadata = {
  title: "Golden Ratio Trend Persistence [EWT]",
  shortTitle: "GRTP",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const useHl = cfg.extremitySource === "High/Low";
  return {
    init() {
      const ph = new PivotStep(cfg.pivotLeft, cfg.pivotRight, true);
      const pl = new PivotStep(cfg.pivotLeft, cfg.pivotRight, false);
      const s = {
        ph,
        pl,
        plot0: [],
        bgColors: [],
        steps: [ph, pl],
        vars: { trend: 0, anchor: NaN, extremity: NaN, level: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const ph = s.ph.step(i, b.high);
      const pl = s.pl.step(i, b.low);
      const sourceUp = useHl ? b.high : b.close;
      const sourceDown = useHl ? b.low : b.close;
      if (v.trend === 0) {
        if (!isNaN(ph)) {
          v.trend = -1;
          v.anchor = ph;
          v.extremity = sourceDown;
        } else if (!isNaN(pl)) {
          v.trend = 1;
          v.anchor = pl;
          v.extremity = sourceUp;
        }
      } else if (v.trend === 1) {
        v.extremity = Math.max(isNaN(v.extremity) ? sourceUp : v.extremity, sourceUp);
        if (!isNaN(pl) && gt(pl, v.anchor))
          v.anchor = pl;
        v.level = v.extremity - cfg.fibRatio * (v.extremity - v.anchor);
        if (lt(b.close, v.level)) {
          v.trend = -1;
          v.anchor = v.extremity;
          v.extremity = sourceDown;
        }
      } else if (v.trend === -1) {
        v.extremity = Math.min(isNaN(v.extremity) ? sourceDown : v.extremity, sourceDown);
        if (!isNaN(ph) && lt(ph, v.anchor))
          v.anchor = ph;
        v.level = v.extremity + cfg.fibRatio * (v.anchor - v.extremity);
        if (gt(b.close, v.level)) {
          v.trend = 1;
          v.anchor = v.extremity;
          v.extremity = sourceUp;
        }
      }
      s.plot0[i] = { time: b.time, value: v.level, color: v.trend === 1 ? UP_COL : DOWN_COL };
      if (v.trend === 1)
        s.bgColors.push({ time: b.time, color: UP_BG });
      else if (v.trend === -1)
        s.bgColors.push({ time: b.time, color: DOWN_BG });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        bgColors: s.bgColors.slice()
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
var GoldenRatioTrendPersistence = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GoldenRatioTrendPersistence,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
