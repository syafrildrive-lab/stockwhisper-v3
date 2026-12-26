import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/liquidity-voids.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  mode: "Historical",
  back: 360,
  lqTH: 0.5,
  lqBC: "rgba(8, 153, 129, 0.27)",
  lqSC: "rgba(242, 54, 69, 0.27)",
  lqTX: false,
  lqVF: true,
  lqFC: "rgba(120, 123, 134, 0.27)"
};
var inputConfig = [
  { id: "mode", type: "string", title: "Mode", defval: "Historical", options: ["Present", "Historical"], inline: "MOD" },
  {
    id: "back",
    type: "int",
    title: " # Bars",
    defval: 360,
    min: 100,
    max: 5e3,
    step: 10,
    inline: "MOD",
    tooltip: "The mode option controls the number of visual objects presented, where\n\n- Historical, takes into account all data available to the user\n- Present, takes into account only the last X bars specified in the '# Bars' option"
  },
  {
    id: "lqTH",
    type: "float",
    title: "Liquidity Voids Threshold",
    defval: 0.5,
    min: 0,
    step: 0.1,
    group: "Liquidity Detection",
    tooltip: "Act as a filter while detecting the Liquidity Voids. When set to 0 means no filtering is applied, increasing the value causes the script to check the width of the void compared to a fixed-length ATR value"
  },
  { id: "lqBC", type: "color", title: "Bullish", defval: "rgba(8, 153, 129, 0.27)", inline: "VD", group: "Liquidity Detection" },
  { id: "lqSC", type: "color", title: "Bearish", defval: "rgba(242, 54, 69, 0.27)", inline: "VD", group: "Liquidity Detection" },
  { id: "lqTX", type: "bool", title: "Label", defval: false, inline: "VD", group: "Liquidity Detection" },
  {
    id: "lqVF",
    type: "bool",
    title: "Filled Liquidity Voids",
    defval: true,
    inline: "FL",
    group: "Liquidity Detection",
    tooltip: "Toggles the visibility of the Filled Liquidity Voids"
  },
  { id: "lqFC", type: "color", title: "", defval: "rgba(120, 123, 134, 0.27)", inline: "FL", group: "Liquidity Detection" }
];
var plotConfig = [];
var metadata = {
  title: "Liquidity Voids (FVG) [LuxAlgo]",
  shortTitle: "LuxAlgo - Liquidity Voids (FVG)",
  overlay: true
};
var MAX_BOXES = 500;
var SLICES = 13;
var VOID_TEXT = "Liquidity Void   ";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let fgColor = foregroundColorOf(void 0);
  return {
    // "Present" mode looks for voids on the last "# Bars" bars: the bars looked at follow the bar count
    key: (bars) => cfg.mode === "Present" ? `n${bars.length}` : "",
    init(_bars, chart) {
      fgColor = foregroundColorOf(chart);
      const atr = taStep.atr(144);
      return { atr, steps: [atr], vars: { alive: [], lqV: [], prevBull: false, prevBear: false }, lists: [], series: [] };
    },
    bar(s, i, bars) {
      const n = bars.length;
      const v = s.vars;
      const { alive, lqV } = v;
      const b = bars[i];
      const atr = (s.atr.step(b.high, b.low, b.close) ?? NaN) * cfg.lqTH;
      const newBox = (left, top, right, bottom, bg, text = "", valign = null) => {
        const nb = { left, top, right, bottom, bg, text, valign, textColor: text ? "transparent" : null, deleted: false };
        alive.push(nb);
        if (alive.length > MAX_BOXES + 5)
          for (const old of alive.splice(0, alive.length - MAX_BOXES))
            old.deleted = true;
        lqV.push(nb);
      };
      const per = cfg.mode === "Present" ? n - 1 - i <= cfg.back : true;
      let bull = false;
      let bear = false;
      if (per) {
        const h2 = i >= 2 ? bars[i - 2].high : NaN;
        const l2 = i >= 2 ? bars[i - 2].low : NaN;
        const c1 = i >= 1 ? bars[i - 1].close : NaN;
        bull = gt(b.low - h2, atr) && gt(b.low, h2) && gt(c1, h2);
        if (bull) {
          if (v.prevBull) {
            const l1 = bars[i - 1].low;
            const st = Math.abs(b.low - l1) / SLICES;
            for (let k = 0; k < SLICES; k++)
              newBox(i - 2, l1 + (k + 1) * st, i, l1 + k * st, cfg.lqBC);
          } else {
            const st = Math.abs(b.low - h2) / SLICES;
            for (let k = 0; k < SLICES; k++) {
              if (cfg.lqTX && k === 0)
                newBox(i - 2, h2 + (k + 1) * st, i, h2 + k * st, cfg.lqBC, VOID_TEXT, "bottom");
              else
                newBox(i - 2, h2 + (k + 1) * st, i, h2 + k * st, cfg.lqBC);
            }
          }
        }
        bear = gt(l2 - b.high, atr) && lt(b.high, l2) && lt(c1, l2);
        if (bear) {
          const st = v.prevBear ? Math.abs(bars[i - 1].high - b.high) / SLICES : Math.abs(l2 - b.high) / SLICES;
          for (let k = 0; k < SLICES; k++) {
            if (!v.prevBear && cfg.lqTX && k === SLICES - 1)
              newBox(i - 2, b.high + (k + 1) * st, i, b.high + k * st, cfg.lqSC, VOID_TEXT, "top");
            else
              newBox(i - 2, b.high + (k + 1) * st, i, b.high + k * st, cfg.lqSC);
          }
        }
      }
      v.prevBull = bull;
      v.prevBear = bear;
      if (lqV.length > 0) {
        for (let bn = lqV.length - 1; bn >= 0; bn--) {
          if (bn >= lqV.length)
            continue;
          const cb = lqV[bn];
          const tBX = cb.deleted ? NaN : cb.top;
          const bBX = cb.deleted ? NaN : cb.bottom;
          if (gt(b.high, bBX) && lt(b.low, tBX)) {
            if (cfg.lqVF) {
              cb.bg = cfg.lqFC;
            } else {
              cb.deleted = true;
              alive.splice(alive.indexOf(cb), 1);
            }
            lqV.splice(bn, 1);
          } else if (!cb.deleted) {
            cb.right = i + 1;
            if (i - cb.left > 21)
              cb.textColor = fgColor;
          }
        }
        if (lqV.length > 500)
          lqV.shift();
      }
    },
    // the boxes and the open list pointing at them: one clone keeps the shared objects shared
    copyVars: (v) => structuredClone(v),
    result(s, bars) {
      const interval = barInterval(bars);
      const T = (index) => barTime(bars, index, interval);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        boxes: s.vars.alive.map((b) => ({
          time1: T(b.left),
          price1: b.top,
          time2: T(b.right),
          price2: b.bottom,
          bgColor: b.bg,
          borderColor: "transparent",
          ...b.text ? { text: b.text, textSize: "tiny", textHAlign: "right", textVAlign: b.valign } : {},
          ...b.textColor !== null ? { textColor: b.textColor } : {}
        }))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var LiquidityVoids = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  LiquidityVoids,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
