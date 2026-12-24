import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/3-lines-rci-psy-signal-rsi-background.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rciShortLen: 9,
  rciMidLen: 26,
  rciLongLen: 52,
  psyLen: 12,
  psyOverbought: 70,
  psyOversold: 30,
  rciOverHeat: 80,
  adxLen: 14,
  adxWeak: 20,
  adxMid: 30,
  rsiLen: 14,
  rsiOB: 68,
  rsiOS: 32
};
var inputConfig = [
  { id: "rciShortLen", type: "int", title: "RCI \u77ED\u671F", defval: 9 },
  { id: "rciMidLen", type: "int", title: "RCI \u4E2D\u671F", defval: 26 },
  { id: "rciLongLen", type: "int", title: "RCI \u9577\u671F", defval: 52 },
  { id: "psyLen", type: "int", title: "\u30B5\u30A4\u30B3\u30ED\u30B8\u30AB\u30EB\u671F\u9593", defval: 12 },
  { id: "psyOverbought", type: "int", title: "\u30B5\u30A4\u30B3\u30ED\u30B8\u30AB\u30EB\u8CB7\u308F\u308C\u3059\u304E", defval: 70 },
  { id: "psyOversold", type: "int", title: "\u30B5\u30A4\u30B3\u30ED\u30B8\u30AB\u30EB\u58F2\u3089\u308C\u3059\u304E", defval: 30 },
  { id: "rciOverHeat", type: "int", title: "RCI \u904E\u71B1\u30E9\u30A4\u30F3", defval: 80 },
  { id: "adxLen", type: "int", title: "ADX\u671F\u9593", defval: 14 },
  { id: "adxWeak", type: "int", title: "ADX\u5F31\u3044\u30C8\u30EC\u30F3\u30C9\u95BE\u5024", defval: 20 },
  { id: "adxMid", type: "int", title: "ADX\u4E2D\u9593\u30C8\u30EC\u30F3\u30C9\u95BE\u5024", defval: 30 },
  { id: "rsiLen", type: "int", title: "RSI \u9577\u3055", defval: 14 },
  { id: "rsiOB", type: "int", title: "RSI \u8CB7\u308F\u308C\u3059\u304E\u30E9\u30A4\u30F3", defval: 68 },
  { id: "rsiOS", type: "int", title: "RSI \u58F2\u3089\u308C\u3059\u304E\u30E9\u30A4\u30F3", defval: 32 }
];
var plotConfig = [
  { id: "plot0", title: "RCI \u77ED\u671F", color: color.red, lineWidth: 1 },
  { id: "plot1", title: "RCI \u4E2D\u671F", color: color.blue, lineWidth: 1 },
  { id: "plot2", title: "RCI \u9577\u671F", color: color.green, lineWidth: 1 },
  { id: "plot3", title: "\u30B5\u30A4\u30B3\u30ED\u30B8\u30AB\u30EB\u30B7\u30B0\u30CA\u30EB", color: color.gray, lineWidth: 3, style: "columns" },
  { id: "plot4", title: "ADX", color: color.blue, lineWidth: 2 }
];
var RED = String(color.new(color.red, 0));
var GREEN = String(color.new(color.green, 0));
var GRAY = String(color.new(color.gray, 0));
var hlineConfig = [
  { id: "hline_top1", price: 80, title: "", color: RED, linestyle: "dashed" },
  { id: "hline_top2", price: 100, title: "", color: RED, linestyle: "dashed" },
  { id: "hline_bottom1", price: -80, title: "", color: GREEN, linestyle: "dashed" },
  { id: "hline_bottom2", price: -100, title: "", color: GREEN, linestyle: "dashed" },
  { id: "hline_plus80", price: 80, title: "RCI +80\u30E9\u30A4\u30F3", color: color.red, linestyle: "dotted" },
  { id: "hline_minus80", price: -80, title: "RCI -80\u30E9\u30A4\u30F3", color: color.green, linestyle: "dotted" },
  { id: "hline_zero", price: 0, title: "\u30BC\u30ED\u30E9\u30A4\u30F3", color: color.gray, linestyle: "dashed" },
  { id: "hline_adx_mid", price: 30, title: "\u4E2D\u9593\u95BE\u5024", color: color.gray, linestyle: "dotted" }
];
var TOP_FILL = String(color.new(color.red, 80));
var BOTTOM_FILL = String(color.new(color.green, 80));
var fillConfig = [
  { id: "fill_top", plot1: "hline_top1", plot2: "hline_top2", color: TOP_FILL },
  { id: "fill_bottom", plot1: "hline_bottom1", plot2: "hline_bottom2", color: BOTTOM_FILL }
];
var metadata = {
  title: "3 Lines RCI + Psy Signal + RSI Background",
  shortTitle: "3 Lines RCI + Psy Signal + RSI Background",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const obBg = String(color.new(color.red, 87));
  const osBg = String(color.new(color.green, 87));
  const blue0 = String(color.new(color.blue, 0));
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const rci = (src, bi, length) => {
    if (!(bi >= length))
      return NaN;
    const arr = new Array(length);
    for (let i = 0; i < length; i++)
      arr[i] = src[bi - i];
    let sumD = 0;
    for (let i = 0; i < length; i++) {
      let rank = 1;
      for (let j = 0; j < length; j++)
        if (gt(arr[j], arr[i]))
          rank += 1;
      const d = i - (rank - 1);
      sumD += d * d;
    }
    const rciVal = 100 * (1 - 6 * sumD / (length * (length * length - 1)));
    return Math.max(-100, Math.min(100, rciVal));
  };
  return {
    init() {
      const s = {
        rsi: taStep.rsi(cfg.rsiLen),
        smTR: taStep.rma(cfg.adxLen),
        smPlusDM: taStep.rma(cfg.adxLen),
        smMinusDM: taStep.rma(cfg.adxLen),
        adx: taStep.rma(cfg.adxLen),
        close: [],
        plots: Array.from({ length: 5 }, () => []),
        bgColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.smTR, s.smPlusDM, s.smMinusDM, s.adx];
      s.lists = [s.bgColors];
      s.series = [s.close, ...s.plots];
      return s;
    },
    bar(s, bi, bars) {
      const b = bars[bi];
      const t = b.time;
      const close = s.close;
      close[bi] = b.close;
      const rsi = s.rsi.step(b.close) ?? NaN;
      let psyCount = 0;
      for (let i = 0; i <= cfg.psyLen - 1; i++) {
        if (bi - i - 1 >= 0 && gt(close[bi - i], close[bi - i - 1]))
          psyCount += 1;
      }
      const psy = 100 * psyCount / cfg.psyLen;
      let sig = NaN;
      let col = GRAY;
      if (gt(psy, cfg.psyOverbought)) {
        sig = (psy - cfg.psyOverbought) / (100 - cfg.psyOverbought) * 100;
        col = RED;
      } else if (gt(cfg.psyOversold, psy)) {
        sig = (psy - cfg.psyOversold) / cfg.psyOversold * 100;
        col = GREEN;
      }
      const prev = bi > 0 ? bars[bi - 1] : void 0;
      const upMove = b.high - (prev ? prev.high : NaN);
      const downMove = (prev ? prev.low : NaN) - b.low;
      const plusDM = gt(upMove, downMove) && gt(upMove, 0) ? upMove : 0;
      const minusDM = gt(downMove, upMove) && gt(downMove, 0) ? downMove : 0;
      const prevClose = prev ? prev.close : NaN;
      const tr = Math.max(b.high - b.low, Math.max(Math.abs(b.high - prevClose), Math.abs(b.low - prevClose)));
      const smTR = s.smTR.step(tr) ?? NaN;
      const smPlusDM = s.smPlusDM.step(plusDM) ?? NaN;
      const smMinusDM = s.smMinusDM.step(minusDM) ?? NaN;
      const plusDI = 100 * smPlusDM / smTR;
      const minusDI = 100 * smMinusDM / smTR;
      const dx = 100 * Math.abs(plusDI - minusDI) / (plusDI + minusDI);
      const adxVal = s.adx.step(dx) ?? NaN;
      if (gt(rsi, cfg.rsiOB))
        s.bgColors.push({ time: t, color: obBg });
      if (gt(cfg.rsiOS, rsi))
        s.bgColors.push({ time: t, color: osBg });
      const p = s.plots;
      p[0][bi] = { time: t, value: rci(close, bi, cfg.rciShortLen), color: RED };
      p[1][bi] = { time: t, value: rci(close, bi, cfg.rciMidLen), color: blue0 };
      p[2][bi] = { time: t, value: rci(close, bi, cfg.rciLongLen), color: GREEN };
      p[3][bi] = { time: t, value: Number.isFinite(sig) ? sig : NaN, color: col };
      p[4][bi] = {
        time: t,
        value: fin(adxVal),
        color: gt(cfg.adxWeak, adxVal) ? color.blue : gt(cfg.adxMid, adxVal) ? color.yellow : color.red
      };
    },
    result(s, bars) {
      const n = bars.length;
      const ohl = cfg.rciOverHeat;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
        hlines: [
          { value: ohl, options: { title: "", color: RED, linestyle: "dashed" } },
          { value: 100, options: { title: "", color: RED, linestyle: "dashed" } },
          { value: -ohl, options: { title: "", color: GREEN, linestyle: "dashed" } },
          { value: -100, options: { title: "", color: GREEN, linestyle: "dashed" } },
          { value: ohl, options: { title: "RCI +80\u30E9\u30A4\u30F3", color: color.red, linestyle: "dotted" } },
          { value: -ohl, options: { title: "RCI -80\u30E9\u30A4\u30F3", color: color.green, linestyle: "dotted" } },
          { value: 0, options: { title: "\u30BC\u30ED\u30E9\u30A4\u30F3", color: color.gray, linestyle: "dashed" } },
          { value: cfg.adxMid, options: { title: "\u4E2D\u9593\u95BE\u5024", color: color.gray, linestyle: "dotted" } }
        ],
        fills: [
          // fill(topZoneLine1, topZoneLine2, color.new(color.red, 80)); fill(bottomZoneLine1, bottomZoneLine2, ...)
          { plot1: "hline_top1", plot2: "hline_top2", colors: new Array(n).fill(TOP_FILL) },
          { plot1: "hline_bottom1", plot2: "hline_bottom2", colors: new Array(n).fill(BOTTOM_FILL) }
        ],
        bgColors: s.bgColors.slice()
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
var ThreeLinesRciPsySignal = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  ThreeLinesRciPsySignal,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
