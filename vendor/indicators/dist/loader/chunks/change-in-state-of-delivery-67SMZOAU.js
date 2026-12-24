import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/change-in-state-of-delivery.ts
import {
  ta,
  color,
  Series,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  trackingMethod: "Classic",
  length: 10,
  minimumSequenceLength: 0,
  maximumSequenceLength: 100,
  textSize: "Tiny",
  cBull: "#089981",
  cBear: "#f23645",
  cSweepH: "rgba(120, 123, 134, 0.52)",
  cSweepL: "rgba(120, 123, 134, 0.52)"
};
var SPACE = "\xA0".repeat(31);
var inputConfig = [
  { id: "trackingMethod", type: "string", title: "Detection Method", defval: "Classic", options: ["Classic", "Liquidity Sweep"] },
  {
    id: "length",
    type: "int",
    title: "Swing Length",
    defval: 10,
    min: 1,
    tooltip: "Only applicable on the Liquidity Sweep Detection Method"
  },
  { id: "minimumSequenceLength", type: "int", title: "Minimum CISD Duration", defval: 0, min: 0 },
  {
    id: "maximumSequenceLength",
    type: "int",
    title: "Maximum Swing Validity",
    defval: 100,
    min: 1,
    max: 1e3,
    tooltip: "Maximum allowed swing level duration without a new detected sweep"
  },
  { id: "textSize", type: "string", title: "Label/Text Size", defval: "Tiny", options: ["Tiny", "Small"], group: "Style" },
  { id: "cBull", type: "color", title: "Bullish", defval: "#089981", group: "Style" },
  { id: "cBear", type: "color", title: "Bearish", defval: "#f23645", group: "Style" },
  { id: "cSweepH", type: "color", title: `Sweeps${SPACE}`, defval: "rgba(120, 123, 134, 0.52)", group: "Style", inline: "S" },
  {
    id: "cSweepL",
    type: "color",
    title: "",
    defval: "rgba(120, 123, 134, 0.52)",
    group: "Style",
    inline: "S",
    tooltip: "Sweep High/Low"
  }
];
var plotConfig = [];
var drawingKinds = ["line", "label"];
var metadata = {
  title: "Change in State of Delivery (CISD) [LuxAlgo]",
  shortTitle: "LuxAlgo - CISD",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var INV = "transparent";
var GREEN = "#4CAF50";
var RED = "#FF5252";
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = Math.trunc(cfg.length);
  const minLen = cfg.minimumSequenceLength;
  const maxLen = cfg.maximumSequenceLength;
  const size = cfg.textSize.toLowerCase();
  const { cBull, cBear, cSweepH, cSweepL } = cfg;
  const bullLevelColor = String(color.new(cBull, 40));
  const bearLevelColor = String(color.new(cBear, 40));
  const sweep = cfg.trackingMethod === "Liquidity Sweep";
  const lastConfirmed = lastBarConfirmedOf(chart);
  const ph = ta.pivothigh(new Series(bars, (b) => b.high), length, 1).toArray();
  const pl = ta.pivotlow(new Series(bars, (b) => b.low), length, 1).toArray();
  resetDrawings({ line: 500, label: 500 });
  let trend = 0;
  const arrBull = [];
  const arrBear = [];
  const swingsH = [];
  const swingsL = [];
  let lastPh = { index: NaN, price: NaN };
  let lastPl = { index: NaN, price: NaN };
  let trackBull = { index: NaN, price: NaN };
  let trackBear = { index: NaN, price: NaN };
  let oBull = null;
  let oBear = null;
  const unbroken = (i, track, below) => {
    const end = i - track.index;
    if (isNaN(end))
      return true;
    for (let j = 0; j <= end; j++) {
      const c = bars[i - j].close;
      if (below ? lt(c, track.price) : gt(c, track.price))
        return false;
    }
    return true;
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const bull = gt(b.close, b.open);
    const bear = lt(b.close, b.open);
    const prev = i > 0 ? bars[i - 1] : null;
    const bull1 = prev !== null && gt(prev.close, prev.open);
    const bear1 = prev !== null && lt(prev.close, prev.open);
    if (i === 0) {
      lastPh = { index: 0, price: b.high };
      lastPl = { index: 0, price: b.low };
      oBull = { ln: line.new(0, b.open, 0, b.open, void 0, void 0, GREEN), active: true, broken: false };
      oBear = { ln: line.new(0, b.open, 0, b.open, void 0, void 0, RED), active: true, broken: false };
    }
    const bullBin = oBull;
    const bearBin = oBear;
    const phi = ph[i] ?? NaN;
    const pli = pl[i] ?? NaN;
    if (!isNaN(phi)) {
      swingsH.push({ x: i - 1, price: phi, ln: null, wick: null, active: false });
      lastPh = { index: i - 1, price: phi };
    }
    if (!isNaN(pli)) {
      swingsL.push({ x: i - 1, price: pli, ln: null, wick: null, active: false });
      lastPl = { index: i - 1, price: pli };
    }
    if (bull && bear1)
      trackBull = { index: i, price: b.open };
    if (bear && bull1)
      trackBear = { index: i, price: b.open };
    if (gt(b.close, lastPh.price))
      lastPh = { index: NaN, price: NaN };
    if (lt(b.close, lastPl.price))
      lastPl = { index: NaN, price: NaN };
    if (!sweep) {
      const confirmed = i < n - 1 || lastConfirmed;
      if (confirmed && bull && bear1) {
        if (bullBin.active && !bullBin.broken)
          line.delete(bullBin.ln);
        bullBin.active = true;
        bullBin.ln = line.new(trackBull.index, trackBull.price, i, trackBull.price, void 0, void 0, bullLevelColor);
        bullBin.broken = false;
      }
      if (confirmed && bear && bull1) {
        if (bearBin.active && !bearBin.broken)
          line.delete(bearBin.ln);
        bearBin.active = true;
        bearBin.ln = line.new(trackBear.index, trackBear.price, i, trackBear.price, void 0, void 0, bearLevelColor);
        bearBin.broken = false;
      }
      if (bullBin.active) {
        const ln = bullBin.ln;
        if (i - line.get_x1(ln) <= maxLen) {
          line.set_x2(ln, i);
          if (lt(b.close, line.get_y2(ln))) {
            if (i - line.get_x1(ln) >= minLen) {
              line.set_color(ln, cBear);
              if (trend === -1)
                line.set_style(ln, "dashed");
              bullBin.active = false;
              bullBin.broken = true;
              trend = -1;
              const x = Math.ceil((line.get_x1(ln) + i) / 2);
              label.new(x, line.get_y2(ln), "CISD", void 0, void 0, INV, "label_up", cBear, size);
            } else {
              bullBin.active = false;
              line.delete(ln);
            }
          }
        } else {
          bullBin.active = false;
          line.delete(ln);
        }
      }
      if (bearBin.active) {
        const ln = bearBin.ln;
        if (i - line.get_x1(ln) <= maxLen) {
          line.set_x2(ln, i);
          if (gt(b.close, line.get_y2(ln))) {
            if (i - line.get_x1(ln) >= minLen) {
              line.set_color(ln, cBull);
              if (trend === 1)
                line.set_style(ln, "dashed");
              bearBin.active = false;
              bearBin.broken = true;
              trend = 1;
              const x = Math.ceil((line.get_x1(ln) + i) / 2);
              label.new(x, line.get_y2(ln), "CISD", void 0, void 0, INV, "label_down", cBull, size);
            } else {
              bearBin.active = false;
              line.delete(ln);
            }
          }
        } else {
          bearBin.active = false;
          line.delete(ln);
        }
      }
      continue;
    }
    for (let k = swingsH.length - 1; k >= 0; k--) {
      const get = swingsH[k];
      const y = get.price;
      if (i - get.x > maxLen) {
        swingsH.splice(k, 1);
      } else if (get.ln !== null) {
        if (gt(b.close, line.get_y2(get.ln)))
          swingsH.splice(k, 1);
      } else if (gt(b.close, y)) {
        swingsH.splice(k, 1);
      } else if (!get.active && gt(b.high, y) && lt(b.close, y)) {
        get.ln = line.new(get.x, y, i, y, void 0, void 0, cSweepH);
        get.wick = line.new(i, y, i, b.high, void 0, void 0, cSweepH, void 0, 3);
        get.active = true;
        if (unbroken(i, trackBull, true)) {
          arrBull.push({
            ln: line.new(trackBull.index, trackBull.price, i, trackBull.price, void 0, void 0, bullLevelColor),
            active: true,
            broken: false
          });
        }
      }
    }
    for (let k = swingsL.length - 1; k >= 0; k--) {
      const get = swingsL[k];
      const y = get.price;
      if (i - get.x > maxLen) {
        swingsL.splice(k, 1);
      } else if (get.ln !== null) {
        if (lt(b.close, line.get_y2(get.ln)))
          swingsL.splice(k, 1);
      } else if (lt(b.close, y)) {
        swingsL.splice(k, 1);
      } else if (!get.active && lt(b.low, y) && gt(b.close, y)) {
        get.ln = line.new(get.x, y, i, y, void 0, void 0, cSweepL);
        get.wick = line.new(i, y, i, b.low, void 0, void 0, cSweepL, void 0, 3);
        get.active = true;
        if (unbroken(i, trackBear, false)) {
          arrBear.push({
            ln: line.new(trackBear.index, trackBear.price, i, trackBear.price, void 0, void 0, bearLevelColor),
            active: true,
            broken: false
          });
        }
      }
    }
    for (let k = arrBull.length - 1; k >= 0; k--) {
      const ln = arrBull[k].ln;
      line.set_x2(ln, i);
      const x1 = line.get_x1(ln);
      if (i - x1 > maxLen) {
        line.delete(ln);
        arrBull.splice(k, 1);
      } else if (lt(b.close, line.get_y2(ln))) {
        if (i - x1 >= minLen) {
          line.set_color(ln, cBear);
          if (trend === -1)
            line.set_style(ln, "dashed");
          trend = -1;
          label.new(Math.ceil((x1 + i) / 2), line.get_y2(ln), "CISD", void 0, void 0, INV, "label_up", cBear, size);
          label.new(i, b.high, "\u25BC", void 0, void 0, INV, "label_down", cBear, size);
        } else {
          line.delete(ln);
        }
        arrBull.splice(k, 1);
      }
    }
    for (let k = arrBear.length - 1; k >= 0; k--) {
      const ln = arrBear[k].ln;
      line.set_x2(ln, i);
      const x1 = line.get_x1(ln);
      if (i - x1 > maxLen) {
        line.delete(ln);
        arrBear.splice(k, 1);
      } else if (gt(b.close, line.get_y2(ln))) {
        if (i - x1 >= minLen) {
          line.set_color(ln, cBull);
          if (trend === 1)
            line.set_style(ln, "dashed");
          trend = 1;
          label.new(Math.ceil((x1 + i) / 2), line.get_y2(ln), "CISD", void 0, void 0, INV, "label_down", cBull, size);
          label.new(i, b.low, "\u25B2", void 0, void 0, INV, "label_up", cBull, size);
        } else {
          line.delete(ln);
        }
        arrBear.splice(k, 1);
      }
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars)
  };
}
var ChangeInStateOfDeliveryLuxAlgo = { calculate, metadata, defaultInputs, inputConfig, plotConfig, drawingKinds };
export {
  ChangeInStateOfDeliveryLuxAlgo,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
