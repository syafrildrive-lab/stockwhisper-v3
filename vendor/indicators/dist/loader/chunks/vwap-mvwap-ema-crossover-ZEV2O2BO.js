import {
  chartTimeframe,
  hasCalendar,
  periodChanges
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vwap-mvwap-ema-crossover.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  vwapLength: 1,
  emaLength1: 7,
  emaLength2: 25,
  rsiLimit: 65,
  rsiMinimum: 51,
  mvwapLength: 21,
  conversionLen: 9,
  baseLineLen: 26,
  senkouBLen: 51,
  displacementA: 26,
  displacementB: 26
};
var inputConfig = [
  { id: "vwapLength", type: "int", title: "VWAP Length", defval: 1, min: 1 },
  { id: "emaLength1", type: "int", title: "EMA 1 Length", defval: 7, min: 1 },
  { id: "emaLength2", type: "int", title: "EMA 2 Length", defval: 25, min: 1 },
  { id: "rsiLimit", type: "int", title: "RSI Limit (RISKY)", defval: 65, min: 1 },
  { id: "rsiMinimum", type: "int", title: "RSI Minimum (WAIT FOR DIP)", defval: 51, min: 1 },
  { id: "mvwapLength", type: "int", title: "MVWAP Length", defval: 21, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "VWAP", color: "#FFFF00", lineWidth: 3 },
  { id: "plot1", title: "MVWAP", color: "#FF00FF", lineWidth: 1 },
  { id: "plot2", title: "EMA1", color: "#FFFF00", lineWidth: 1 },
  { id: "plot3", title: "EMA2", color: "#FF9800", lineWidth: 1 },
  { id: "plot4", title: "Senkou A", color: "#008000", lineWidth: 2 },
  { id: "plot5", title: "Senkou B", color: "#FF0000", lineWidth: 2 }
];
var metadata = {
  title: "VWAP/MVWAP/EMA Crossover",
  shortTitle: "VWAP-X",
  overlay: true
};
var DAY_MS = 864e5;
function study(inputs) {
  const {
    vwapLength,
    emaLength1,
    emaLength2,
    mvwapLength,
    rsiLimit,
    rsiMinimum,
    conversionLen,
    baseLineLen,
    senkouBLen,
    displacementA,
    displacementB
  } = { ...defaultInputs, ...inputs };
  let calChart = {};
  let ms = false;
  const newDay = (bars, i) => {
    if (i === 0)
      return true;
    if (hasCalendar(calChart))
      return periodChanges([bars[i - 1], bars[i]], "1D", calChart)[1];
    const day = (t) => Math.floor((ms ? t : t * 1e3) / DAY_MS);
    return day(bars[i].time) !== day(bars[i - 1].time);
  };
  const volWeightedMidpoint = (m, bars, i, len) => {
    const b = bars[i];
    const vol = b.volume ?? 0;
    m.sumV += vol;
    m.sumHV += b.high * vol;
    m.sumLV += b.low * vol;
    if (i >= len) {
      const old = bars[i - len];
      const oldVol = old.volume ?? 0;
      m.sumV -= oldVol;
      m.sumHV -= old.high * oldVol;
      m.sumLV -= old.low * oldVol;
    }
    return i >= len - 1 && m.sumV > 0 ? (m.sumHV / m.sumV + m.sumLV / m.sumV) / 2 : NaN;
  };
  const writeSenkou = (s, bars, j) => {
    const t = bars[j].time;
    const sa = s.senkouA[j];
    const sb = s.senkouB[j];
    s.plots[4][j] = { time: t, value: sa };
    s.plots[5][j] = { time: t, value: sb };
    s.fill[j] = !isNaN(sa) && !isNaN(sb) ? sa > sb ? "rgba(0,128,0,0.27)" : "rgba(255,0,0,0.27)" : "transparent";
  };
  const displace = (out, base, i, d) => {
    if (d >= 0) {
      out[i] = i - d >= 0 ? base[i - d] : NaN;
      return -1;
    }
    out[i] = void 0;
    if (!Number.isInteger(d) || i + d < 0)
      return -1;
    out[i + d] = base[i];
    return i + d;
  };
  return {
    // the day changes read the chart timeframe of the bar gaps (or the context) and the time unit of the first bar
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}`,
    init(bars, chart) {
      ms = bars.length > 0 && bars[0].time >= 1e12;
      const tfName = chartTimeframe(bars, chart);
      calChart = tfName === "" || chart.timeframe ? chart : { ...chart, timeframe: tfName };
      const plots = Array.from({ length: 6 }, () => []);
      const s = {
        cvwap: taStep.ema(vwapLength),
        mvwap: taStep.ema(mvwapLength),
        ema1: taStep.ema(emaLength1),
        ema2: taStep.ema(emaLength2),
        rsi: taStep.rsi(14),
        longArr: [],
        senkouABase: [],
        senkouBBase: [],
        senkouA: [],
        senkouB: [],
        plots,
        fill: [],
        barColors: [],
        markers: [],
        steps: [],
        lists: [],
        series: [],
        vars: {
          sumPV: NaN,
          sumV: NaN,
          conv: { sumV: 0, sumHV: 0, sumLV: 0 },
          base: { sumV: 0, sumHV: 0, sumLV: 0 },
          spanB: { sumV: 0, sumHV: 0, sumLV: 0 }
        }
      };
      s.steps = [s.cvwap, s.mvwap, s.ema1, s.ema2, s.rsi];
      s.lists = [s.markers];
      s.series = [s.longArr, s.senkouABase, s.senkouBBase, s.senkouA, s.senkouB, ...plots, s.fill, s.barColors];
      return s;
    },
    copyVars: (v) => ({ ...v, conv: { ...v.conv }, base: { ...v.base }, spanB: { ...v.spanB } }),
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const src = (b.high + b.low + b.close) / 3;
      const volume = b.volume ?? NaN;
      if (newDay(bars, i)) {
        v.sumPV = src * volume;
        v.sumV = volume;
      } else {
        v.sumPV += src * volume;
        v.sumV += volume;
      }
      const vwap = v.sumV === 0 ? NaN : v.sumPV / v.sumV;
      const cvwap = s.cvwap.step(vwap);
      const mvwap = s.mvwap.step(vwap);
      const e1 = s.ema1.step(b.close);
      const e2 = s.ema2.step(b.close);
      const r = s.rsi.step(b.close);
      const check1 = e1 >= mvwap;
      const check2 = e2 >= mvwap;
      const check3 = cvwap >= mvwap;
      const cross = check1 && check2;
      const crossUp = cross && check3;
      const buy = crossUp && r > 0;
      const long = buy ? 1 : 0;
      s.longArr[i] = long;
      const risky = crossUp && r > rsiLimit;
      const buyDip = crossUp && r < rsiMinimum;
      const greatBuy = buy && r < rsiLimit && r > rsiMinimum;
      const convLine = volWeightedMidpoint(v.conv, bars, i, conversionLen);
      const baseLine = volWeightedMidpoint(v.base, bars, i, baseLineLen);
      s.senkouABase[i] = !isNaN(convLine) && !isNaN(baseLine) ? (convLine + baseLine) / 2 : NaN;
      s.senkouBBase[i] = volWeightedMidpoint(v.spanB, bars, i, senkouBLen);
      const ja = displace(s.senkouA, s.senkouABase, i, displacementA);
      const jb = displace(s.senkouB, s.senkouBBase, i, displacementB);
      writeSenkou(s, bars, i);
      if (ja >= 0)
        writeSenkou(s, bars, ja);
      if (jb >= 0 && jb !== ja)
        writeSenkou(s, bars, jb);
      s.plots[0][i] = { time: t, value: cvwap };
      s.plots[1][i] = { time: t, value: mvwap };
      s.plots[2][i] = { time: t, value: e1 };
      s.plots[3][i] = { time: t, value: e2 };
      if (i > 0) {
        const prevLong = s.longArr[i - 1];
        const prevShort = prevLong === 0 ? 1 : 0;
        const curShort = long === 0 ? 1 : 0;
        if (prevLong <= 0 && long > 0) {
          s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: "#008000", text: "Long", id: "shape0" });
        }
        if (prevShort <= 0 && curShort > 0) {
          s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: "#FF0000", text: "Short", id: "shape1" });
        }
      }
      if (buy)
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: "rgba(255, 255, 255, 0)", id: "shape2" });
      if (risky)
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: "rgba(255, 0, 0, 0)", id: "shape3" });
      if (buyDip)
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: "rgba(255, 127, 0, 0)", id: "shape4" });
      if (greatBuy)
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: "rgba(0, 128, 0, 0)", id: "shape5" });
      s.barColors[i] = { id: "barcolor0", time: t, color: long === 1 ? "#008000" : "#FF0000" };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "plot0": p[0].slice(),
          "plot1": p[1].slice(),
          "plot2": p[2].slice(),
          "plot3": p[3].slice(),
          "plot4": p[4].slice(),
          "plot5": p[5].slice()
        },
        fills: [
          { plot1: "plot4", plot2: "plot5", options: { color: "rgba(0,128,0,0.27)" }, colors: s.fill.slice() }
        ],
        markers: s.markers.slice(),
        barColors: s.barColors.slice()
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
var VwapMvwapEmaCrossover = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VwapMvwapEmaCrossover,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
