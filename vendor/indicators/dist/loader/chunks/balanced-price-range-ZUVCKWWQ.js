import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/balanced-price-range.ts
import {
  box,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  bprThreshold: 0,
  barsSince: 10,
  onlyCleanBpr: false,
  deleteOldBpr: false,
  bearishBprColor: "rgba(255, 82, 82, 0.3)",
  bullishBprColor: "rgba(76, 175, 80, 0.3)"
};
var inputConfig = [
  {
    id: "bprThreshold",
    type: "float",
    title: "BPR Threshold",
    defval: 0,
    step: 0.25,
    tooltip: "Valid BPR's must have a range greater than this number"
  },
  {
    id: "barsSince",
    type: "int",
    title: "Bars to Look Back for BPR",
    defval: 10,
    tooltip: "Only look for BPR's when a sequence of bearish and bullish FVG's are within this many bars of each other"
  },
  {
    id: "onlyCleanBpr",
    type: "bool",
    title: "Only Clean BPR",
    defval: false,
    tooltip: "Only show BPR's when price does not interfere with the range prior to its completion"
  },
  {
    id: "deleteOldBpr",
    type: "bool",
    title: "Delete Old BPR",
    defval: false,
    tooltip: "Delete all BPR's that have been invalidated or overwritten. Only show current/active BPR's"
  },
  { id: "bearishBprColor", type: "color", title: "bearish_bpr_color", defval: "rgba(255, 82, 82, 0.3)" },
  { id: "bullishBprColor", type: "color", title: "bullish_bpr_color", defval: "rgba(76, 175, 80, 0.3)" }
];
var plotConfig = [];
var alertConditions = [
  { id: "alert0", title: "Bullish Alert", message: "New Bullish BPR" },
  { id: "alert1", title: "Bearish Alert", message: "New Bearish BPR" }
];
var drawingKinds = ["box"];
var metadata = {
  title: "Balanced Price Range - BPR [TFO]",
  shortTitle: "BPR [TFO]",
  overlay: true
};
var MAX_BOXES = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const barsSince = Math.trunc(cfg.barsSince);
  const threshold = cfg.bprThreshold;
  const H = (i) => i >= 0 ? bars[i].high : NaN;
  const L = (i) => i >= 0 ? bars[i].low : NaN;
  const fvgBear = bars.map((b, i) => gt(L(i - 2) - b.high, 0));
  const fvgBull = bars.map((b, i) => gt(b.low - H(i - 2), 0));
  const sinceBear = [];
  const sinceBull = [];
  let lastBear = NaN;
  let lastBull = NaN;
  for (let i = 0; i < n; i++) {
    if (fvgBear[i])
      lastBear = i;
    if (fvgBull[i])
      lastBull = i;
    sinceBear.push(i - lastBear);
    sinceBull.push(i - lastBull);
  }
  resetDrawings({ box: MAX_BOXES });
  const boxBearish = varDrawing();
  const boxBullish = varDrawing();
  const side = (bull) => {
    const result = new Array(n).fill(false);
    const combinedLow = new Array(n).fill(NaN);
    const combinedHigh = new Array(n).fill(NaN);
    const since = bull ? sinceBear : sinceBull;
    const isFvg = bull ? fvgBull : fvgBear;
    for (let i = 0; i < n; i++) {
      const k = since[i];
      const cond1 = isFvg[i] && le(k, barsSince);
      if (!cond1)
        continue;
      const lhs = H(i - k) + L(i - k - 2) + H(i - 2) + L(i);
      const cond2 = gt(lhs, Math.max(L(i - k - 2), L(i)) - Math.min(H(i - k), H(i - 2)));
      if (!cond2)
        continue;
      const lo = bull ? Math.max(H(i - k), H(i - 2)) : Math.max(H(i - k - 2), H(i));
      const hi = bull ? Math.min(L(i - k - 2), L(i)) : Math.min(L(i - k), L(i - 2));
      combinedLow[i] = lo;
      combinedHigh[i] = hi;
      let cond3 = true;
      if (cfg.onlyCleanBpr) {
        const step = k >= 2 ? 1 : -1;
        for (let h = 2; step > 0 ? h <= k : h >= k; h += step) {
          if (bull ? gt(H(i - h), lo) : lt(L(i - h), hi))
            cond3 = false;
        }
      }
      result[i] = cond3 && ge(hi - lo, threshold);
    }
    return { result, combinedLow, combinedHigh };
  };
  const bullSide = side(true);
  const bearSide = side(false);
  const bullAlert = new Array(n).fill(false);
  const bearAlert = new Array(n).fill(false);
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    if (i > 0 && bullSide.result[i - 1]) {
      bullAlert[i] = true;
      if (cfg.deleteOldBpr && boxBullish.value)
        box.delete(boxBullish.value);
      boxBullish.value = box.new(
        i - sinceBear[i] - 1,
        bullSide.combinedHigh[i - 1],
        i + 1,
        bullSide.combinedLow[i - 1],
        cfg.bullishBprColor,
        1,
        void 0,
        void 0,
        void 0,
        cfg.bullishBprColor
      );
    }
    if (boxBullish.value) {
      const bx = boxBullish.value;
      if (gt(b.low, box.get_bottom(bx)))
        box.set_right(bx, i + 1);
      else if (lt(b.low, box.get_bottom(bx))) {
        if (cfg.deleteOldBpr)
          box.delete(bx);
        else
          boxBullish.value = void 0;
      }
    }
    if (i > 0 && bearSide.result[i - 1]) {
      bearAlert[i] = true;
      if (cfg.deleteOldBpr && boxBearish.value)
        box.delete(boxBearish.value);
      boxBearish.value = box.new(
        i - sinceBull[i] - 1,
        bearSide.combinedHigh[i - 1],
        i + 1,
        bearSide.combinedLow[i - 1],
        cfg.bearishBprColor,
        1,
        void 0,
        void 0,
        void 0,
        cfg.bearishBprColor
      );
    }
    if (boxBearish.value) {
      const bx = boxBearish.value;
      if (lt(b.high, box.get_top(bx)))
        box.set_right(bx, i + 1);
      else if (gt(b.high, box.get_top(bx))) {
        if (cfg.deleteOldBpr)
          box.delete(bx);
        else
          boxBearish.value = void 0;
      }
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars),
    // alertcondition(bull_result[1], ...) / alertcondition(bear_result[1], ...)
    alerts: alertStates(alertConditions, bars, [bullAlert, bearAlert])
  };
}
var BalancedPriceRange = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  drawingKinds
};
export {
  BalancedPriceRange,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
