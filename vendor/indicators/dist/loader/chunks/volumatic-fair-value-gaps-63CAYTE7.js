import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/volumatic-fair-value-gaps.ts
import {
  ta,
  str,
  color,
  timeframe,
  Series,
  box,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  mitigationSrc: "close",
  bullGaps: true,
  bearGaps: true,
  volumeBars: true,
  bullColor: "rgba(26, 194, 216, 0.5)",
  bearColor: "rgba(216, 118, 26, 0.5)"
};
var inputConfig = [
  { id: "mitigationSrc", type: "string", title: "FVGs Mitigation Source", defval: "close", options: ["close", "high/low"] },
  { id: "bullGaps", type: "bool", title: "Bullish FVG", defval: true },
  { id: "bearGaps", type: "bool", title: "Bearish FVG", defval: true },
  { id: "volumeBars", type: "bool", title: "Volume Bars", defval: true },
  { id: "bullColor", type: "color", title: "Bullish", defval: defaultInputs.bullColor, inline: "colors" },
  { id: "bearColor", type: "color", title: "Bearish", defval: defaultInputs.bearColor, inline: "colors" }
];
var plotConfig = [];
var metadata = {
  title: "Volumatic Fair Value Gaps [BigBeluga]",
  shortTitle: "Volumatic Fair Value Gaps [BigBeluga]",
  overlay: true
};
var MAX_BOXES = 500;
var WHITE = "#FFFFFF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const bg = backgroundColorOf(chart);
  const fg = foregroundColorOf(chart);
  const chartTf = chartTimeframe(bars, chart);
  if (chartTf !== "") {
    const chartSeconds = timeframe.in_seconds(chartTf);
    const minutes = chartSeconds / 60;
    const tf = minutes <= 1 ? "5S" : String(Math.ceil(minutes / 10));
    if (timeframe.in_seconds(tf) > chartSeconds) {
      throw new Error(`The chart's timeframe must be greater or equal to the \`${tf}\` timeframe used with \`request.security_lower_tf()\`.`);
    }
  }
  const vol = (b) => b.volume === void 0 || isNaN(b.volume) ? 0 : b.volume;
  const sumBull = bars.map((b) => gt(b.close, b.open) ? vol(b) : 0);
  const sumBear = bars.map((b) => lt(b.close, b.open) ? vol(b) : 0);
  const totalVolume = sumBull.map((v, i) => v + sumBear[i]);
  const diff = bars.map((b, i) => {
    if (i < 2)
      return NaN;
    const p1 = bars[i - 1];
    const p2 = bars[i - 2];
    return gt(p1.close, p1.open) ? (b.low - p2.high) / b.low * 100 : (p2.low - b.high) / b.high * 100;
  });
  const largest = ta.percentile_nearest_rank(Series.fromArray(bars, diff), 1e3, 100).toArray();
  resetDrawings({ box: MAX_BOXES });
  const dash = table.new("top_right", 100, 100, bg);
  const fvgs = [];
  const removeAt = (index) => {
    const k = index < 0 ? fvgs.length + index : index;
    if (k < 0 || k >= fvgs.length) {
      throw new Error(`Index ${index} is out of bounds, array size is ${fvgs.length}`);
    }
    fvgs.splice(k, 1);
  };
  const deleteFvg = (fvg) => {
    box.delete(fvg.body);
    box.delete(fvg.bullBar);
    box.delete(fvg.bearBar);
  };
  const bullCss = cfg.bullColor;
  const bearCss = cfg.bearColor;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    if (i <= 100)
      continue;
    const b = bars[i];
    const p1 = bars[i - 1];
    const p2 = bars[i - 2];
    const sizeFVG = diff[i] / (largest[i] ?? NaN) * 100;
    const filterFVG = gt(sizeFVG, 10);
    const isBullGap = lt(p2.high, b.low) && lt(p2.high, p1.high) && lt(p2.low, b.low) && filterFVG;
    const isBearGap = gt(p2.low, b.high) && gt(p2.low, p1.low) && gt(p2.high, b.high) && filterFVG;
    const addGap = (isBull, top, bottom) => {
      const body = box.new(
        i - 1,
        top,
        i + 5,
        bottom,
        "transparent",
        void 0,
        void 0,
        void 0,
        void 0,
        color.new(isBull ? bullCss : bearCss, 70),
        "",
        void 0,
        WHITE
      );
      const mid = (top + bottom) / 2;
      const bullVol = sumBull[i - 1] / totalVolume[i - 1] * 100;
      const bearVol = sumBear[i - 1] / totalVolume[i - 1] * 100;
      const left = box.get_left(body);
      const bearBar = box.new(
        left,
        box.get_top(body),
        left,
        mid,
        bg,
        void 0,
        void 0,
        void 0,
        void 0,
        bearCss,
        "",
        void 0,
        WHITE
      );
      const bullBar = box.new(
        left,
        mid,
        left,
        box.get_bottom(body),
        bg,
        void 0,
        void 0,
        void 0,
        void 0,
        bullCss,
        "",
        void 0,
        WHITE
      );
      fvgs.push({ body, bull: Math.trunc(bullVol), bear: Math.trunc(bearVol), isBull, bullBar, bearBar, totalVol: totalVolume[i - 1] });
    };
    if (isBullGap && cfg.bullGaps)
      addGap(true, b.low, p2.high);
    if (isBearGap && cfg.bearGaps)
      addGap(false, p2.low, b.high);
    if (fvgs.length > 0) {
      for (let k = 0; k < fvgs.length; k++) {
        const fvg = fvgs[k];
        const src1 = cfg.mitigationSrc === "close" ? b.close : b.low;
        const src2 = cfg.mitigationSrc === "close" ? b.close : b.high;
        const left = box.get_left(fvg.body);
        const right = box.get_right(fvg.body);
        if (fvg.isBull) {
          if (lt(src1, box.get_bottom(fvg.body))) {
            deleteFvg(fvg);
            removeAt(fvgs.indexOf(fvg));
          }
        } else if (gt(src2, box.get_top(fvg.body))) {
          deleteFvg(fvg);
          removeAt(fvgs.indexOf(fvg));
        }
        box.set_right(fvg.body, i + 25);
        box.set_text(fvg.body, str.tostring(fvg.totalVol, "volume"));
        box.set_text_halign(fvg.body, "right");
        box.set_text_color(fvg.body, bg);
        if (cfg.volumeBars) {
          const size = Math.trunc(right - left) / 200;
          box.set_right(fvg.bullBar, Math.trunc(left + size * fvg.bull));
          box.set_right(fvg.bearBar, Math.trunc(left + size * fvg.bear));
          box.set_text(fvg.bullBar, str.tostring(fvg.bull, "percent"));
          box.set_text(fvg.bearBar, str.tostring(fvg.bear, "percent"));
          box.set_text_color(fvg.bullBar, fg);
          box.set_text_color(fvg.bearBar, fg);
          box.set_text_halign(fvg.bullBar, "right");
          box.set_text_halign(fvg.bearBar, "right");
        } else {
          box.set_text(fvg.bearBar, "");
          box.set_text(fvg.bullBar, "");
        }
      }
    }
    if (fvgs.length > 0) {
      for (let a = 0; a <= fvgs.length - 1; a++) {
        const fvg = fvgs[a];
        const top = box.get_top(fvg.body);
        const bot = box.get_bottom(fvg.body);
        for (let j = 0; j <= fvgs.length - 1; j++) {
          if (a === j)
            continue;
          const l = fvgs[j];
          const top1 = box.get_top(l.body);
          if (lt(top1, top) && gt(top1, bot)) {
            deleteFvg(fvg);
            removeAt(fvgs.indexOf(fvg));
          }
        }
      }
    }
    if (fvgs.length > 10)
      deleteFvg(fvgs.shift());
    if (i === n - 1) {
      let bullCount = 0;
      let bearCount = 0;
      let bullVolume = 0;
      let bearVolume = 0;
      for (const fvg of fvgs) {
        if (fvg.isBull) {
          bullCount += 1;
          bullVolume += fvg.totalVol;
        } else {
          bearCount += 1;
          bearVolume += fvg.totalVol;
        }
      }
      table.cell(dash, 0, 0, "FVG Type", void 0, void 0, fg);
      table.cell(dash, 1, 0, "On Chart", void 0, void 0, fg);
      table.cell(dash, 2, 0, "Total Volume", void 0, void 0, fg);
      table.cell(dash, 0, 1, "Bullish FVG", void 0, void 0, color.new(bullCss, 0));
      table.cell(dash, 1, 1, str.tostring(bullCount), void 0, void 0, fg);
      table.cell(dash, 2, 1, str.tostring(bullVolume, "volume"), void 0, void 0, fg);
      table.cell(dash, 0, 2, "Bearish FVG", void 0, void 0, color.new(bearCss, 0));
      table.cell(dash, 1, 2, str.tostring(bearCount), void 0, void 0, fg);
      table.cell(dash, 2, 2, str.tostring(bearVolume, "volume"), void 0, void 0, fg);
    }
  }
  setDrawingBar(null);
  const out = drawingOutputs(bars, n > 0 && bars[0].time >= 1e12 ? "ms" : "s");
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes: out.boxes ?? [],
    tables: out.tables ?? []
  };
}
var VolumaticFairValueGaps = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VolumaticFairValueGaps,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
