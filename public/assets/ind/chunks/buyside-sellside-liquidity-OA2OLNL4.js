import {
  tickerOf
} from "./chunk-H55OUSQC.js";

// src/community/buyside-sellside-liquidity.ts
import { ta, Series, color, math, setDrawingBar } from "oakscriptjs";
import { executeScript, indicator as declareIndicator, box, line } from "oakscriptjs/script";
var hasAlertFunction = true;
var defaultInputs = {
  liqLen: 7,
  margin: 6.9,
  liqBuy: true,
  marBuy: 2.3,
  cLiqB: "#4caf50",
  liqSel: true,
  marSel: 2.3,
  cLiqS: "#f23645",
  lqVoid: false,
  cLqvB: "#4caf50",
  cLqvS: "#f23645",
  lqText: false,
  mode: "Present",
  visLiq: 3
};
var GROUP = "Liquidity Detection";
var inputConfig = [
  { id: "liqLen", type: "int", title: "Detection Length", defval: 7, min: 3, max: 13, inline: "LIQ", group: GROUP },
  { id: "margin", type: "float", title: "Margin", defval: 6.9, min: 4, max: 9, step: 0.1, inline: "LIQ", group: GROUP },
  { id: "liqBuy", type: "bool", title: "Buyside Liquidity Zones, Margin", defval: true, inline: "Buyside", group: GROUP },
  { id: "marBuy", type: "float", title: "", defval: 2.3, min: 1.5, max: 10, step: 0.1, inline: "Buyside", group: GROUP },
  { id: "cLiqB", type: "color", title: "", defval: "#4caf50", inline: "Buyside", group: GROUP },
  { id: "liqSel", type: "bool", title: "Sellside Liquidity Zones, Margin", defval: true, inline: "Sellside", group: GROUP },
  { id: "marSel", type: "float", title: "", defval: 2.3, min: 1.5, max: 10, step: 0.1, inline: "Sellside", group: GROUP },
  { id: "cLiqS", type: "color", title: "", defval: "#f23645", inline: "Sellside", group: GROUP },
  { id: "lqVoid", type: "bool", title: "Liquidity Voids, Bullish", defval: false, inline: "void", group: GROUP },
  { id: "cLqvB", type: "color", title: "", defval: "#4caf50", inline: "void", group: GROUP },
  { id: "cLqvS", type: "color", title: "Bearish", defval: "#f23645", inline: "void", group: GROUP },
  { id: "lqText", type: "bool", title: "Label", defval: false, inline: "void", group: GROUP },
  { id: "mode", type: "string", title: "Mode", defval: "Present", options: ["Present", "Historical"], inline: "MOD", group: GROUP },
  { id: "visLiq", type: "int", title: "\xA0\xA0\xA0\xA0# Visible Levels", defval: 3, min: 1, max: 50, inline: "MOD", group: GROUP }
];
var plotConfig = [];
var metadata = {
  title: "Buyside & Sellside Liquidity [LuxAlgo]",
  shortTitle: "LuxAlgo - Buyside & Sellside Liquidity",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var pineMin = (a, b) => math.min(a, b);
var pineMax = (a, b) => math.max(a, b);
var NA_COLOR = NaN;
var MAX_SIZE = 50;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { liqLen, marBuy, marSel, visLiq } = cfg;
  const liqMar = 10 / cfg.margin;
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const atr = A(ta.atr(bars, 10));
  const atr200 = A(ta.atr(bars, 200));
  const ph = A(ta.pivothigh(new Series(bars, (b) => b.high), liqLen, 1));
  const pl = A(ta.pivotlow(new Series(bars, (b) => b.low), liqLen, 1));
  const ticker = tickerOf(chart);
  const alertCalls = [];
  const alertOf = (time, message) => alertCalls.push({ time, message, freq: "once_per_bar" });
  const run = executeScript(() => {
    declareIndicator(metadata.title, { overlay: true, max_lines_count: 500, max_boxes_count: 500 });
    const zzD = new Array(MAX_SIZE).fill(0);
    const zzX = new Array(MAX_SIZE).fill(0);
    const zzY = new Array(MAX_SIZE).fill(NaN);
    const inOut = (d, x, y) => {
      zzD.unshift(d);
      zzX.unshift(x);
      zzY.unshift(y);
      zzD.pop();
      zzX.pop();
      zzY.pop();
    };
    const emptyLiq = () => ({ bx: null, bxz: null, bxt: null, brZ: false, brL: false, ln: null, lne: null });
    const liqB = [emptyLiq()];
    const liqS = [emptyLiq()];
    const liqV = [];
    const deleteLiq = (x) => {
      if (x.bx)
        box.delete(x.bx);
      if (x.bxz)
        box.delete(x.bxz);
      if (x.bxt)
        box.delete(x.bxt);
      if (x.ln)
        line.delete(x.ln);
      if (x.lne)
        line.delete(x.lne);
    };
    const y1Of = (x) => x.ln ? line.get_y1(x.ln) : NaN;
    let prevBull = null;
    let prevBear = null;
    for (let i = 0; i < n; i++) {
      setDrawingBar(i, i === n - 1);
      const b = bars[i];
      const per = cfg.mode === "Present" ? n - 1 - i <= 500 : true;
      const x2 = i - 1;
      const margin = atr[i] / liqMar;
      const detect = (side) => {
        const pivot = side === 1 ? ph[i] : pl[i];
        if (Number.isNaN(pivot) || pivot === 0)
          return;
        const dir = zzD[0];
        const y1 = zzY[0];
        const y2 = i > 0 ? side === 1 ? bars[i - 1].high : bars[i - 1].low : 0;
        if (side === 1 ? dir < 1 : dir > -1) {
          inOut(side, x2, y2);
        } else if (dir === side && (side === 1 ? gt(pivot, y1) : gt(y1, pivot))) {
          zzX[0] = x2;
          zzY[0] = y2;
        }
        if (!per)
          return;
        let count = 0;
        let stP = 0;
        let stB = 0;
        let minP = 0;
        let maxP = 1e7;
        for (let k = 0; k <= MAX_SIZE - 1; k++) {
          if (zzD[k] !== side)
            continue;
          const y = zzY[k];
          if (side === 1 ? gt(y, pivot + margin) : gt(pivot - margin, y))
            break;
          if (gt(y, pivot - margin) && gt(pivot + margin, y)) {
            count += 1;
            stB = zzX[k];
            stP = y;
            if (gt(y, minP))
              minP = y;
            if (gt(maxP, y))
              maxP = y;
          }
        }
        if (count <= 2)
          return;
        const arr = side === 1 ? liqB : liqS;
        const css = side === 1 ? cfg.cLiqB : cfg.cLiqS;
        const getB = arr[0];
        const mid = (minP + maxP) / 2;
        if (getB.bx && stB === box.get_left(getB.bx)) {
          box.set_top(getB.bx, mid + margin);
          box.set_rightbottom(getB.bx, i + 10, mid - margin);
        } else {
          const bx = box.new(stB, mid + margin, i + 10, mid - margin, NA_COLOR, void 0, void 0, void 0, void 0, NA_COLOR);
          const bxz = box.new(NaN, NaN, NaN, NaN, NA_COLOR, void 0, void 0, void 0, void 0, NA_COLOR);
          const bxt = box.new(
            stB,
            stP,
            i + 10,
            stP,
            NA_COLOR,
            void 0,
            void 0,
            void 0,
            void 0,
            NA_COLOR,
            side === 1 ? "Buyside liquidity" : "Sellside liquidity",
            "tiny",
            String(color.new(css, 25)),
            "left",
            side === 1 ? "bottom" : "top"
          );
          const ln = line.new(stB, stP, i - 1, stP, void 0, void 0, String(color.new(css, 0)));
          const lne = line.new(i - 1, stP, NaN, stP, void 0, void 0, String(color.new(css, 0)), "dotted");
          arr.unshift({ bx, bxz, bxt, brZ: false, brL: false, ln, lne });
          alertOf(b.time, (side === 1 ? "buyside" : "sellside") + " liquidity level detected/updated for " + ticker);
        }
        if (arr.length > visLiq)
          deleteLiq(arr.pop());
      };
      detect(1);
      detect(-1);
      for (const x of liqB) {
        if (!x.brL) {
          if (x.lne)
            line.set_x2(x.lne, i);
          if (x.bx && gt(b.high, box.get_top(x.bx))) {
            x.brL = true;
            x.brZ = true;
            alertOf(b.time, "buyside liquidity level breached for " + ticker);
            if (x.bxz) {
              box.set_lefttop(x.bxz, i - 1, pineMin(y1Of(x) + marBuy * atr[i], b.high));
              box.set_rightbottom(x.bxz, i + 1, y1Of(x));
              box.set_bgcolor(x.bxz, String(color.new(cfg.cLiqB, cfg.liqBuy ? 73 : 100)));
            }
          }
        } else if (x.brZ) {
          if (gt(b.low, y1Of(x) - marBuy * atr[i]) && gt(y1Of(x) + marBuy * atr[i], b.high)) {
            if (x.bxz) {
              box.set_right(x.bxz, i + 1);
              box.set_top(x.bxz, pineMax(b.high, box.get_top(x.bxz)));
            }
            if (cfg.liqBuy && x.lne)
              line.set_x2(x.lne, i + 1);
          } else {
            x.brZ = false;
          }
        }
      }
      for (const x of liqS) {
        if (!x.brL) {
          if (x.lne)
            line.set_x2(x.lne, i);
          if (x.bx && gt(box.get_bottom(x.bx), b.low)) {
            x.brL = true;
            x.brZ = true;
            alertOf(b.time, "sellside liquidity level breached for " + ticker);
            if (x.bxz) {
              box.set_lefttop(x.bxz, i - 1, y1Of(x));
              box.set_rightbottom(x.bxz, i + 1, pineMax(y1Of(x) - marSel * atr[i], b.low));
              box.set_bgcolor(x.bxz, String(color.new(cfg.cLiqS, cfg.liqSel ? 73 : 100)));
            }
          }
        } else if (x.brZ) {
          if (gt(b.low, y1Of(x) - marSel * atr[i]) && gt(y1Of(x) + marSel * atr[i], b.high)) {
            if (x.bxz)
              box.set_rightbottom(x.bxz, i + 1, pineMin(b.low, box.get_bottom(x.bxz)));
            if (cfg.liqSel && x.lne)
              line.set_x2(x.lne, i + 1);
          } else {
            x.brZ = false;
          }
        }
      }
      if (cfg.lqVoid && per) {
        const h2 = i >= 2 ? bars[i - 2].high : NaN;
        const l2 = i >= 2 ? bars[i - 2].low : NaN;
        const c1 = i >= 1 ? bars[i - 1].close : NaN;
        const bull = gt(b.low - h2, atr200[i]) && gt(b.low, h2) && gt(c1, h2);
        const bear = gt(l2 - b.high, atr200[i]) && gt(l2, b.high) && gt(l2, c1);
        const parts = 13;
        if (bull) {
          const bg = String(color.new(cfg.cLqvB, 90));
          const base = prevBull === true ? bars[i - 1].low : h2;
          const st = Math.abs(b.low - base) / parts;
          for (let k = 0; k <= parts - 1; k++) {
            if (prevBull !== true && cfg.lqText && k === 0) {
              liqV.push(box.new(
                i - 2,
                base + k * st,
                i,
                base + (k + 1) * st,
                NA_COLOR,
                void 0,
                void 0,
                void 0,
                void 0,
                bg,
                "Liquidity Void   ",
                "tiny",
                NA_COLOR,
                "right",
                "bottom"
              ));
            } else {
              liqV.push(box.new(i - 2, base + k * st, i, base + (k + 1) * st, NA_COLOR, void 0, void 0, void 0, void 0, bg));
            }
          }
        }
        if (bear) {
          const bg = String(color.new(cfg.cLqvS, 90));
          const st = Math.abs((prevBear === true ? bars[i - 1].high : l2) - b.high) / parts;
          for (let k = 0; k <= parts - 1; k++) {
            if (prevBear !== true && cfg.lqText && k === parts - 1) {
              liqV.push(box.new(
                i - 2,
                b.high + k * st,
                i,
                b.high + (k + 1) * st,
                NA_COLOR,
                void 0,
                void 0,
                void 0,
                void 0,
                bg,
                "Liquidity Void   ",
                "tiny",
                NA_COLOR,
                "right",
                "top"
              ));
            } else {
              liqV.push(box.new(i - 2, b.high + k * st, i, b.high + (k + 1) * st, NA_COLOR, void 0, void 0, void 0, void 0, bg));
            }
          }
        }
        prevBull = bull;
        prevBear = bear;
      } else {
        prevBull = null;
        prevBear = null;
      }
      if (liqV.length > 0) {
        const c1 = i >= 1 ? bars[i - 1].close : NaN;
        const signDiffers = (a, c) => !Number.isNaN(a) && !Number.isNaN(c) && Math.sign(a) !== Math.sign(c);
        for (let bn = liqV.length - 1; bn >= 0; bn--) {
          if (bn >= liqV.length)
            continue;
          const cb = liqV[bn];
          const ba = (box.get_bottom(cb) + box.get_top(cb)) / 2;
          if (signDiffers(c1 - ba, b.close - ba) || signDiffers(c1 - ba, b.low - ba) || signDiffers(c1 - ba, b.high - ba)) {
            liqV.splice(bn, 1);
          } else {
            box.set_right(cb, i + 1);
            if (i - box.get_left(cb) > 21)
              box.set_text_color(cb, String(color.new(color.gray, 25)));
          }
        }
      }
    }
    setDrawingBar(null);
  }, bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: run.result.lines ?? [],
    boxes: run.result.boxes ?? [],
    alertCalls
  };
}
var BuysideSellsideLiquidity = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  BuysideSellsideLiquidity,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
