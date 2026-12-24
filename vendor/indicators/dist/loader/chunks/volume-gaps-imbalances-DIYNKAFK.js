import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  WindowExtreme,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-gaps-imbalances.ts
import {
  math,
  str,
  color,
  barInterval,
  barTime
} from "oakscriptjs";
var defaultInputs = {
  prd: 200,
  rows: 50,
  src: "hlc3",
  width: 100,
  bullColor: "rgba(41, 98, 255, 0.7)",
  bearColor: "rgba(255, 152, 0, 0.7)",
  zoneColor: "rgba(49, 27, 146, 0.5)",
  sumSections: 20,
  sumPanelW: 40,
  sumGapX: 4,
  sumShowLabel: true,
  deltaPosColor: "rgba(0, 230, 118, 0.8)",
  deltaNegColor: "rgba(242, 54, 69, 0.8)",
  deltaNeutralBg: "rgba(120, 123, 134, 0.1)",
  deltaTextColor: "#FFFFFF",
  deltaMinFrac: 0.2
};
var T1 = "Number of historical bars used to build the volume profile and zero-volume gaps.\nHigher = smoother, more stable profile but heavier on performance.";
var T2 = "Number of price rows (bins) between the highest and lowest price in the lookback range.\nHigher = more detailed profile, lower = more compact.";
var T3 = "Price source used when assigning each bar to a price row in the profile (e.g. HLC3, Close).";
var T4 = "Horizontal width in bars for the main volume profile drawn to the right of price.";
var T5 = "Fill color for the bullish portion of each price row (bars where Close > Open).";
var T6 = "Fill color for the bearish portion of each price row (bars where Close <= Open).";
var T7 = "Background color used to highlight zero-volume price gaps (no traded volume in that row).";
var T8 = "Number of stacked sections in the delta panel.\nEach section aggregates Buy/Sell delta for a vertical slice of the full profile.";
var T9 = "Horizontal width in bars of the delta summary panel.";
var T10 = "Horizontal gap, in bars, between the main volume profile and the delta panel.";
var T11 = "Show or hide the \u0394 (delta) percentage text inside each delta bar.";
var T12 = "Color used when delta is positive in a section (Buy volume > Sell volume).";
var T13 = "Color used when delta is negative in a section (Sell volume > Buy volume).";
var T14 = "Background color of the delta panel and neutral areas when there is little or no delta.";
var T15 = "Text color for the \u0394 percentage labels inside the delta bars.";
var T16 = "Minimum visual size of any non-zero delta bar as a fraction of the panel width.\nUse a larger value to keep small deltas visible.";
var inputConfig = [
  { id: "prd", type: "int", title: "Lookback", defval: 200, min: 50, max: 2e3, tooltip: T1, group: "Profile Settings" },
  { id: "rows", type: "int", title: "Rows", defval: 50, min: 10, max: 100, inline: "a", tooltip: T2, group: "Profile Settings" },
  { id: "src", type: "source", title: "", defval: "hlc3", inline: "a", tooltip: T1 + "\n\n" + T2 + "\n\n" + T3, group: "Profile Settings" },
  { id: "width", type: "int", title: "Profile Placement", defval: 100, min: 1, max: 500, tooltip: T4, group: "Profile Styling" },
  { id: "bullColor", type: "color", title: "Bull Color", defval: "rgba(41, 98, 255, 0.7)", inline: "prof_set", tooltip: T5, group: "Profile Styling" },
  { id: "bearColor", type: "color", title: "Bear Color", defval: "rgba(255, 152, 0, 0.7)", inline: "prof_set", tooltip: T6, group: "Profile Styling" },
  { id: "zoneColor", type: "color", title: "Zero-Volume Zone", defval: "rgba(49, 27, 146, 0.5)", inline: "prof_set", tooltip: T5 + "\n\n" + T6 + "\n\n" + T7, group: "Profile Styling" },
  { id: "sumSections", type: "int", title: "Summary Sections", defval: 20, min: 1, max: 100, tooltip: T8, group: "Delta Summary" },
  { id: "sumPanelW", type: "int", title: "Summary Width", defval: 40, min: 10, max: 200, tooltip: T9, group: "Delta Summary" },
  { id: "sumGapX", type: "int", title: "Gap From Profile", defval: 4, min: 1, max: 50, tooltip: T10, group: "Delta Summary" },
  { id: "sumShowLabel", type: "bool", title: "Show Delta Text", defval: true, tooltip: T11, group: "Delta Summary" },
  { id: "deltaPosColor", type: "color", title: "Delta Buy Color", defval: "rgba(0, 230, 118, 0.8)", tooltip: T12, group: "Delta Styling" },
  { id: "deltaNegColor", type: "color", title: "Delta Sell Color", defval: "rgba(242, 54, 69, 0.8)", tooltip: T13, group: "Delta Styling" },
  { id: "deltaNeutralBg", type: "color", title: "Delta Neutral BG", defval: "rgba(120, 123, 134, 0.1)", tooltip: T14, group: "Delta Styling" },
  { id: "deltaTextColor", type: "color", title: "Delta Text Color", defval: "#FFFFFF", tooltip: T15, group: "Delta Styling" },
  { id: "deltaMinFrac", type: "float", title: "Delta Min Size (fraction of width)", defval: 0.2, min: 0, max: 1, step: 0.1, tooltip: T16, group: "Delta Styling" }
];
var plotConfig = [];
var metadata = {
  title: "Volume Gaps & Imbalances (Zeiierman)",
  shortTitle: "Volume Gaps & Imbalances (Zeiierman)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      let highest = null;
      let lowest = null;
      let error = null;
      try {
        highest = new WindowExtreme(false, cfg.prd);
        lowest = new WindowExtreme(true, cfg.prd);
      } catch (e) {
        error = e;
      }
      const steps = highest && lowest ? [highest, lowest] : [];
      return { highest, lowest, error, steps, vars: { hi: NaN, lo: NaN }, lists: [], series: [] };
    },
    bar(s, i, bars) {
      if (!s.highest || !s.lowest)
        throw s.error;
      s.vars.hi = s.highest.step(bars[i].high);
      s.vars.lo = s.lowest.step(bars[i].low);
    },
    // Everything is drawn on the last bar, from the lookback's bars
    result(s, bars, chart) {
      return drawProfile(bars, cfg, chart, s.vars.hi, s.vars.lo);
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
function drawProfile(bars, cfg, chart, hi, lo) {
  const { prd, rows, width } = cfg;
  const n = bars.length;
  const result = (boxes2) => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes: boxes2
  });
  if (n === 0)
    return result([]);
  const fg = foregroundColorOf(chart);
  const b = n - 1;
  const source = barSource(cfg.src);
  const boxes = [];
  const newBox = (o) => {
    boxes.push(o);
    return o;
  };
  const deleteBox = (o) => {
    const k = boxes.indexOf(o);
    if (k >= 0)
      boxes.splice(k, 1);
  };
  newBox({
    left: b - prd,
    top: hi,
    right: b + width,
    bottom: lo,
    borderColor: String(color.new(fg, 50)),
    borderWidth: 2,
    borderStyle: "dotted",
    bgColor: "transparent"
  });
  const step = (hi - lo) / rows;
  if (eq(step, 0))
    throw new Error("The highest high and the lowest low of the lookback are equal: no price row can be built");
  const lvls = [];
  const bullVols = [];
  const bearVols = [];
  for (let level = lo; le(level, hi); level += step) {
    lvls.push(level);
    bullVols.push(0);
    bearVols.push(0);
  }
  if (lvls.length < 2)
    throw new Error(`In 'array.get()' function. Index ${lvls.length} is out of bounds, array size is ${lvls.length}.`);
  const rowsUsed = lvls.length - 1;
  for (let i = prd; i >= 0; i--) {
    const k = b - i;
    if (k < 0)
      continue;
    const price = source(bars[k]);
    const isBull = gt(bars[k].close, bars[k].open);
    const volume = bars[k].volume ?? NaN;
    for (let j = 0; j < rowsUsed; j++) {
      if (gt(price, lvls[j]) && le(price, lvls[j + 1])) {
        if (isBull)
          bullVols[j] += volume;
        else
          bearVols[j] += volume;
        break;
      }
    }
  }
  let maxVol = 0;
  for (let i = 0; i < rowsUsed; i++) {
    const vol = bullVols[i] + bearVols[i];
    if (gt(vol, maxVol))
      maxVol = vol;
  }
  const profileBorder = String(color.new(fg, 90));
  const zone = [];
  for (let i = 0; i < rowsUsed; i++) {
    const bull = bullVols[i];
    const bear = bearVols[i];
    const vol = bull + bear;
    const normV = gt(maxVol, 0) ? math.round(vol / maxVol * width) : 0;
    if (gt(normV, 0)) {
      const normBull = gt(bull, 0) ? math.round(bull / vol * normV) : 0;
      const normBear = normV - normBull;
      const leftStart = b + width - normV;
      if (gt(normBull, 0)) {
        newBox({ left: leftStart, top: lvls[i + 1], right: leftStart + normBull, bottom: lvls[i], borderColor: profileBorder, bgColor: cfg.bullColor });
      }
      if (gt(normBear, 0)) {
        newBox({ left: leftStart + normBull, top: lvls[i + 1], right: b + width, bottom: lvls[i], borderColor: profileBorder, bgColor: cfg.bearColor });
      }
    }
    if (eq(vol, 0)) {
      zone.push(newBox({ left: b - prd, top: lvls[i + 1], right: b, bottom: lvls[i], borderColor: "transparent", bgColor: cfg.zoneColor }));
    }
  }
  if (zone.length > 1) {
    let i = 0;
    while (i < zone.length) {
      let currentTop = zone[i].top;
      let j = i + 1;
      while (j < zone.length) {
        const next = zone[j];
        if (gt(Math.abs(next.bottom - currentTop), 1e-10))
          break;
        currentTop = next.top;
        j += 1;
      }
      if (j - i > 1) {
        const merged = newBox({
          left: b - prd,
          top: zone[j - 1].top,
          right: b,
          bottom: zone[i].bottom,
          borderColor: "transparent",
          bgColor: cfg.zoneColor
        });
        for (let k = j - 1; k >= i; k--) {
          deleteBox(zone[k]);
          zone.splice(k, 1);
        }
        zone.splice(i, 0, merged);
      }
      i += 1;
    }
  }
  const epsilon = 1e-10;
  for (const z of zone) {
    let leftIdx = b - prd;
    for (let off = prd; off >= 0; off--) {
      const k = b - off;
      if (k < 0)
        continue;
      const low = bars[k].low;
      const high = bars[k].high;
      if (le(low, z.top + epsilon) && ge(high, z.bottom - epsilon) || ge(high, z.bottom - epsilon) && le(low, z.bottom + epsilon) || le(low, z.bottom + epsilon) && ge(high, z.top - epsilon)) {
        leftIdx = b - off;
        break;
      }
    }
    z.left = leftIdx;
  }
  if (rowsUsed > 0 && cfg.sumSections > 0) {
    const secRows = Math.max(1, Math.floor(rowsUsed / cfg.sumSections));
    const baseLeft = b + width + cfg.sumGapX;
    const baseRight = baseLeft + cfg.sumPanelW;
    const panelBorder = String(color.new(fg, 70));
    const barBorder = String(color.new(fg, 20));
    for (let s = 0; s < cfg.sumSections; s++) {
      const startIdx = s * secRows;
      const endIdx = s === cfg.sumSections - 1 ? rowsUsed - 1 : Math.min(rowsUsed - 1, (s + 1) * secRows - 1);
      if (startIdx > endIdx)
        continue;
      let segBull = 0;
      let segBear = 0;
      for (let j = startIdx; j <= endIdx; j++) {
        segBull += bullVols[j];
        segBear += bearVols[j];
      }
      const segTot = segBull + segBear;
      if (le(segTot, 0))
        continue;
      const segTop = lvls[endIdx + 1];
      const segBottom = lvls[startIdx];
      newBox({ left: baseLeft, top: segTop, right: baseRight, bottom: segBottom, borderColor: panelBorder, bgColor: cfg.deltaNeutralBg });
      const deltaPct = (segBull - segBear) / segTot * 100;
      let barLen = 0;
      if (ne(deltaPct, 0)) {
        const norm = Math.abs(deltaPct) / 100;
        barLen = cfg.sumPanelW * Math.max(cfg.deltaMinFrac, Math.min(1, norm));
      }
      let dRight = baseLeft + barLen;
      let colDelta = cfg.deltaNeutralBg;
      if (gt(deltaPct, 0))
        colDelta = cfg.deltaPosColor;
      else if (lt(deltaPct, 0))
        colDelta = cfg.deltaNegColor;
      if (eq(deltaPct, 0))
        dRight = baseLeft + 1;
      const deltaBox = newBox({
        left: baseLeft,
        top: segTop,
        right: math.round(dRight),
        bottom: segBottom,
        borderColor: barBorder,
        bgColor: colDelta
      });
      if (cfg.sumShowLabel) {
        deltaBox.text = "\u0394 " + str.tostring(deltaPct, "#.0") + "%";
        deltaBox.textColor = cfg.deltaTextColor;
      }
    }
  }
  const interval = barInterval(bars);
  const X = (index) => barTime(bars, index, interval);
  return result(boxes.map((o) => ({
    time1: X(o.left),
    price1: o.top,
    time2: X(o.right),
    price2: o.bottom,
    bgColor: o.bgColor,
    borderColor: o.borderColor,
    ...o.borderWidth !== void 0 ? { borderWidth: o.borderWidth } : {},
    ...o.borderStyle !== void 0 ? { borderStyle: o.borderStyle } : {},
    ...o.text !== void 0 ? { text: o.text, textColor: o.textColor, textHAlign: "center", textVAlign: "center" } : {}
  })));
}
var VolumeGapsImbalances = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VolumeGapsImbalances,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
