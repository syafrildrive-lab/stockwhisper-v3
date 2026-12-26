import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-profile-heatmap.ts
import { taStep, color } from "oakscriptjs";
var DEF_HIGH_VOL = String(color.new("#FF0000", 60));
var DEF_LOW_VOL = "#FFFFE01A";
var defaultInputs = {
  lookback: 100,
  numRows: 24,
  vaPercent: 68,
  volumeType: "Both",
  colorHighVol: DEF_HIGH_VOL,
  colorLowVol: DEF_LOW_VOL,
  colorPoc: color.orange,
  colorVah: color.blue,
  colorExtreme: color.gray,
  showPoc: true,
  showVaLines: true,
  showExtremes: true
};
var inputConfig = [
  { id: "lookback", type: "int", title: "Lookback Period", defval: 100, min: 10, max: 300 },
  { id: "numRows", type: "int", title: "Profile Rows (Max 24)", defval: 24, min: 10, max: 24 },
  { id: "vaPercent", type: "int", title: "Value Area %", defval: 68, min: 5, max: 95 },
  { id: "volumeType", type: "string", title: "Volume Type", defval: "Both", options: ["Both", "Bullish", "Bearish"] },
  { id: "colorHighVol", type: "color", title: "High Volume Color", defval: DEF_HIGH_VOL },
  { id: "colorLowVol", type: "color", title: "Low Volume Color", defval: DEF_LOW_VOL },
  { id: "colorPoc", type: "color", title: "POC Line", defval: color.orange },
  { id: "colorVah", type: "color", title: "VAH/VAL Lines", defval: color.blue },
  { id: "colorExtreme", type: "color", title: "Extreme Lines", defval: color.gray },
  { id: "showPoc", type: "bool", title: "Show POC", defval: true },
  { id: "showVaLines", type: "bool", title: "Show Value Area Lines", defval: true },
  { id: "showExtremes", type: "bool", title: "Show Profile Extremes", defval: true }
];
var LEVELS = 25;
var LEVEL_COLOR = String(color.new(color.gray, 100));
var plotConfig = [
  // plot(lK, '', color = color.new(color.gray, 100), editable = false): the band edges (untitled in Pine)
  ...Array.from({ length: LEVELS }, (_v, k) => ({ id: `plot${k}`, title: `Level ${k}`, color: LEVEL_COLOR, lineWidth: 1 })),
  { id: "plot25", title: "POC", color: color.orange, lineWidth: 2 },
  { id: "plot26", title: "VAH", color: color.blue, lineWidth: 1 },
  { id: "plot27", title: "VAL", color: color.blue, lineWidth: 1 },
  { id: "plot28", title: "High", color: color.gray, lineWidth: 1, style: "linebr" },
  { id: "plot29", title: "Low", color: color.gray, lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Volume Profile Heatmap [KEYALGOS]",
  shortTitle: "Volume Profile Heatmap [KEYALGOS]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { lookback, numRows, vaPercent, volumeType } = cfg;
  const levelCount = numRows - 1;
  const volumes = new Array(numRows).fill(0);
  return {
    init() {
      const highest = taStep.highest();
      const lowest = taStep.lowest();
      const s = {
        highest,
        lowest,
        plots: Array.from({ length: 30 }, () => []),
        fillColors: Array.from({ length: LEVELS - 1 }, () => []),
        steps: [highest, lowest],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.plots, ...s.fillColors];
      return s;
    },
    bar(s, b, bars) {
      const vol = (i) => bars[i].volume ?? NaN;
      let cachedPoc = 0;
      let cachedVah = 0;
      let cachedVal = 0;
      let cachedHigh = 0;
      let cachedLow = 0;
      let cachedMaxVol = 0;
      let maxVol = 0;
      let pocIdx = 0;
      const bar = bars[b];
      const profileHigh = s.highest.step(bar.high, lookback);
      const profileLow = s.lowest.step(bar.low, lookback);
      const priceRange = profileHigh - profileLow;
      if (gt(priceRange, 0)) {
        for (let r = 0; r < numRows; r++)
          volumes[r] = 0;
        const rowHeight = priceRange / numRows;
        for (let i = 0; i < lookback; i++) {
          const j0 = b - i;
          const c = j0 >= 0 ? bars[j0] : void 0;
          let includeVol = false;
          if (volumeType === "Both")
            includeVol = true;
          else if (volumeType === "Bullish")
            includeVol = c !== void 0 && gt(c.close, c.open);
          else if (volumeType === "Bearish")
            includeVol = c !== void 0 && lt(c.close, c.open);
          const v = j0 >= 0 ? vol(j0) : NaN;
          if (includeVol && gt(v, 0) && c !== void 0) {
            let startRow = Math.trunc(Math.floor((c.low - profileLow) / rowHeight));
            let endRow = Math.trunc(Math.ceil((c.high - profileLow) / rowHeight));
            startRow = Math.max(0, Math.min(startRow, levelCount));
            endRow = Math.max(0, Math.min(endRow, levelCount));
            const volPerRow = v / (endRow - startRow + 1);
            for (let j = startRow; j <= endRow; j++)
              volumes[j] = volumes[j] + volPerRow;
          }
        }
        maxVol = NaN;
        for (const x of volumes)
          if (!isNaN(x) && (isNaN(maxVol) || x > maxVol))
            maxVol = x;
        pocIdx = volumes.findIndex((x) => eq(x, maxVol));
        if (pocIdx === -1)
          pocIdx = Math.trunc(numRows / 2);
        const pocLevel = profileLow + pocIdx * rowHeight;
        let totalVol = 0;
        for (const x of volumes)
          totalVol += x;
        const targetVol = totalVol * vaPercent / 100;
        let vaUp = pocIdx;
        let vaDown = pocIdx;
        let accVol = maxVol;
        let safety = 0;
        while (lt(accVol, targetVol) && (vaUp < levelCount || vaDown > 0) && safety < numRows) {
          safety += 1;
          const vUp = vaUp < levelCount ? volumes[vaUp + 1] : 0;
          const vDown = vaDown > 0 ? volumes[vaDown - 1] : 0;
          if (ge(vUp, vDown) && vaUp < levelCount) {
            vaUp += 1;
            accVol += vUp;
          } else if (vaDown > 0) {
            vaDown -= 1;
            accVol += vDown;
          } else {
            break;
          }
        }
        if (vaUp < vaDown) {
          vaUp = pocIdx;
          vaDown = pocIdx;
        }
        cachedPoc = pocLevel;
        cachedVah = profileLow + vaUp * rowHeight;
        cachedVal = profileLow + vaDown * rowHeight;
        cachedHigh = profileHigh;
        cachedLow = profileLow;
        cachedMaxVol = maxVol;
      } else {
        cachedPoc = bar.close;
        cachedVah = bar.close;
        cachedVal = bar.close;
        cachedHigh = bar.close;
        cachedLow = bar.close;
        cachedMaxVol = 0;
        for (let r = 0; r < numRows; r++)
          volumes[r] = 0;
      }
      const plotRange = cachedHigh - cachedLow;
      const rowHeightCalc = gt(plotRange, 0) ? plotRange / numRows : 0;
      const t = bar.time;
      for (let k = 0; k < LEVELS; k++) {
        s.plots[k][b] = { time: t, value: cachedLow + k * rowHeightCalc, color: LEVEL_COLOR };
      }
      for (let k = 0; k < LEVELS - 1; k++) {
        let c;
        if (k >= numRows || k < 0)
          c = LEVEL_COLOR;
        else {
          const ratio = gt(cachedMaxVol, 0) ? volumes[k] / cachedMaxVol : 0;
          c = String(color.from_gradient(ratio, 0, 1, cfg.colorLowVol, cfg.colorHighVol));
        }
        s.fillColors[k][b] = c;
      }
      s.plots[25][b] = { time: t, value: cfg.showPoc ? cachedPoc : NaN, color: cfg.colorPoc };
      s.plots[26][b] = { time: t, value: cfg.showVaLines ? cachedVah : NaN, color: cfg.colorVah };
      s.plots[27][b] = { time: t, value: cfg.showVaLines ? cachedVal : NaN, color: cfg.colorVah };
      s.plots[28][b] = { time: t, value: cfg.showExtremes ? cachedHigh : NaN, color: cfg.colorExtreme };
      s.plots[29][b] = { time: t, value: cfg.showExtremes ? cachedLow : NaN, color: cfg.colorExtreme };
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      const fills = s.fillColors.map((colors, k) => ({
        plot1: `plot${k}`,
        plot2: `plot${k + 1}`,
        options: { title: `Band ${k}` },
        colors: colors.slice()
      }));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills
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
var VolumeProfileHeatmap = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeProfileHeatmap,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
