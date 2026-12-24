import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cumulative-delta-volume.ts
import { taStep, compare } from "oakscriptjs";
var LIME = "#00E676";
var RED = "#FF5252";
var BLUE = "#2196F3";
var defaultInputs = {
  linestyle: "Candle",
  hacandle: true,
  showma1: false,
  ma1len: 50,
  ma1col: LIME,
  showma2: false,
  ma2len: 200,
  ma2col: RED,
  showema1: false,
  ema1len: 50,
  ema1col: LIME,
  showema2: false,
  ema2len: 200,
  ema2col: RED,
  colorup: LIME,
  colordown: RED,
  bcolup: "#74e05e",
  bcoldown: "#ffad7d",
  wcolup: "#b5b5b8",
  wcoldown: "#b5b5b8"
};
var inputConfig = [
  { id: "linestyle", type: "string", title: "Style", defval: "Candle", options: ["Candle", "Line"] },
  { id: "hacandle", type: "bool", title: "Heikin Ashi Candles?", defval: true },
  { id: "showma1", type: "bool", title: "SMA 1", defval: false, inline: "ma1" },
  { id: "ma1len", type: "int", title: "", defval: 50, min: 1, inline: "ma1" },
  { id: "ma1col", type: "color", title: "", defval: LIME, inline: "ma1" },
  { id: "showma2", type: "bool", title: "SMA 2", defval: false, inline: "ma2" },
  { id: "ma2len", type: "int", title: "", defval: 200, min: 1, inline: "ma2" },
  { id: "ma2col", type: "color", title: "", defval: RED, inline: "ma2" },
  { id: "showema1", type: "bool", title: "EMA 1", defval: false, inline: "ema1" },
  { id: "ema1len", type: "int", title: "", defval: 50, min: 1, inline: "ema1" },
  { id: "ema1col", type: "color", title: "", defval: LIME, inline: "ema1" },
  { id: "showema2", type: "bool", title: "EMA 2", defval: false, inline: "ema2" },
  { id: "ema2len", type: "int", title: "", defval: 200, min: 1, inline: "ema2" },
  { id: "ema2col", type: "color", title: "", defval: RED, inline: "ema2" },
  { id: "colorup", type: "color", title: "Body", defval: LIME, inline: "bcol" },
  { id: "colordown", type: "color", title: "", defval: RED, inline: "bcol" },
  { id: "bcolup", type: "color", title: "Border", defval: "#74e05e", inline: "bocol" },
  { id: "bcoldown", type: "color", title: "", defval: "#ffad7d", inline: "bocol" },
  { id: "wcolup", type: "color", title: "Wicks", defval: "#b5b5b8", inline: "wcol" },
  { id: "wcoldown", type: "color", title: "", defval: "#b5b5b8", inline: "wcol" }
];
var plotConfig = [
  { id: "plot0", title: "CDV Line", color: BLUE, lineWidth: 2 },
  { id: "plot1", title: "SMA 1", color: LIME, lineWidth: 1 },
  { id: "plot2", title: "SMA 2", color: RED, lineWidth: 1 },
  { id: "plot3", title: "EMA 1", color: LIME, lineWidth: 1 },
  { id: "plot4", title: "EMA 2", color: RED, lineWidth: 1 }
];
var metadata = {
  title: "Cumulative Delta Volume",
  shortTitle: "CDV",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const candleMode = cfg.linestyle === "Candle";
  const colors = [cfg.ma1col, cfg.ma2col, cfg.ema1col, cfg.ema2col];
  return {
    init() {
      const cum = taStep.cum();
      const mas = [
        cfg.showma1 && candleMode ? new WindowSma(cfg.ma1len) : null,
        cfg.showma2 && candleMode ? new WindowSma(cfg.ma2len) : null,
        cfg.showema1 && candleMode ? taStep.ema(cfg.ema1len) : null,
        cfg.showema2 && candleMode ? taStep.ema(cfg.ema2len) : null
      ];
      const s = {
        cum,
        mas,
        cumdelta: [],
        plots: Array.from({ length: 5 }, () => []),
        candles: [],
        steps: [cum, ...mas.filter((m) => m !== null)],
        vars: { haOpenPrev: NaN, haClosePrev: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.candles];
      s.series = [s.cumdelta, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const tw = b.high - Math.max(b.open, b.close);
      const bw = Math.min(b.open, b.close) - b.low;
      const body = Math.abs(b.close - b.open);
      const rate = (cond) => {
        const ret = 0.5 * (tw + bw + (cond ? 2 * body : 0)) / (tw + bw + body);
        return compare.eq(Number.isFinite(ret) ? ret : 0, 0) ? 0.5 : ret;
      };
      const vol = b.volume ?? NaN;
      const delta = compare.ge(b.close, b.open) ? vol * rate(compare.le(b.open, b.close)) : -(vol * rate(compare.gt(b.open, b.close)));
      const cumdelta = s.cum.step(delta) ?? NaN;
      s.cumdelta[i] = cumdelta;
      let o = NaN;
      let h = NaN;
      let l = NaN;
      let c = NaN;
      if (candleMode) {
        const prev = i > 0 ? s.cumdelta[i - 1] : NaN;
        o = prev;
        h = isNaN(prev) || isNaN(cumdelta) ? NaN : Math.max(cumdelta, prev);
        l = isNaN(prev) || isNaN(cumdelta) ? NaN : Math.min(cumdelta, prev);
        c = cumdelta;
      }
      const haClose = (o + h + l + c) / 4;
      const haOpen = isNaN(v.haOpenPrev) ? (o + c) / 2 : (v.haOpenPrev + v.haClosePrev) / 2;
      const haHigh = Math.max(h, Math.max(haOpen, haClose));
      const haLow = Math.min(l, Math.min(haOpen, haClose));
      v.haOpenPrev = haOpen;
      v.haClosePrev = haClose;
      const cO = cfg.hacandle ? haOpen : o;
      const cH = cfg.hacandle ? haHigh : h;
      const cL = cfg.hacandle ? haLow : l;
      const cC = cfg.hacandle ? haClose : c;
      if (!isNaN(cO) && !isNaN(cH) && !isNaN(cL) && !isNaN(cC)) {
        const up = compare.le(cO, cC);
        s.candles.push({
          time: b.time,
          open: cO,
          high: cH,
          low: cL,
          close: cC,
          color: up ? cfg.colorup : cfg.colordown,
          // bordercolor and wickcolor both use the border colours
          borderColor: up ? cfg.bcolup : cfg.bcoldown,
          wickColor: up ? cfg.bcolup : cfg.bcoldown
        });
      }
      s.plots[0][i] = { time: b.time, value: candleMode ? NaN : cumdelta };
      for (let k = 0; k < 4; k++) {
        const m = s.mas[k];
        s.plots[k + 1][i] = { time: b.time, value: m ? m.step(cC) ?? NaN : NaN, color: colors[k] };
      }
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
        plotCandles: { cdvCandles: s.candles.slice() }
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
var CumulativeDeltaVolume = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  CumulativeDeltaVolume,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
