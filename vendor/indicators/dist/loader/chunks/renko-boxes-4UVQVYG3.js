import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/renko-boxes.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  atrLength: 200,
  atrMult: 1,
  bullColor: "#089981",
  bearColor: "#f23645",
  fillTransp: 90
};
var inputConfig = [
  { id: "atrLength", type: "int", title: "ATR Length", defval: 200, min: 1 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 1, min: 0.1, step: 0.1 },
  { id: "bullColor", type: "color", title: "Bullish Color", defval: "#089981" },
  { id: "bearColor", type: "color", title: "Bearish Color", defval: "#f23645" },
  { id: "fillTransp", type: "int", title: "Transparency", defval: 90, min: 0, max: 100 }
];
var plotConfig = [
  // Pine linestyle = plot.linestyle_dotted: PlotConfig has no line style, drawn solid
  { id: "plot0", title: "Renko Average", color: "#089981", lineWidth: 1 },
  { id: "plot1", title: "Reversal Dots", color: "#089981", lineWidth: 2, style: "circles" },
  { id: "plot2", title: "Renko Upper", color: "#089981", lineWidth: 1, style: "linebr" },
  { id: "plot3", title: "Renko Lower", color: "#089981", lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Renko Boxes [LuxAlgo]",
  shortTitle: "LuxAlgo - Renko Boxes",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const atr = taStep.atr(cfg.atrLength);
      const s = {
        atr,
        upper: [],
        lower: [],
        dir: [],
        avgData: [],
        dotData: [],
        upperData: [],
        lowerData: [],
        fillColors: [],
        steps: [atr],
        vars: { renkoUpper: NaN, renkoLower: NaN, direction: 0 },
        lists: [],
        series: []
      };
      s.series = [s.upper, s.lower, s.dir, s.avgData, s.dotData, s.upperData, s.lowerData, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const close = b.close;
      const brickSize = s.atr.step(b.high, b.low, b.close) * cfg.atrMult;
      let renkoUpper = v.renkoUpper;
      let renkoLower = v.renkoLower;
      let direction = v.direction;
      if (i > cfg.atrLength) {
        if (isNaN(renkoUpper)) {
          renkoUpper = close;
          renkoLower = close - brickSize;
          direction = 1;
        } else {
          const upThreshold = renkoUpper + brickSize;
          const downThreshold = renkoLower - brickSize;
          const up = () => {
            const numBricks = Math.floor((close - renkoUpper) / brickSize);
            renkoLower = renkoUpper + (numBricks - 1) * brickSize;
            renkoUpper = renkoUpper + numBricks * brickSize;
          };
          const down = () => {
            const numBricks = Math.floor((renkoLower - close) / brickSize);
            renkoUpper = renkoLower - (numBricks - 1) * brickSize;
            renkoLower = renkoLower - numBricks * brickSize;
          };
          if (direction === 1) {
            if (gt(close, upThreshold))
              up();
            else if (gt(downThreshold, close)) {
              down();
              direction = -1;
            }
          } else if (gt(downThreshold, close)) {
            down();
          } else if (gt(close, upThreshold)) {
            up();
            direction = 1;
          }
        }
      }
      v.renkoUpper = renkoUpper;
      v.renkoLower = renkoLower;
      v.direction = direction;
      s.upper[i] = renkoUpper;
      s.lower[i] = renkoLower;
      s.dir[i] = direction;
      const changed = i > 0 && (ne(renkoUpper, s.upper[i - 1]) || ne(renkoLower, s.lower[i - 1]));
      const reversed = i > 0 && direction !== s.dir[i - 1];
      const avg = (renkoUpper + renkoLower) / 2;
      const plotColor = direction === 1 ? cfg.bullColor : cfg.bearColor;
      const finalColor = changed ? "transparent" : plotColor;
      const time = b.time;
      s.avgData[i] = { time, value: avg, color: plotColor };
      s.dotData[i] = { time, value: reversed ? avg : NaN, color: plotColor };
      s.upperData[i] = { time, value: renkoUpper, color: finalColor };
      s.lowerData[i] = { time, value: renkoLower, color: finalColor };
      s.fillColors[i] = changed ? "transparent" : String(color.new(plotColor, cfg.fillTransp));
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.avgData.slice(),
          plot1: s.dotData.slice(),
          plot2: s.upperData.slice(),
          plot3: s.lowerData.slice()
        },
        fills: [{
          plot1: "plot2",
          plot2: "plot3",
          options: { title: "Renko Box Fill" },
          colors: s.fillColors.slice()
        }]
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
var RenkoBoxes = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RenkoBoxes,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
