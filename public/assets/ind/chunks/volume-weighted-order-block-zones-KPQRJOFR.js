import {
  foregroundColorOf,
  lastBarConfirmedOf,
  mintickOf
} from "./chunk-H55OUSQC.js";

// src/community/volume-weighted-order-block-zones.ts
import {
  ta,
  str,
  color,
  Series,
  line,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  swLen: 10,
  maxOB: 10,
  displacement: 4,
  minVolStrength: 0,
  lblSize: "small",
  bullObColor: "#4bffa5",
  bearObColor: "#ff784f",
  bullLineColor: "#4bffa5",
  bearLineColor: "#ff784f",
  plTextColor: "#4bffa5",
  phTextColor: "#ff784f"
};
var G_OB = "Order Block Settings";
var G_DISP = "Display Settings";
var G_COL = "Color Settings";
var inputConfig = [
  {
    id: "swLen",
    type: "int",
    title: "Swing Detection Length",
    defval: 10,
    group: G_OB,
    tooltip: "Number of bars before and after a pivot high/low required to confirm a swing structure."
  },
  {
    id: "maxOB",
    type: "int",
    title: "Max Active Order Blocks",
    defval: 10,
    group: G_OB,
    tooltip: "Maximum number of active order block zones allowed on the chart simultaneously."
  },
  {
    id: "displacement",
    type: "float",
    title: "Displacement Multiplier",
    defval: 4,
    step: 0.1,
    group: G_OB,
    tooltip: "ATR multiplier added to or subtracted from the pivot to establish the displacement trigger level."
  },
  {
    id: "minVolStrength",
    type: "int",
    title: "Min Volume Strength (%)",
    defval: 0,
    min: 0,
    max: 100,
    group: G_OB,
    tooltip: "Filters out pivot points and order blocks with volume strength lower than this percentage."
  },
  {
    id: "lblSize",
    type: "string",
    title: "Label Size",
    defval: "small",
    options: ["tiny", "small", "normal", "large"],
    group: G_DISP,
    tooltip: "Controls the font size for PL, PH, B, and S labels."
  },
  { id: "bullObColor", type: "color", title: "Bullish/Bearish OB Colors", defval: "#4bffa5", group: G_COL, inline: "ob1" },
  {
    id: "bearObColor",
    type: "color",
    title: "",
    defval: "#ff784f",
    group: G_COL,
    inline: "ob1",
    tooltip: "Base color used for Bullish Order Block background zones.\nBase color used for Bearish Order Block background zones."
  },
  { id: "bullLineColor", type: "color", title: "Bullish/Bearish Trigger Line", defval: "#4bffa5", group: G_COL, inline: "ob2" },
  {
    id: "bearLineColor",
    type: "color",
    title: "",
    defval: "#ff784f",
    group: G_COL,
    inline: "ob2",
    tooltip: "Color of the Bullish Displacement Trigger Line.\nColor of the Bearish Displacement Trigger Line."
  },
  { id: "plTextColor", type: "color", title: "Pivot Low/High Text Color", defval: "#4bffa5", group: G_COL, inline: "ob3" },
  {
    id: "phTextColor",
    type: "color",
    title: "",
    defval: "#ff784f",
    group: G_COL,
    inline: "ob3",
    tooltip: "Base color of the Pivot Low (PL) label text.\nBase color of the Pivot High (PH) label text."
  }
];
var plotConfig = [];
var drawingKinds = ["line", "label", "box"];
var metadata = {
  title: "Volume-Weighted Order Block Zones [BigBeluga]",
  shortTitle: "Volume-Weighted Order Block Zones [BigBeluga]",
  overlay: true
};
var CALC_BARS = 3e3;
var MAX_OBJECTS = 500;
var ge = (a, b) => a - b >= -1e-10;
var le = (a, b) => a - b <= 1e-10;
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const swLen = Math.trunc(cfg.swLen);
  const maxOB = Math.trunc(cfg.maxOB);
  const { displacement, minVolStrength } = cfg;
  const lblSize = cfg.lblSize;
  const lblSize1 = { tiny: "small", small: "normal", normal: "large", large: "huge" }[lblSize];
  const fg = foregroundColorOf(chart);
  const mintick = mintickOf(chart);
  const lastConfirmed = lastBarConfirmedOf(chart);
  const N = bars.length;
  const ms = N > 0 && bars[0].time >= 1e12;
  const base = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {}
  };
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS, box: MAX_OBJECTS });
  if (N === 0)
    return base;
  const s = Math.max(0, N - CALC_BARS);
  const cb = bars.slice(s);
  const n = cb.length;
  const high = cb.map((b) => b.high);
  const low = cb.map((b) => b.low);
  const close = cb.map((b) => b.close);
  const volume = cb.map((b) => b.volume ?? NaN);
  const num = (v) => v === null || v === void 0 ? NaN : v;
  const arr = (x) => x.toArray().map(num);
  const highS = new Series(cb, (b) => b.high);
  const lowS = new Series(cb, (b) => b.low);
  const pHigh = arr(ta.pivothigh(highS, swLen, swLen));
  const pLow = arr(ta.pivotlow(lowS, swLen, swLen));
  const volMA = arr(ta.sma(new Series(cb, (b) => b.volume ?? NaN), 20));
  const atr = arr(ta.atr(cb, 100));
  const highestSincePivot = arr(ta.highest(highS, swLen));
  const lowestSincePivot = arr(ta.lowest(lowS, swLen));
  const at = (a, j) => j >= 0 && j < a.length ? a[j] : NaN;
  const volumeColor = (vol, sma, baseColor) => {
    const volRatio = sma > 0 ? vol / sma : 1;
    const rawAlpha = Math.trunc(96 - volRatio * 12);
    const alpha = Number.isNaN(rawAlpha) ? NaN : Math.min(Math.max(rawAlpha, 40), 92);
    return [String(color.new(baseColor, alpha)), 100 - alpha];
  };
  const bullLevels = new Array(n).fill(NaN);
  const bearLevels = new Array(n).fill(NaN);
  {
    let bull = NaN, bear = NaN;
    for (let j = 0; j < n; j++) {
      if (!Number.isNaN(pLow[j]) && volumeColor(at(volume, j - swLen), at(volMA, j - swLen), cfg.plTextColor)[1] >= minVolStrength) {
        bull = at(low, j - swLen) + atr[j] * displacement;
      }
      if (!Number.isNaN(pHigh[j]) && volumeColor(at(volume, j - swLen), at(volMA, j - swLen), cfg.phTextColor)[1] >= minVolStrength) {
        bear = at(high, j - swLen) - atr[j] * displacement;
      }
      bullLevels[j] = bull;
      bearLevels[j] = bear;
    }
  }
  const closeS = new Series(cb, (b) => b.close);
  const crossUp = ta.crossover(closeS, Series.fromArray(cb, bullLevels)).toArray().map((v) => !!v);
  const crossDown = ta.crossunder(closeS, Series.fromArray(cb, bearLevels)).toArray().map((v) => !!v);
  const obBoxes = [];
  let bullObHigh = NaN, bullObLow = NaN, bullObBar = NaN, bullObVol = NaN, bullLevel = NaN;
  let bullTriggered = true;
  let bearObHigh = NaN, bearObLow = NaN, bearObBar = NaN, bearObVol = NaN, bearLevel = NaN;
  let bearTriggered = true;
  let lastBullRetest = 0;
  let lastBearRetest = 0;
  let liveBullLine = null;
  let liveBearLine = null;
  const removeOverlapping = (bullish, hi, lo) => {
    for (let k = obBoxes.length - 1; k >= 0; k--) {
      const ob = obBoxes[k];
      if (ob.isBullish === bullish) {
        const oldHigh = box.get_top(ob.body);
        const oldLow = box.get_bottom(ob.body);
        if (ge(hi, oldLow) && le(lo, oldHigh)) {
          box.delete(ob.body);
          line.delete(ob.triggerLevel);
          obBoxes.splice(k, 1);
        }
      }
    }
  };
  const store = (ob) => {
    obBoxes.push(ob);
    if (obBoxes.length > maxOB) {
      const old = obBoxes.shift();
      box.delete(old.body);
      line.delete(old.triggerLevel);
    }
  };
  const newBox = (x1, top, x2, bottom, bg, baseColor, strength) => box.new(
    x1,
    top,
    x2,
    bottom,
    String(color.new(baseColor, 100)),
    void 0,
    void 0,
    void 0,
    void 0,
    bg,
    `${str.tostring(strength)}%`,
    "small",
    fg,
    "center",
    "center"
  );
  for (let j = 0; j < n; j++) {
    const bi = s + j;
    const isLast = j === n - 1;
    setDrawingBar(bi, isLast);
    const confirmed = !isLast || lastConfirmed;
    if (!Number.isNaN(pLow[j])) {
      const tempObVol = at(volume, j - swLen);
      const [, plStrength] = volumeColor(tempObVol, at(volMA, j - swLen), cfg.plTextColor);
      if (plStrength >= minVolStrength) {
        bullObHigh = at(high, j - swLen);
        bullObLow = at(low, j - swLen);
        bullObBar = bi - swLen;
        bullObVol = tempObVol;
        bullLevel = bullObLow + atr[j] * displacement;
        bullTriggered = ge(highestSincePivot[j], bullLevel);
        const plTextColor = String(color.new(cfg.plTextColor, 80 - plStrength));
        if (liveBullLine)
          line.delete(liveBullLine);
        if (!bullTriggered) {
          liveBullLine = line.new(bullObBar, bullLevel, bi, bullLevel, "bar_index", "none", cfg.bullLineColor, "dashed");
        } else {
          liveBullLine = null;
          let crossOffset = 0;
          for (let off = swLen - 1; off >= 0; off--) {
            if (ge(at(close, j - off), bullLevel) || ge(at(high, j - off), bullLevel)) {
              crossOffset = off;
              break;
            }
          }
          const crossBar = bi - crossOffset;
          let isMitigated = false;
          for (let off = crossOffset; off >= 0; off--) {
            if (lt(at(low, j - off), bullObLow)) {
              isMitigated = true;
              break;
            }
          }
          if (!isMitigated) {
            const [bullColor, bullStrength] = volumeColor(bullObVol, at(volMA, j - swLen), cfg.bullObColor);
            removeOverlapping(true, bullObHigh, bullObLow);
            const l = line.new(bullObBar, bullLevel, crossBar, bullLevel, "bar_index", "none", cfg.bullLineColor, "solid");
            const b = newBox(bullObBar, bullObHigh, bi, bullObLow, bullColor, cfg.bullObColor, bullStrength);
            store({ body: b, triggerLevel: l, isBullish: true });
          }
        }
        label.new(
          bullObBar,
          pLow[j],
          "PL",
          "bar_index",
          "price",
          String(color.new(color.black, 100)),
          "label_up",
          plTextColor,
          lblSize,
          void 0,
          `Pivot Low: ${str.tostring(pLow[j], "mintick", mintick)}
Volume Strength: ${str.tostring(plStrength)}%`
        );
      }
    }
    if (!Number.isNaN(pHigh[j])) {
      const tempObVol = at(volume, j - swLen);
      const [, phStrength] = volumeColor(tempObVol, at(volMA, j - swLen), cfg.phTextColor);
      if (phStrength >= minVolStrength) {
        bearObHigh = at(high, j - swLen);
        bearObLow = at(low, j - swLen);
        bearObBar = bi - swLen;
        bearObVol = tempObVol;
        bearLevel = bearObHigh - atr[j] * displacement;
        bearTriggered = le(lowestSincePivot[j], bearLevel);
        const phTextColor = String(color.new(cfg.phTextColor, 80 - phStrength));
        if (liveBearLine)
          line.delete(liveBearLine);
        if (!bearTriggered) {
          liveBearLine = line.new(bearObBar, bearLevel, bi, bearLevel, "bar_index", "none", cfg.bearLineColor, "dashed");
        } else {
          liveBearLine = null;
          let crossOffset = 0;
          for (let off = swLen - 1; off >= 0; off--) {
            if (le(at(close, j - off), bearLevel) || le(at(low, j - off), bearLevel)) {
              crossOffset = off;
              break;
            }
          }
          const crossBar = bi - crossOffset;
          let isMitigated = false;
          for (let off = crossOffset; off >= 0; off--) {
            if (gt(at(high, j - off), bearObHigh)) {
              isMitigated = true;
              break;
            }
          }
          if (!isMitigated) {
            const [bearColor, bearStrength] = volumeColor(bearObVol, at(volMA, j - swLen), cfg.bearObColor);
            removeOverlapping(false, bearObHigh, bearObLow);
            const l = line.new(bearObBar, bearLevel, crossBar, bearLevel, "bar_index", "none", cfg.bearLineColor, "solid");
            const b = newBox(bearObBar, bearObHigh, bi, bearObLow, bearColor, cfg.bearObColor, bearStrength);
            store({ body: b, triggerLevel: l, isBullish: false });
          }
        }
        label.new(
          bearObBar,
          pHigh[j],
          "PH",
          "bar_index",
          "price",
          String(color.new(color.black, 100)),
          "label_down",
          phTextColor,
          lblSize,
          void 0,
          `Pivot High: ${str.tostring(pHigh[j], "mintick", mintick)}
Volume Strength: ${str.tostring(phStrength)}%`
        );
      }
    }
    if (!bullTriggered && liveBullLine)
      line.set_x2(liveBullLine, bi);
    if (!bearTriggered && liveBearLine)
      line.set_x2(liveBearLine, bi);
    for (let k = obBoxes.length - 1; k >= 0; k--) {
      const ob = obBoxes[k];
      box.set_right(ob.body, bi);
      const obTop = box.get_top(ob.body);
      const obBottom = box.get_bottom(ob.body);
      const isInvalidated = ob.isBullish ? lt(low[j], obBottom) : gt(high[j], obTop);
      if (isInvalidated) {
        box.delete(ob.body);
        line.delete(ob.triggerLevel);
        obBoxes.splice(k, 1);
      } else if (ob.isBullish) {
        const bullCrossUp = le(at(low, j - 1), obTop) && gt(low[j], obTop) || le(at(close, j - 1), obTop) && gt(close[j], obTop);
        if (bullCrossUp && confirmed && bi - lastBullRetest > 5) {
          label.new(
            bi,
            low[j],
            "B",
            "bar_index",
            "price",
            String(color.new(cfg.bullLineColor, 80)),
            "label_up",
            fg,
            lblSize1,
            void 0,
            "Bullish OB Retest"
          );
          lastBullRetest = bi;
        }
      } else {
        const bearCrossDown = ge(at(high, j - 1), obBottom) && lt(high[j], obBottom) || ge(at(close, j - 1), obBottom) && lt(close[j], obBottom);
        if (bearCrossDown && confirmed && bi - lastBearRetest > 5) {
          label.new(
            bi,
            high[j],
            "S",
            "bar_index",
            "price",
            String(color.new(cfg.bearLineColor, 80)),
            "label_down",
            fg,
            lblSize1,
            void 0,
            "Bearish OB Retest"
          );
          lastBearRetest = bi;
        }
      }
    }
    if (crossUp[j] && !Number.isNaN(bullObBar) && !bullTriggered && confirmed) {
      bullTriggered = true;
      const [bullColor, bullStrength] = volumeColor(bullObVol, at(volMA, j - (bi - bullObBar)), cfg.bullObColor);
      if (liveBullLine)
        line.delete(liveBullLine);
      liveBullLine = null;
      removeOverlapping(true, bullObHigh, bullObLow);
      const b = newBox(bullObBar, bullObHigh, bi, bullObLow, bullColor, cfg.bullObColor, bullStrength);
      const l = line.new(bullObBar, bullLevel, bi, bullLevel, "bar_index", "none", cfg.bullLineColor, "solid");
      store({ body: b, triggerLevel: l, isBullish: true });
    }
    if (crossDown[j] && !Number.isNaN(bearObBar) && !bearTriggered && confirmed) {
      bearTriggered = true;
      const [bearColor, bearStrength] = volumeColor(bearObVol, at(volMA, j - (bi - bearObBar)), cfg.bearObColor);
      if (liveBearLine)
        line.delete(liveBearLine);
      liveBearLine = null;
      removeOverlapping(false, bearObHigh, bearObLow);
      const b = newBox(bearObBar, bearObHigh, bi, bearObLow, bearColor, cfg.bearObColor, bearStrength);
      const l = line.new(bearObBar, bearLevel, bi, bearLevel, "bar_index", "none", cfg.bearLineColor, "solid");
      store({ body: b, triggerLevel: l, isBullish: false });
    }
  }
  setDrawingBar(null);
  return { ...base, ...drawingOutputs(bars, ms ? "ms" : "s") };
}
var VolumeWeightedOrderBlockZones = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  VolumeWeightedOrderBlockZones,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
