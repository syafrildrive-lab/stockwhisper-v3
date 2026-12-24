import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/redk-everex.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 10,
  maType: "WMA",
  smooth: 3,
  sigLength: 5,
  sigType: "WMA",
  lookback: 20,
  lookbackCalc: "Simple",
  showBias: false,
  biasLength: 30,
  biasType: "WMA",
  showEverex: true,
  bandScale: "100",
  bandOption: "Joint",
  showMarkers: true,
  showLevels: true,
  ctrLevel: 25
};
var GRP_1 = "Rate of FLow (RoF)";
var GRP_2 = "Lookback Parameters";
var GRP_3 = "Bias / Sentiment";
var GRP_4 = "EVEREX Bands";
var MA_TYPES = ["WMA", "EMA", "SMA", "HMA", "RMA"];
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 10, min: 1, inline: "ROF", group: GRP_1 },
  { id: "maType", type: "string", title: "MA type", defval: "WMA", options: MA_TYPES, inline: "ROF", group: GRP_1 },
  { id: "smooth", type: "int", title: "Smooth", defval: 3, min: 1, inline: "ROF", group: GRP_1 },
  { id: "sigLength", type: "int", title: "Signal Length", defval: 5, min: 1, inline: "Signal", group: GRP_1 },
  { id: "sigType", type: "string", title: "Signal Type", defval: "WMA", options: MA_TYPES, inline: "Signal", group: GRP_1 },
  { id: "lookback", type: "int", title: "Length", defval: 20, min: 1, inline: "Lookback", group: GRP_2 },
  { id: "lookbackCalc", type: "string", title: "Averaging", defval: "Simple", options: ["Simple", "Same as RRoF"], inline: "Lookback", group: GRP_2 },
  { id: "showBias", type: "bool", title: "Bias Plot ? -- ", defval: false, inline: "Bias", group: GRP_3 },
  { id: "biasLength", type: "int", title: "Length", defval: 30, min: 1, inline: "Bias", group: GRP_3 },
  { id: "biasType", type: "string", title: "MA type", defval: "WMA", options: MA_TYPES, inline: "Bias", group: GRP_3 },
  { id: "showEverex", type: "bool", title: "Show EVEREX Bands ? -- ", defval: true, inline: "EVEREX", group: GRP_4 },
  { id: "bandScale", type: "string", title: "Band Scale", defval: "100", options: ["100", "200", "400"], inline: "EVEREX", group: GRP_4 },
  { id: "bandOption", type: "string", title: "Band Option", defval: "Joint", options: ["Joint", "Separate"], group: GRP_4 },
  { id: "showMarkers", type: "bool", title: "Show EVEREX Markers ?", defval: true },
  { id: "showLevels", type: "bool", title: "Show Control Levels", defval: true, inline: "control" },
  { id: "ctrLevel", type: "int", title: "     Level", defval: 25, inline: "control" }
];
var C_UP = color.aqua;
var C_DN = color.orange;
var plotConfig = [
  { id: "plot0", title: "Bulls", color: "#11ff20", lineWidth: 2, display: "none" },
  { id: "plot1", title: "Bears", color: "#d5180b", lineWidth: 2, display: "none" },
  // display = showBias ? display.pane : display.none
  { id: "plot2", title: "Bias / Sentiment", color: String(color.new("#00aa00", 70)), lineWidth: 4, style: "area", visible: "showBias" },
  { id: "plot3", title: "RROF Raw", color: String(color.new("#2470f0", 9)), lineWidth: 1, display: "none" },
  { id: "plot4", title: "Signal Line", color: String(color.new("#b8b8b8", 33)), lineWidth: 2 },
  { id: "plot5", title: "RROF Smooth", color: C_UP, lineWidth: 3 }
];
var plotCandleConfig = [
  { id: "candle0", title: "Volume Band" },
  { id: "candle1", title: "Price Band" }
];
var alertConditions = [
  { id: "alert0", title: ".   RROF Crossing 0 Up", message: "RROF Up - Buying Action Detected!" },
  { id: "alert1", title: "..  RROF Crossing 0 Down", message: "RROF Down - Selling Action Detected!" },
  { id: "alert2", title: "... RROF Crossing 0", message: "RROF Swing - Possible Reversal" }
];
var metadata = {
  title: "RedK Effort Versus Results Explorer v3.0",
  shortTitle: "RedK EVEREX v3.0",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function normalize(value, avg) {
  const x = value / avg;
  return gt(x, 1.5) ? 1 : gt(x, 1.2) ? 0.9 : gt(x, 1) ? 0.8 : gt(x, 0.8) ? 0.7 : gt(x, 0.6) ? 0.6 : gt(x, 0.4) ? 0.5 : gt(x, 0.2) ? 0.25 : 0.1;
}
function getAverage(len, opt) {
  switch (opt) {
    case "SMA": {
      const m = taStep.sma();
      return { step: (x) => m.step(x, len), commit: () => m.commit() };
    }
    case "EMA":
      return taStep.ema(len);
    case "HMA":
      return taStep.hma(len);
    case "RMA":
      return taStep.rma(len);
    default: {
      const m = taStep.wma();
      return { step: (x) => m.step(x, len), commit: () => m.commit() };
    }
  }
}
var wmaOf = (len) => getAverage(len, "WMA");
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lkbkType = cfg.lookbackCalc === "Simple" ? "SMA" : cfg.maType;
  const cSup = String(color.new("#00aa00", 70));
  const cSdn = String(color.new("#ff180b", 70));
  const cVolGrn = String(color.new("#26a69a", 75));
  const cVolRed = String(color.new("#ef5350", 75));
  const cbVolGrn = String(color.new("#26a69a", 20));
  const cbVolRed = String(color.new("#ef5350", 20));
  const cPriGrn = String(color.new("#3ed73e", 75));
  const cPriRed = String(color.new("#ff870a", 75));
  const cbPriGrn = String(color.new("#3ed73e", 20));
  const cbPriRed = String(color.new("#ff870a", 20));
  const green = color.green;
  const red = color.red;
  const bandscale = Number(cfg.bandScale);
  const rrofOf = (x, be) => 2 * (100 - 100 / (1 + x / be)) - 100;
  return {
    init() {
      const s = {
        vola: getAverage(cfg.lookback, lkbkType),
        hh2: taStep.highest(),
        ll2: taStep.lowest(),
        barSpreadAvg: getAverage(cfg.lookback, lkbkType),
        srcShiftAvg: getAverage(cfg.lookback, lkbkType),
        bullsAvg: getAverage(cfg.length, cfg.maType),
        bearsAvg: getAverage(cfg.length, cfg.maType),
        rrofS: wmaOf(cfg.smooth),
        signal: getAverage(cfg.sigLength, cfg.sigType),
        bullsB: getAverage(cfg.biasLength, cfg.biasType),
        bearsB: getAverage(cfg.biasLength, cfg.biasType),
        rrofBs: wmaOf(cfg.smooth),
        bullsPlot: wmaOf(cfg.smooth),
        bearsPlot: wmaOf(cfg.smooth),
        crosses: [taStep.crossover(), taStep.crossunder(), taStep.cross()],
        plots: Array.from({ length: 6 }, () => []),
        volumeBand: [],
        priceBand: [],
        char0: [],
        char1: [],
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: { prevClose: NaN },
        lists: [],
        series: []
      };
      s.steps = [
        s.vola,
        s.hh2,
        s.ll2,
        s.barSpreadAvg,
        s.srcShiftAvg,
        s.bullsAvg,
        s.bearsAvg,
        s.rrofS,
        s.signal,
        s.bullsB,
        s.bearsB,
        s.rrofBs,
        s.bullsPlot,
        s.bearsPlot,
        ...s.crosses
      ];
      s.lists = [s.volumeBand, s.priceBand, s.char0, s.char1, s.markers, ...s.times];
      s.series = [...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const vol = b.volume ?? NaN;
      const v = isNaN(vol) ? 1 : vol;
      const vola = s.vola.step(v);
      const volaN = isNaN(vol) ? 100 : normalize(v, vola) * 100;
      const close = b.close;
      const hh2 = s.hh2.step(b.high, 2);
      const ll2 = s.ll2.step(b.low, 2);
      const srcShift = i > 0 ? close - s.vars.prevClose : NaN;
      s.vars.prevClose = close;
      const barSpread = b.close - b.open;
      const barSpreadAbs = Math.abs(barSpread);
      const barSpreadAvg = s.barSpreadAvg.step(barSpreadAbs);
      const srcShiftAbs = Math.abs(srcShift);
      const srcShiftAvg = s.srcShiftAvg.step(srcShiftAbs);
      const barRange = b.high - b.low;
      const r2 = hh2 - ll2;
      const barclosing = 2 * (b.close - b.low) / barRange * 100 - 100;
      const s2r = barSpread / barRange * 100;
      const barSpreadRatioN = normalize(barSpreadAbs, barSpreadAvg) * 100 * Math.sign(barSpread);
      const barclosing2 = 2 * (b.close - ll2) / r2 * 100 - 100;
      const shift2BarToR2 = srcShift / r2 * 100;
      const srcShiftRatioN = normalize(srcShiftAbs, srcShiftAvg) * 100 * Math.sign(srcShift);
      const priceaN = (barclosing + s2r + barSpreadRatioN + barclosing2 + shift2BarToR2 + srcShiftRatioN) / 6;
      const barFlow = priceaN * volaN / 100;
      const bulls = Math.max(barFlow, 0);
      const bears = -1 * Math.min(barFlow, 0);
      const bullsAvg = s.bullsAvg.step(bulls);
      const bearsAvg = s.bearsAvg.step(bears);
      const rrof = rrofOf(bullsAvg, bearsAvg);
      const rrofS = s.rrofS.step(rrof);
      const signal = s.signal.step(rrofS);
      const rrofB = rrofOf(s.bullsB.step(bulls), s.bearsB.step(bears));
      const rrofBs = s.rrofBs.step(rrofB);
      const bullsPlot = s.bullsPlot.step(bullsAvg);
      const bearsPlot = s.bearsPlot.step(bearsAvg);
      const p = s.plots;
      p[0][i] = { time, value: bullsPlot };
      p[1][i] = { time, value: bearsPlot };
      p[2][i] = { time, value: rrofBs, color: ge(rrofBs, 0) ? cSup : cSdn };
      p[3][i] = { time, value: rrof };
      p[4][i] = { time, value: signal };
      p[5][i] = { time, value: rrofS, color: ge(rrofS, 0) ? C_UP : C_DN };
      const nPrice = Math.max(Math.min(priceaN, 100), -100);
      const nVol = Math.max(Math.min(volaN, 100), -100);
      const up = gt(barFlow, 0);
      const cVol = up ? cVolGrn : cVolRed;
      const cPri = up ? cPriGrn : cPriRed;
      const vcHi = nVol * bandscale / 100 / 2;
      const pcLo = cfg.bandOption === "Joint" ? vcHi : 0.5 * bandscale;
      const pcHi = pcLo + Math.abs(nPrice) * bandscale / 100 / 2;
      if (cfg.showEverex) {
        if (!isNaN(vcHi)) {
          s.volumeBand.push({ time, open: 0, high: vcHi, low: 0, close: vcHi, color: cVol, wickColor: cVol, borderColor: up ? cbVolGrn : cbVolRed });
        }
        if (!isNaN(pcLo) && !isNaN(pcHi)) {
          s.priceBand.push({ time, open: pcLo, high: pcHi, low: pcLo, close: pcHi, color: cPri, wickColor: cPri, borderColor: up ? cbPriGrn : cbPriRed });
        }
      }
      if (!isNaN(nVol))
        s.char0.push({ time, value: nVol });
      if (!isNaN(nPrice))
        s.char1.push({ time, value: nPrice });
      const nPriceAbs = Math.abs(nPrice);
      const evRatio = 100 * nPriceAbs / nVol;
      const isPositive = gt(nPrice, 0);
      const isMegaBar = ge(nPriceAbs, 80) && ge(nVol, 80);
      const isCompression = le(evRatio, 50);
      const isEoM = ge(evRatio, 120) && !isMegaBar;
      if (cfg.showMarkers) {
        const markers = s.markers;
        const shape = (on, id, sh, c) => {
          if (on)
            markers.push({ id, time, position: "atPriceMiddle", price: 0, shape: sh, color: c, size: "auto" });
        };
        shape(isEoM && isPositive, "shape2", "triangleUp", green);
        shape(isEoM && !isPositive, "shape3", "triangleDown", red);
        shape(isCompression && isPositive, "shape4", "circle", green);
        shape(isCompression && !isPositive, "shape5", "circle", red);
        shape(isMegaBar && isPositive, "shape6", "arrowUp", green);
        shape(isMegaBar && !isPositive, "shape7", "arrowDown", red);
      }
      for (let k = 0; k < 3; k++) {
        const f = s.crosses[k].step(rrofS, 0);
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const cBand = String(color.new("#FDD835", 40));
      const ctrColor = String(color.new("#ffee58", 30));
      const hlines = [
        { id: "hline0", value: 0, options: { title: "Zero Line", color: String(color.new("#1163f6", 25)), linestyle: "solid", linewidth: 1 } }
      ];
      if (cfg.showEverex) {
        ["1/4 Level", "2/4 Level", "3/4 Level", "4/4 Level"].forEach((title, k) => {
          hlines.push({ id: `hline${k + 1}`, value: 0.25 * (k + 1) * bandscale, options: { title, color: cBand, linestyle: "dotted", linewidth: 1 } });
        });
      }
      if (cfg.showLevels) {
        hlines.push({ id: "hline5", value: cfg.ctrLevel, options: { title: "Level", color: ctrColor, linestyle: "dashed", linewidth: 2 } });
        hlines.push({ id: "hline6", value: -cfg.ctrLevel, options: { title: "Level", color: ctrColor, linestyle: "dashed", linewidth: 2 } });
      }
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice()
        },
        hlines,
        markers: s.markers.slice(),
        plotCandles: { candle0: s.volumeBand.slice(), candle1: s.priceBand.slice() },
        outputValues: { char0: s.char0.slice(), char1: s.char1.slice() },
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var RedkEverex = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig, alertConditions };
export {
  RedkEverex,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  normalize,
  plotCandleConfig,
  plotConfig
};
