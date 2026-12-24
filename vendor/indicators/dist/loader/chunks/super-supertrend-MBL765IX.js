import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/super-supertrend.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  atrLen: 10,
  mult1: 1,
  mult2: 2,
  mult3: 3
};
var inputConfig = [
  { id: "atrLen", type: "int", title: "ATR Length", defval: 10, min: 1 },
  { id: "mult1", type: "float", title: "Multiplier 1", defval: 1, min: 0.1, step: 0.1 },
  { id: "mult2", type: "float", title: "Multiplier 2", defval: 2, min: 0.1, step: 0.1 },
  { id: "mult3", type: "float", title: "Multiplier 3", defval: 3, min: 0.1, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "ST1", color: "#26A69A", lineWidth: 1 },
  { id: "plot1", title: "ST2", color: "#2962FF", lineWidth: 2 },
  { id: "plot2", title: "ST3", color: "#FF6D00", lineWidth: 2 }
];
var metadata = {
  title: "Super SuperTrend",
  shortTitle: "SST",
  overlay: true
};
var LIME = "#00FF00";
var RED = "#FF0000";
var YELLOW = "#FFFF00";
var GREEN = "#008000";
var allSTs = [
  { up: "shape0", down: "shape1", upShape: "flag", upColor: YELLOW, arrowUp: "arrow0", arrowDn: "arrow1" },
  { up: "shape2", down: "shape3", upShape: "triangleUp", upColor: GREEN, arrowUp: "arrow2", arrowDn: "arrow3" },
  { up: "shape4", down: "shape5", upShape: "triangleUp", upColor: GREEN, arrowUp: "arrow4", arrowDn: "arrow5" }
];
function study(inputs) {
  const { atrLen, mult1, mult2, mult3 } = { ...defaultInputs, ...inputs };
  const mults = [mult1, mult2, mult3];
  const warmup = atrLen;
  return {
    init() {
      const atr = taStep.atr(atrLen);
      const s = {
        atr,
        st: [[], [], []],
        dir: [[], [], []],
        plots: [[], [], []],
        markers: [],
        arrows: [],
        candles: [],
        steps: [atr],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.arrows];
      s.series = [...s.st, ...s.dir, ...s.plots, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const atrVal = s.atr.step(b.high, b.low, b.close);
      for (let k = 0; k < 3; k++) {
        const st = s.st[k];
        const dir = s.dir[k];
        const hl2 = (b.high + b.low) / 2;
        const atr = (atrVal ?? 0) * mults[k];
        const up = hl2 - atr;
        const dn = hl2 + atr;
        if (i === 0) {
          st[i] = up;
          dir[i] = 1;
        } else {
          const prevDir = dir[i - 1];
          const prevSt = st[i - 1];
          const close = b.close;
          const prevClose = bars[i - 1].close;
          const trailUp = prevClose > prevSt && prevDir === 1 ? Math.max(up, prevSt) : up;
          const trailDn = prevClose < prevSt && prevDir === -1 ? Math.min(dn, prevSt) : dn;
          if (prevDir === 1) {
            if (close < trailUp) {
              dir[i] = -1;
              st[i] = trailDn;
            } else {
              dir[i] = 1;
              st[i] = trailUp;
            }
          } else {
            if (close > trailDn) {
              dir[i] = 1;
              st[i] = trailUp;
            } else {
              dir[i] = -1;
              st[i] = trailDn;
            }
          }
        }
        s.plots[k][i] = i < warmup ? { time, value: NaN } : { time, value: st[i], color: dir[i] === 1 ? "#26A69A" : "#EF5350" };
      }
      if (i >= warmup + 1) {
        for (let k = 0; k < 3; k++) {
          const { up, down, upShape, upColor, arrowUp, arrowDn } = allSTs[k];
          const st = s.st[k];
          const dir = s.dir[k];
          if (dir[i] === 1 && dir[i - 1] === -1) {
            s.arrows.push({ time, id: arrowUp, value: 1, color: LIME });
          } else if (dir[i] === -1 && dir[i - 1] === 1) {
            s.arrows.push({ time, id: arrowDn, value: -1, color: RED });
          }
          const close = b.close;
          const prevClose = bars[i - 1].close;
          const stVal = st[i];
          const prevStVal = st[i - 1];
          const crossAbove = close > stVal && prevClose <= prevStVal;
          const crossBelow = close < stVal && prevClose >= prevStVal;
          if (crossAbove)
            s.markers.push({ time, position: "bottom", shape: upShape, color: upColor, id: up });
          if (crossBelow)
            s.markers.push({ time, position: "bottom", shape: "triangleDown", color: RED, id: down });
        }
      }
      s.candles[i] = {
        time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: b.open < b.close ? "#26A69A" : "#EF5350",
        wickColor: "#787B86"
      };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "plot0": s.plots[0].slice(),
          "plot1": s.plots[1].slice(),
          "plot2": s.plots[2].slice()
        },
        markers: s.markers.slice(),
        arrows: s.arrows.slice(),
        plotCandles: { candle0: s.candles.slice() }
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
var SuperSupertrend = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SuperSupertrend,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
