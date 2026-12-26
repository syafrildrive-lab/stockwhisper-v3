import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/order-block-detector.ts
import { ta, Series, color } from "oakscriptjs";
import { executeScript, indicator as declareIndicator, box, line } from "oakscriptjs/script";
var defaultInputs = {
  length: 5,
  bullExtLast: 3,
  bgBullCss: "rgba(22, 148, 0, 0.2)",
  bullCss: "#169400",
  bullAvgCss: "rgba(149, 152, 161, 0.63)",
  bearExtLast: 3,
  bgBearCss: "rgba(255, 17, 0, 0.2)",
  bearCss: "#ff1100",
  bearAvgCss: "rgba(149, 152, 161, 0.63)",
  lineStyle: "\u23AF\u23AF\u23AF",
  lineWidth: 1,
  mitigation: "Wick"
};
var inputConfig = [
  { id: "length", type: "int", title: "Volume Pivot Length", defval: 5, min: 1 },
  { id: "bullExtLast", type: "int", title: "Bullish OB\u2004", defval: 3, min: 1, inline: "bull" },
  { id: "bgBullCss", type: "color", title: "", defval: "rgba(22, 148, 0, 0.2)", inline: "bull" },
  { id: "bullCss", type: "color", title: "", defval: "#169400", inline: "bull" },
  { id: "bullAvgCss", type: "color", title: "", defval: "rgba(149, 152, 161, 0.63)", inline: "bull" },
  { id: "bearExtLast", type: "int", title: "Bearish OB", defval: 3, min: 1, inline: "bear" },
  { id: "bgBearCss", type: "color", title: "", defval: "rgba(255, 17, 0, 0.2)", inline: "bear" },
  { id: "bearCss", type: "color", title: "", defval: "#ff1100", inline: "bear" },
  { id: "bearAvgCss", type: "color", title: "", defval: "rgba(149, 152, 161, 0.63)", inline: "bear" },
  { id: "lineStyle", type: "string", title: "Average Line Style", defval: "\u23AF\u23AF\u23AF", options: ["\u23AF\u23AF\u23AF", "----", "\xB7\xB7\xB7\xB7"] },
  { id: "lineWidth", type: "int", title: "Average Line Width", defval: 1, min: 1 },
  { id: "mitigation", type: "string", title: "Mitigation Methods", defval: "Wick", options: ["Wick", "Close"] }
];
var plotConfig = [
  { id: "plot0", title: "Bull OB", color: "#169400", lineWidth: 2, style: "linebr", display: "none" },
  { id: "plot1", title: "Bear OB", color: "#ff1100", lineWidth: 2, style: "linebr", display: "none" }
];
var metadata = {
  title: "Order Block Detector [LuxAlgo]",
  shortTitle: "Order Block Detector [LuxAlgo]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var indexOf = (arr, x) => arr.findIndex((v) => eq(v, x));
function removeMitigated(blocks, target, bull) {
  let mitigated = false;
  const targetArray = bull ? blocks.btm : blocks.top;
  for (let k = 0; k < targetArray.length; k++) {
    const element = targetArray[k];
    const idx = indexOf(targetArray, element);
    if (bull ? gt(element, target) : gt(target, element)) {
      mitigated = true;
      blocks.top.splice(idx, 1);
      blocks.btm.splice(idx, 1);
      blocks.avg.splice(idx, 1);
      blocks.left.splice(idx, 1);
    }
  }
  return mitigated;
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length } = cfg;
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const closeS = new Series(bars, (b) => b.close);
  const upper = A(ta.highest(highS, length));
  const lower = A(ta.lowest(lowS, length));
  const closeMode = cfg.mitigation === "Close";
  const targetBull = closeMode ? A(ta.lowest(closeS, length)) : lower;
  const targetBear = closeMode ? A(ta.highest(closeS, length)) : upper;
  const phv = A(ta.pivothigh(new Series(bars, (b) => b.volume ?? NaN), length, length));
  const style = cfg.lineStyle === "----" ? "dashed" : cfg.lineStyle === "\xB7\xB7\xB7\xB7" ? "dotted" : "solid";
  const interval = barInterval(bars);
  const bullOb = new Array(n).fill(NaN);
  const bearOb = new Array(n).fill(NaN);
  const mitigatedBull = new Array(n).fill(false);
  const mitigatedBear = new Array(n).fill(false);
  const run = executeScript(() => {
    declareIndicator(metadata.title, { overlay: true, max_boxes_count: 500, max_labels_count: 500, max_lines_count: 500 });
    const bull = { top: [], btm: [], avg: [], left: [] };
    const bear = { top: [], btm: [], avg: [], left: [] };
    const makeDrawings = (extLast, bgCss, borderCss, lvlCss) => {
      const obBox = [];
      const obLvl = [];
      for (let i = 0; i <= extLast - 1; i++) {
        obBox.unshift(box.new(NaN, NaN, NaN, NaN, String(color.new(borderCss, 70)), void 0, void 0, "right", "bar_time", bgCss));
        obLvl.unshift(line.new(NaN, NaN, NaN, NaN, "bar_time", "right", lvlCss, style, cfg.lineWidth));
      }
      return { obBox, obLvl };
    };
    const bullDrawings = n > 0 ? makeDrawings(cfg.bullExtLast, cfg.bgBullCss, cfg.bullCss, cfg.bullAvgCss) : null;
    const bearDrawings = n > 0 ? makeDrawings(cfg.bearExtLast, cfg.bgBearCss, cfg.bearCss, cfg.bearAvgCss) : null;
    let os = 0;
    for (let i = 0; i < n; i++) {
      const back = i >= length ? bars[i - length] : void 0;
      if (back && gt(back.high, upper[i]))
        os = 0;
      else if (back && gt(lower[i], back.low))
        os = 1;
      const isPivot = back !== void 0 && !Number.isNaN(phv[i]) && phv[i] !== 0;
      if (isPivot && back && os === 1) {
        const top = (back.high + back.low) / 2;
        bull.top.unshift(top);
        bull.btm.unshift(back.low);
        bull.avg.unshift((top + back.low) / 2);
        bull.left.unshift(back.time * 1e3);
        bullOb[i] = back.low;
      }
      if (isPivot && back && os === 0) {
        const btm = (back.high + back.low) / 2;
        bear.top.unshift(back.high);
        bear.btm.unshift(btm);
        bear.avg.unshift((back.high + btm) / 2);
        bear.left.unshift(back.time * 1e3);
        bearOb[i] = back.high;
      }
      mitigatedBull[i] = removeMitigated(bull, targetBull[i], true);
      mitigatedBear[i] = removeMitigated(bear, targetBear[i], false);
    }
    const setOrderBlocks = (blocks, extLast, d) => {
      if (blocks.top.length === 0)
        return;
      for (let i = 0; i <= Math.min(extLast - 1, blocks.top.length - 1); i++) {
        const left = blocks.left[i];
        box.set_lefttop(d.obBox[i], left, blocks.top[i]);
        box.set_rightbottom(d.obBox[i], left, blocks.btm[i]);
        line.set_xy1(d.obLvl[i], left, blocks.avg[i]);
        const barIndex = bars.findIndex((b) => b.time * 1e3 === left);
        line.set_xy2(d.obLvl[i], barTime(bars, barIndex + 1, interval) * 1e3, blocks.avg[i]);
      }
    };
    if (bullDrawings)
      setOrderBlocks(bull, cfg.bullExtLast, bullDrawings);
    if (bearDrawings)
      setOrderBlocks(bear, cfg.bearExtLast, bearDrawings);
  }, bars);
  const shifted = (values, css) => bars.map((b, i) => ({ time: b.time, value: i + length < n ? values[i + length] : NaN, color: css }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: shifted(bullOb, cfg.bullCss), plot1: shifted(bearOb, cfg.bearCss) },
    lines: run.result.lines ?? [],
    boxes: run.result.boxes ?? [],
    // alertcondition(bull_ob / bear_ob (a price: na and 0 are false), mitigated_bull / mitigated_bear)
    alerts: alertStates(alertConditions, bars, [
      bullOb.map((v) => !Number.isNaN(v) && v !== 0),
      bearOb.map((v) => !Number.isNaN(v) && v !== 0),
      mitigatedBull,
      mitigatedBear
    ])
  };
}
var alertConditions = [
  { id: "alert0", title: "Bullish OB Formed", message: "Bullish order block detected" },
  { id: "alert1", title: "Bearish OB Formed", message: "bearish order block detected" },
  { id: "alert2", title: "Bullish OB Mitigated", message: "Bullish order block mitigated" },
  { id: "alert3", title: "Bearish OB Mitigated", message: "bearish order block mitigated" }
];
var OrderBlockDetector = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  OrderBlockDetector,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
