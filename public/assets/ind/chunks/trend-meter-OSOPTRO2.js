import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-meter.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  posNegPressure: true,
  tmSetups: true,
  tmSetupsAndWt: true,
  trendBar1: "MACD Crossover - Fast - 8, 21, 5",
  trendBar2: "RSI 13: > or < 50",
  trendBar3: "RSI 5: > or < 50",
  showTrendBar1: true,
  showTrendBar2: true,
  trendBar4: "MA Crossover",
  trendBar5: "MA Crossover",
  ma1Length: 5,
  ma1Type: "EMA",
  ma2Length: 11,
  ma2Type: "EMA",
  ma3Length: 13,
  ma3Type: "EMA",
  ma4Length: 36,
  ma4Type: "SMA"
};
var METER_OPTIONS = [
  "MACD Crossover - 12, 26, 9",
  "MACD Crossover - Fast - 8, 21, 5",
  "Mom Dad Cross (Top Dog Trading)",
  "RSI Signal Line Cross - RSI 13, Sig 21",
  "RSI 13: > or < 50",
  "RSI 5: > or < 50",
  "Trend Candles",
  "N/A"
];
var inputConfig = [
  {
    id: "posNegPressure",
    type: "bool",
    title: "Pos / Neg Pressure",
    defval: true,
    group: "Signals",
    tooltip: "Positive Pressure   = RSI14 and Wave Trend Over Sold with WT Delta Pointing Up                                                               Negative Pressure = RSI14 and Wave Trend Over Bought with WT Delta Pointing Down"
  },
  { id: "tmSetups", type: "bool", title: "Trend Meter Signal", defval: true, group: "Signals", tooltip: "All 3 Trend Meters Now Align" },
  { id: "tmSetupsAndWt", type: "bool", title: "Wave Trend Cross Aligns with Trend Meter Signal", defval: true, group: "Signals" },
  { id: "trendBar1", type: "string", title: "Trend Meter 1", defval: "MACD Crossover - Fast - 8, 21, 5", options: METER_OPTIONS, group: "Trend Meters" },
  { id: "trendBar2", type: "string", title: "Trend Meter 2", defval: "RSI 13: > or < 50", options: METER_OPTIONS, group: "Trend Meters" },
  { id: "trendBar3", type: "string", title: "Trend Meter 3", defval: "RSI 5: > or < 50", options: METER_OPTIONS, group: "Trend Meters" },
  { id: "showTrendBar1", type: "bool", title: "Trend Bar 1", defval: true, group: "Trend Bar 1", inline: "Trend Bar 1" },
  { id: "showTrendBar2", type: "bool", title: "Trend Bar 2", defval: true, group: "Trend Bar 2", inline: "Trend Bar 2" },
  {
    id: "trendBar4",
    type: "string",
    title: "",
    defval: "MA Crossover",
    options: ["MA Crossover", "MA Direction - Fast MA - TB1", "MA Direction - Slow MA - TB1"],
    group: "Trend Bar 1",
    inline: "Trend Bar 1"
  },
  {
    id: "trendBar5",
    type: "string",
    title: "",
    defval: "MA Crossover",
    options: ["MA Crossover", "MA Direction - Fast MA - TB2", "MA Direction - Slow MA - TB2"],
    group: "Trend Bar 2",
    inline: "Trend Bar 2"
  },
  { id: "ma1Length", type: "int", title: "Fast MA", defval: 5, min: 1, group: "Trend Bar 1", inline: "TB1 Fast" },
  { id: "ma1Type", type: "string", title: "", defval: "EMA", options: ["EMA", "SMA"], group: "Trend Bar 1", inline: "TB1 Fast" },
  { id: "ma2Length", type: "int", title: "Slow MA", defval: 11, min: 1, group: "Trend Bar 1", inline: "TB1 Slow" },
  { id: "ma2Type", type: "string", title: "", defval: "EMA", options: ["EMA", "SMA"], group: "Trend Bar 1", inline: "TB1 Slow" },
  { id: "ma3Length", type: "int", title: "Fast MA", defval: 13, min: 1, group: "Trend Bar 2", inline: "TB2 Fast" },
  { id: "ma3Type", type: "string", title: "", defval: "EMA", options: ["EMA", "SMA"], group: "Trend Bar 2", inline: "TB2 Fast" },
  { id: "ma4Length", type: "int", title: "Slow MA", defval: 36, min: 1, group: "Trend Bar 2", inline: "TB2 Slow" },
  { id: "ma4Type", type: "string", title: "", defval: "SMA", options: ["EMA", "SMA"], group: "Trend Bar 2", inline: "TB2 Slow" }
];
var TEAL = "#288a75";
var GREEN = "#4CAF50";
var RED = "#FF5252";
var plotConfig = [
  { id: "plot0", title: "Wave Trend - Positive Pressure", color: String(color.new(TEAL, 25)), lineWidth: 1, style: "circles" },
  { id: "plot1", title: "Wave Trend - Negative Pressure", color: String(color.new("#DC143C", 32)), lineWidth: 1, style: "circles" },
  { id: "plot2", title: "All 3 Trend Meters Now Align", color: String(color.new(TEAL, 20)), lineWidth: 3, style: "circles" },
  { id: "plot3", title: "Wave Trend X & All 3 Trend Meters Now Align", color: String(color.new(TEAL, 20)), lineWidth: 4, style: "cross" },
  { id: "plot4", title: "Trend Meter 1", color: String(color.new(TEAL, 18)), lineWidth: 2, style: "circles" },
  { id: "plot5", title: "Trend Meter 2", color: String(color.new(TEAL, 18)), lineWidth: 2, style: "circles" },
  { id: "plot6", title: "Trend Meter 3", color: String(color.new(TEAL, 18)), lineWidth: 2, style: "circles" },
  { id: "plot7", title: "Trend Bar 1 - Thin Line", color: String(color.new(GREEN, 15)), lineWidth: 4 },
  { id: "plot8", title: "Trend Bar 1 - Thick Line", color: String(color.new(GREEN, 15)), lineWidth: 9 },
  { id: "plot9", title: "Trend Bar 2 - Thin Line", color: String(color.new(GREEN, 15)), lineWidth: 6 },
  { id: "plot10", title: "Trend Bar 2 - Thick Line", color: String(color.new(GREEN, 15)), lineWidth: 9 }
];
var hlineConfig = [
  { id: "hline_tma", price: 113.7, color: String(color.new("#FFFFFF", 100)), linestyle: "dashed" },
  { id: "hline_tmb", price: 131.3, color: String(color.new("#FFFFFF", 100)), linestyle: "dashed" }
];
var fillConfig = [
  {
    id: "fill_tm",
    plot1: "hline_tma",
    plot2: "hline_tmb",
    color: String(color.new(GREEN, 91)),
    title: "Trend Meter Background Highlight - 3 Trend Meter Conditions Met"
  }
];
var metadata = {
  title: "Trend Meter",
  shortTitle: "Trend Meter",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var on = (x) => !isNaN(x) && x !== 0;
function maStep(type, len) {
  if (type === "SMA") {
    const m = taStep.sma();
    return { step: (v) => m.step(v, len), commit: () => m.commit() };
  }
  return taStep.ema(len);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const tbGreen = String(color.new(GREEN, 15));
  const tbRed = String(color.new(RED, 20));
  const posPressure = String(color.new(TEAL, 25));
  const negPressure = String(color.new("#DC143C", 32));
  const fillGreen = String(color.new(GREEN, 91));
  const fillRed = String(color.new(RED, 91));
  const hlineColor = String(color.new("#FFFFFF", 100));
  const PLOT_COUNT = 11;
  return {
    init() {
      const s = {
        esa: taStep.ema(9),
        de: taStep.ema(9),
        wt1: taStep.ema(12),
        wt2: taStep.sma(),
        wtCross: taStep.cross(),
        ma1: maStep(cfg.ma1Type, cfg.ma1Length),
        ma2: maStep(cfg.ma2Type, cfg.ma2Length),
        ma3: maStep(cfg.ma3Type, cfg.ma3Length),
        ma4: maStep(cfg.ma4Type, cfg.ma4Length),
        macdFast: taStep.ema(12),
        macdSlow: taStep.ema(26),
        macdSig: taStep.ema(9),
        fastFast: taStep.ema(8),
        fastSlow: taStep.ema(21),
        fastSig: taStep.ema(5),
        ema5: taStep.ema(5),
        ema20: taStep.ema(20),
        dad: taStep.ema(30),
        rsi5: taStep.rsi(5),
        rsi13: taStep.rsi(13),
        rsi14: taStep.rsi(14),
        xMean: taStep.sma(),
        yMean: taStep.sma(),
        xDev: taStep.stdev(),
        yDev: taStep.stdev(),
        corr: taStep.correlation(21),
        haopen: [],
        haclose: [],
        ccolor: [],
        ma1v: [],
        ma2v: [],
        ma3v: [],
        ma4v: [],
        rsi14v: [],
        yellowWave: [],
        pos3: [],
        neg3: [],
        plots: Array.from({ length: PLOT_COUNT }, () => []),
        fillColors: [],
        flags: alertConditions.map(() => []),
        times: alertConditions.map(() => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [
        s.esa,
        s.de,
        s.wt1,
        s.wt2,
        s.wtCross,
        s.ma1,
        s.ma2,
        s.ma3,
        s.ma4,
        s.macdFast,
        s.macdSlow,
        s.macdSig,
        s.fastFast,
        s.fastSlow,
        s.fastSig,
        s.ema5,
        s.ema20,
        s.dad,
        s.rsi5,
        s.rsi13,
        s.rsi14,
        s.xMean,
        s.yMean,
        s.xDev,
        s.yDev,
        s.corr
      ];
      s.lists = s.times;
      s.series = [
        s.haopen,
        s.haclose,
        s.ccolor,
        s.ma1v,
        s.ma2v,
        s.ma3v,
        s.ma4v,
        s.rsi14v,
        s.yellowWave,
        s.pos3,
        s.neg3,
        ...s.plots,
        s.fillColors,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const close = b.close;
      const prev = (a, k = 1) => i - k >= 0 ? a[i - k] : NaN;
      const ap = (b.high + b.low + b.close) / 3;
      const esa = s.esa.step(ap);
      const de = s.de.step(Math.abs(ap - esa));
      const ci = (ap - esa) / (0.015 * de);
      const wt1 = s.wt1.step(ci);
      const wt2 = s.wt2.step(wt1, 3);
      const yellowWave = wt1 - wt2;
      s.yellowWave[i] = yellowWave;
      const wtCross = s.wtCross.step(wt1, wt2);
      const ma1 = s.ma1.step(close);
      const ma2 = s.ma2.step(close);
      const ma3 = s.ma3.step(close);
      const ma4 = s.ma4.step(close);
      s.ma1v[i] = ma1;
      s.ma2v[i] = ma2;
      s.ma3v[i] = ma3;
      s.ma4v[i] = ma4;
      const line = s.macdFast.step(close) - s.macdSlow.step(close);
      const macdHistogram = line - s.macdSig.step(line);
      const fastLine = s.fastFast.step(close) - s.fastSlow.step(close);
      const fastMacdHistogram = fastLine - s.fastSig.step(fastLine);
      const topDogMom = s.ema5.step(close) - s.ema20.step(close);
      const topDogDad = s.dad.step(topDogMom);
      const haclose = (b.open + b.high + b.low + b.close) / 4;
      s.haclose[i] = haclose;
      const p = prev(s.haopen);
      const haopen = isNaN(p) ? (b.open + b.close) / 2 : (p + s.haclose[i - 1]) / 2;
      s.haopen[i] = haopen;
      const ccolor = gt(haclose - haopen, 0) ? 1 : 0;
      s.ccolor[i] = ccolor;
      const inside = (k) => {
        const o = prev(s.haopen, k);
        const c = prev(s.haclose, k);
        const hi = Math.max(o, c);
        const lo = Math.min(o, c);
        return le(haopen, hi) && ge(haopen, lo) && le(haclose, hi) && ge(haclose, lo);
      };
      let tc = ccolor;
      for (const k of [6, 5, 4, 3, 2, 1]) {
        if (inside(k)) {
          tc = prev(s.ccolor, k);
          break;
        }
      }
      const trendCandle = on(tc) ? 1 : 0;
      const rsi5 = s.rsi5.step(close);
      const rsi13 = s.rsi13.step(close);
      const x = i;
      const x_ = s.xMean.step(x, 21);
      const y_ = s.yMean.step(rsi13, 21);
      const mx = s.xDev.step(x, 21);
      const my = s.yDev.step(rsi13, 21);
      const corr = s.corr.step(x, rsi13);
      const slope = corr * (my / mx);
      const inter = y_ - slope * x_;
      const linReg1 = x * slope + inter;
      const rsi14 = s.rsi14.step(close);
      s.rsi14v[i] = rsi14;
      const meterResult = (src) => {
        switch (src) {
          case "MACD Crossover - 12, 26, 9":
            return gt(macdHistogram, 0) ? 1 : 0;
          case "MACD Crossover - Fast - 8, 21, 5":
            return gt(fastMacdHistogram, 0) ? 1 : 0;
          case "Mom Dad Cross (Top Dog Trading)":
            return gt(topDogMom, topDogDad) ? 1 : 0;
          case "RSI Signal Line Cross - RSI 13, Sig 21":
            return gt(rsi13, linReg1) ? 1 : 0;
          case "RSI 5: > or < 50":
            return gt(rsi5, 50) ? 1 : 0;
          case "RSI 13: > or < 50":
            return gt(rsi13, 50) ? 1 : 0;
          case "Trend Candles":
            return trendCandle;
          default:
            return NaN;
        }
      };
      const meterColor = (src) => {
        if (src === "N/A")
          return null;
        return on(meterResult(src)) ? TEAL : RED;
      };
      const r1 = on(meterResult(cfg.trendBar1));
      const r2 = on(meterResult(cfg.trendBar2));
      const r3 = on(meterResult(cfg.trendBar3));
      const pos3 = r1 && r2 && r3;
      const neg3 = !r1 && !r2 && !r3;
      s.pos3[i] = pos3;
      s.neg3[i] = neg3;
      const tb4On = (() => {
        switch (cfg.trendBar4) {
          case "MA Direction - Fast MA - TB1":
            return gt(ma1, prev(s.ma1v));
          case "MA Direction - Slow MA - TB1":
            return gt(ma2, prev(s.ma2v));
          default:
            return gt(ma1, ma2);
        }
      })();
      const tb5On = (() => {
        switch (cfg.trendBar5) {
          case "MA Direction - Fast MA - TB2":
            return gt(ma3, prev(s.ma3v));
          case "MA Direction - Slow MA - TB2":
            return gt(ma4, prev(s.ma4v));
          default:
            return gt(ma3, ma4);
        }
      })();
      const chPos = pos3 && !(i > 0 && s.pos3[i - 1]);
      const chNeg = neg3 && !(i > 0 && s.neg3[i - 1]);
      const signalColor = chPos ? String(color.new(TEAL, 20)) : chNeg ? String(color.new(RED, 20)) : "transparent";
      const osUp = (lt(rsi14, 30) || lt(prev(s.rsi14v), 30)) && lt(wt1, -60) && gt(yellowWave, prev(s.yellowWave));
      const obDown = (gt(rsi14, 70) || gt(prev(s.rsi14v), 70)) && gt(wt1, 60) && !gt(yellowWave, prev(s.yellowWave));
      const wtPos = wtCross && le(wt2 - wt1, 0);
      const wtNeg = wtCross && ge(wt2 - wt1, 0);
      const meter = (src, value) => {
        const c = meterColor(src);
        return { time: t, value, color: c === null ? "transparent" : String(color.new(c, 18)) };
      };
      const pl = s.plots;
      pl[0][i] = { time: t, value: cfg.posNegPressure && osUp ? 138.5 : NaN, color: posPressure };
      pl[1][i] = { time: t, value: cfg.posNegPressure && obDown ? 138.5 : NaN, color: negPressure };
      pl[2][i] = { time: t, value: cfg.tmSetups ? 134.5 : NaN, color: signalColor };
      {
        const up = wtPos && pos3;
        const down = wtNeg && neg3;
        pl[3][i] = { time: t, value: cfg.tmSetupsAndWt && (up || down) ? 134.5 : NaN, color: signalColor };
      }
      pl[4][i] = meter(cfg.trendBar1, 128.5);
      pl[5][i] = meter(cfg.trendBar2, 122.5);
      pl[6][i] = meter(cfg.trendBar3, 116.5);
      pl[7][i] = { time: t, value: cfg.showTrendBar1 && cfg.showTrendBar2 ? 110 : NaN, color: tb4On ? tbGreen : tbRed };
      pl[8][i] = { time: t, value: cfg.showTrendBar1 && !cfg.showTrendBar2 ? 110 : NaN, color: tb4On ? tbGreen : tbRed };
      pl[9][i] = { time: t, value: cfg.showTrendBar2 && cfg.showTrendBar1 ? 104.5 : NaN, color: tb5On ? tbGreen : tbRed };
      pl[10][i] = { time: t, value: cfg.showTrendBar2 && !cfg.showTrendBar1 ? 110 : NaN, color: tb5On ? tbGreen : tbRed };
      s.fillColors[i] = pos3 ? fillGreen : neg3 ? fillRed : "transparent";
      const at = (a, k) => i - k >= 0 && a[i - k];
      const crossUp = (a, bv, pa, pb) => gt(a, bv) && le(pa, pb);
      const crossDown = (a, bv, pa, pb) => lt(a, bv) && ge(pa, pb);
      const P3 = pos3, Q3 = neg3;
      const bgPos = chPos, bgNeg = chNeg;
      const wtP = wtPos && P3, wtN = wtNeg && Q3;
      const notBoth = !P3 || !Q3;
      const noLonger = notBoth && at(s.pos3, 1) || notBoth && at(s.neg3, 1);
      const rapidPos = P3 && (at(s.neg3, 1) || at(s.neg3, 2));
      const rapidNeg = Q3 && (at(s.pos3, 1) || at(s.pos3, 2));
      const pm1 = prev(s.ma1v), pm2 = prev(s.ma2v), pm3 = prev(s.ma3v), pm4 = prev(s.ma4v);
      const tb1Up = crossUp(ma1, ma2, pm1, pm2), tb1Down = crossDown(ma1, ma2, pm1, pm2);
      const tb2Up = crossUp(ma3, ma4, pm3, pm4), tb2Down = crossDown(ma3, ma4, pm3, pm4);
      const tb1Green = gt(ma1, ma2), tb1Red = lt(ma1, ma2);
      const tb2Green = gt(ma3, ma4), tb2Red = lt(ma3, ma4);
      const tb12Green = tb1Green && tb2Green && (tb1Up || tb2Up);
      const tb12Red = tb1Red && tb2Red && (tb1Down || tb2Down);
      const v = [
        obDown || osUp,
        bgPos,
        bgNeg,
        bgPos || bgNeg,
        wtP,
        wtN,
        wtP || wtN,
        noLonger,
        rapidPos,
        rapidNeg,
        rapidPos || rapidNeg,
        tb1Up,
        tb1Down,
        tb1Up || tb1Down,
        tb2Up,
        tb2Down,
        tb2Up || tb2Down,
        tb12Green,
        tb12Red,
        tb12Green || tb12Red,
        tb12Green && P3,
        tb12Red && Q3,
        tb12Green && P3 || tb12Red && Q3,
        tb1Green && P3,
        tb1Red && Q3,
        tb1Green && P3 || tb1Red && Q3,
        tb2Green && P3,
        tb2Red && Q3,
        tb2Green && P3 || tb2Red && Q3,
        bgPos && tb1Green,
        bgNeg && tb1Red,
        bgPos && tb1Green || bgNeg && tb1Red,
        bgPos && tb2Green,
        bgNeg && tb2Red,
        bgPos && tb2Green || bgNeg && tb2Red,
        bgPos && tb1Green && tb2Green,
        bgNeg && tb1Red && tb2Red,
        bgPos && tb1Green && tb2Green || bgNeg && tb1Red && tb2Red
      ];
      for (let k = 0; k < v.length; k++) {
        s.flags[k][i] = v[k];
        if (v[k])
          s.times[k].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      for (let k = 0; k < PLOT_COUNT; k++)
        plots[`plot${k}`] = s.plots[k].slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: [
          { value: 113.7, options: { color: hlineColor, linestyle: "dashed" } },
          { value: 131.3, options: { color: hlineColor, linestyle: "dashed" } }
        ],
        fills: [
          {
            plot1: "hline_tma",
            plot2: "hline_tmb",
            colors: s.fillColors.slice(),
            options: { title: "Trend Meter Background Highlight - 3 Trend Meter Conditions Met" }
          }
        ],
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
var alertConditions = [
  { id: "alert0", title: " -   Pos / Neg Pressure", message: "Pos / Neg Pressure - Trend Meter" },
  { id: "alert1", title: " --  3 TMs Turn Green", message: "All 3 Trend Meters Turn  Green - Trend Meter" },
  { id: "alert2", title: " --  3 TMs Turn Red", message: "All 3 Trend Meters Turn  Red - Trend Meter" },
  { id: "alert3", title: " -- 3 TMs Change to Same Color", message: "All 3 Trend Meters Change to Same Color - Trend Meter" },
  { id: "alert4", title: "--- 3 TMs Turn Green & WaveTrend X", message: "Green - Wave Trend Signal - Aligns with 3 Trend Meters - Trend Meter" },
  { id: "alert5", title: "--- 3 TMs Turn Red & WaveTrend X", message: "Red - Wave Trend Signal - Aligns with 3 Trend Meters - Trend Meter" },
  { id: "alert6", title: "--- 3 TMs Change to Same Color & WT X", message: "Red / Green - Wave Trend Signal - Aligns with 3 Trend Meters - Trend Meter" },
  { id: "alert7", title: "---- 3 Trend Meters No Longer Align", message: "3 Trend Meters No Longer Align - Trend Meter" },
  { id: "alert8", title: "All 3 TMs Rapid Change Red to Green", message: "All 3 Trend Meters Rapid Change Red to Green - Trend Meter" },
  { id: "alert9", title: "All 3 TMs Rapid Change Green to Red", message: "All 3 Trend Meters Rapid Change Green to Red - Trend Meter" },
  { id: "alert10", title: "All 3 TMs Rapid Change to Same Color", message: "All 3 Trend Meters Rapid Change to Same Color - Trend Meter" },
  { id: "alert11", title: "TB 1 Turns Green", message: "Trend Bar 1 - Turns Green - Trend Meter" },
  { id: "alert12", title: "TB 1 Turns Red", message: "Trend Bar 1 - Turns Red - Trend Meter" },
  { id: "alert13", title: "TB 1 Color Change", message: "Trend Bar 1 - Color Change - Trend Meter" },
  { id: "alert14", title: "TB 2 Turns Green", message: "Trend Bar 2 - Turns Green - Trend Meter" },
  { id: "alert15", title: "TB 2 Turns Red", message: "Trend Bar 2 - Turns Red - Trend Meter" },
  { id: "alert16", title: "TB 2 Color Change", message: "Trend Bar 2 - Color Change - Trend Meter" },
  { id: "alert17", title: "TBs 1+2 Turn Green", message: "Trend Bars 1+2 - Turn Green - Trend Meter" },
  { id: "alert18", title: "TBs 1+2 Turn Red", message: "Trend Bars 1+2 - Turn Red - Trend Meter" },
  { id: "alert19", title: "TBs 1+2 Change to Same Color", message: "Trend Bars 1+2 - Change to Same Color - MAs Crossing - Trend Meter" },
  { id: "alert20", title: "TBs 1+2 Turn Green with 3 TMs", message: "Trend Bars 1+2 - Turn Green with 3 TMs - Trend Meter" },
  { id: "alert21", title: "TBs 1+2 Turn Red with 3 TMs", message: "Trend Bars 1+2 - Turn Red with 3 TMs- Trend Meter" },
  { id: "alert22", title: "TBs 1+2 Change to Same Color with 3 TMs", message: "Trend Bars 1+2 - Change to Same Color with 3 TMs - Trend Meter" },
  { id: "alert23", title: "TB 1 Turns Green with 3 TMs", message: "Trend Bar 1 - Turn Green with 3 TMs - Trend Meter" },
  { id: "alert24", title: "TB 1 Turns Red with 3 TMs", message: "Trend Bar 1 - Turn Red with 3 TMs- Trend Meter" },
  { id: "alert25", title: "TB 1 Change to Same Color with 3 TMs", message: "Trend Bar 1 - Change to Same Color with 3 TMs - Trend Meter" },
  { id: "alert26", title: "TB 2 Turns Green with 3 TMs", message: "Trend Bar 2 - Turn Green with 3 TMs - Trend Meter" },
  { id: "alert27", title: "TB 2 Turns Red with 3 TMs", message: "Trend Bar 2 - Turn Red with 3 TMs- Trend Meter" },
  { id: "alert28", title: "TB 2 Change to Same Color with 3 TMs", message: "Trend Bar 2 - Change to Same Color with 3 TMs - Trend Meter" },
  { id: "alert29", title: "3 TMs Turn Green with TB 1", message: "All 3 Trend Meters Turn  Green with TB 1 - Trend Meter" },
  { id: "alert30", title: "3 TMs Turn Red with TB 1", message: "All 3 Trend Meters Turn  Red with TB 1 - Trend Meter" },
  { id: "alert31", title: "3 TMs Change Color with TB 1", message: "All 3 Trend Meters Change Color with TB 1 - Trend Meter" },
  { id: "alert32", title: "3 TMs Turn Green with TB 2", message: "All 3 Trend Meters Turn  Green with TB 2 - Trend Meter" },
  { id: "alert33", title: "3 TMs Turn Red with TB 2", message: "All 3 Trend Meters Turn  Red with TB 2 - Trend Meter" },
  { id: "alert34", title: "3 TMs Change Color with TB 2", message: "All 3 Trend Meters Change Color with TB 2 - Trend Meter" },
  { id: "alert35", title: "3 TMs Turn Green with TBs 1+2", message: "All 3 Trend Meters Turn  Green with Trend Bar 1+2 - Trend Meter" },
  { id: "alert36", title: "3 TMs Turn Red with TBs 1+2", message: "All 3 Trend Meters Turn  Red with Trend Bar 1+2 - Trend Meter" },
  { id: "alert37", title: "3 TMs Change Color with TBs 1+2", message: "All 3 Trend Meters Change Color with Trend Bar 1+2 - Trend Meter" }
];
var TrendMeter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig,
  alertConditions
};
export {
  TrendMeter,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
