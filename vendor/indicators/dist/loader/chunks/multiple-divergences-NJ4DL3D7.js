import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/multiple-divergences.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  offset: false,
  minDivCount: 2,
  lbR: 1,
  lbL: 3,
  rangeUpper: 60,
  rangeLower: 1,
  plotBull: true,
  plotHiddenBull: true,
  plotBear: true,
  plotHiddenBear: true,
  calcmacd: true,
  calcmacda: true,
  calcrsi: true,
  calcstoc: true,
  calccci: true,
  calcmom: true,
  calcobv: true,
  calcdi: true,
  calcvwmacd: true,
  calccmf: true
};
var inputConfig = [
  { id: "offset", type: "bool", title: "Repaint or not?", defval: false },
  { id: "minDivCount", type: "int", title: "Minimum Div Count to Display", defval: 2, min: 1, max: 10 },
  { id: "lbR", type: "int", title: "Pivot Lookback Right", defval: 1, min: 1 },
  { id: "lbL", type: "int", title: "Pivot Lookback Left", defval: 3, min: 1 },
  { id: "rangeUpper", type: "int", title: "Max of Lookback Range", defval: 60, min: 1 },
  { id: "rangeLower", type: "int", title: "Min of Lookback Range", defval: 1, min: 1 },
  { id: "plotBull", type: "bool", title: "Plot Bullish", defval: true },
  { id: "plotHiddenBull", type: "bool", title: "Plot Hidden Bullish", defval: true },
  { id: "plotBear", type: "bool", title: "Plot Bearish", defval: true },
  { id: "plotHiddenBear", type: "bool", title: "Plot Hidden Bearish", defval: true },
  { id: "calcmacd", type: "bool", title: "MACD", defval: true },
  { id: "calcmacda", type: "bool", title: "MACD Histogram", defval: true },
  { id: "calcrsi", type: "bool", title: "RSI", defval: true },
  { id: "calcstoc", type: "bool", title: "Stochastic", defval: true },
  { id: "calccci", type: "bool", title: "CCI", defval: true },
  { id: "calcmom", type: "bool", title: "Momentum", defval: true },
  { id: "calcobv", type: "bool", title: "OBV", defval: true },
  { id: "calcdi", type: "bool", title: "Diosc", defval: true },
  { id: "calcvwmacd", type: "bool", title: "VWmacd", defval: true },
  { id: "calccmf", type: "bool", title: "Chaikin Money Flow", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Dummy", color: "transparent", lineWidth: 0 }
];
var metadata = {
  title: "Multiple Divergences",
  shortTitle: "Multi Div",
  overlay: true
};
var PL_OSC0 = 0;
var PL_OSC1 = 1;
var PL_LOW0 = 2;
var PL_LOW1 = 3;
var PH_OSC0 = 4;
var PH_OSC1 = 5;
var PH_HIGH0 = 6;
var PH_HIGH1 = 7;
var LAST_PL = 8;
var LAST_PH = 9;
var OSC_FIELDS = 10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { minDivCount, lbR, lbL, rangeUpper, rangeLower, plotBull, plotHiddenBull, plotBear, plotHiddenBear } = cfg;
  const div = (a, b) => b === 0 ? NaN : a / b;
  const on = [
    cfg.calcrsi,
    cfg.calcmacd,
    cfg.calcmacda,
    cfg.calcmom,
    cfg.calccci,
    cfg.calcobv,
    cfg.calcstoc,
    cfg.calcdi,
    cfg.calcvwmacd,
    cfg.calccmf
  ];
  const at = (arr, i) => i >= 0 ? arr[i] : NaN;
  let voffset = NaN;
  const off = cfg.offset ? lbR : 0;
  const shown = (count) => count > 8 || count >= 1 && count >= minDivCount;
  const label = (count) => count > 8 ? "8+" : String(count);
  const shapeId = (first, count) => `shape${first + Math.min(count, 9) - 1}`;
  const teal = "#00897B", red = "#FF5252", green = "#4CAF50", orange = "#FF9800";
  const osc = new Array(10);
  return {
    init(_bars, chart) {
      voffset = 5 * mintickOf(chart);
      const st = new Float64Array(10 * OSC_FIELDS).fill(NaN);
      for (let k = 0; k < 10; k++) {
        st[k * OSC_FIELDS + LAST_PL] = -1;
        st[k * OSC_FIELDS + LAST_PH] = -1;
      }
      const s = {
        rsi: taStep.rsi(14),
        ema12: taStep.ema(12),
        ema26: taStep.ema(26),
        signal: taStep.ema(9),
        mom: taStep.mom(10),
        cci: taStep.cci(10),
        stoch: taStep.stoch(14),
        stk: taStep.sma(),
        rmaDi: taStep.rma(14),
        tr: taStep.tr(),
        trur: taStep.rma(14),
        vwma12: taStep.vwma(12),
        vwma26: taStep.vwma(26),
        cmfNum: taStep.sma(),
        cmfDen: taStep.sma(),
        // plFound(_osc) = not na(pivotlow(_osc, lbL, lbR)), phFound(_osc) = not na(pivothigh(_osc, lbL, lbR))
        pl: on.map(() => new PivotStep(lbL, lbR, false)),
        ph: on.map(() => new PivotStep(lbL, lbR, true)),
        oscs: on.map(() => []),
        plot0: [],
        markers: [],
        steps: [],
        vars: { osc: st, obv: 0, diosc: NaN },
        lists: [],
        series: []
      };
      s.steps = [
        s.rsi,
        s.ema12,
        s.ema26,
        s.signal,
        s.mom,
        s.cci,
        s.stoch,
        s.stk,
        s.rmaDi,
        s.tr,
        s.trur,
        s.vwma12,
        s.vwma26,
        s.cmfNum,
        s.cmfDen,
        ...s.pl,
        ...s.ph
      ];
      s.lists = [s.markers];
      s.series = [...s.oscs, s.plot0];
      return s;
    },
    copyVars: (v) => ({ ...v, osc: v.osc.slice() }),
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const close = b.close;
      const volume = b.volume ?? 0;
      const prev = i > 0 ? bars[i - 1] : void 0;
      osc[0] = s.rsi.step(close);
      const macd = s.ema12.step(close) - s.ema26.step(close);
      osc[1] = macd;
      osc[2] = macd - s.signal.step(macd);
      osc[3] = s.mom.step(close);
      osc[4] = s.cci.step(close);
      const ch = prev ? close - prev.close : NaN;
      v.obv = (i > 0 ? v.obv : 0) + (ch > 0 ? volume : ch < 0 ? -volume : 0);
      osc[5] = v.obv;
      osc[6] = s.stk.step(s.stoch.step(close, b.high, b.low), 3);
      const di = prev ? b.high - prev.high + (b.low - prev.low) : NaN;
      const rmaDi = s.rmaDi.step(di);
      const trur = s.trur.step(s.tr.step(b.high, b.low, close));
      const d = div(100 * rmaDi, trur);
      if (Number.isFinite(d))
        v.diosc = d;
      osc[7] = v.diosc;
      osc[8] = s.vwma12.step(close, volume) - s.vwma26.step(close, volume);
      const cmfv = div(close - b.low - (b.high - close), b.high - b.low) * volume;
      osc[9] = div(s.cmfNum.step(cmfv, 21), s.cmfDen.step(volume, 21));
      for (let k = 0; k < 10; k++)
        s.oscs[k][i] = osc[k];
      let regBullCount = 0, regBearCount = 0, hidBullCount = 0, hidBearCount = 0;
      const lowR = i - lbR >= 0 ? bars[i - lbR].low : NaN;
      const highR = i - lbR >= 0 ? bars[i - lbR].high : NaN;
      const st = v.osc;
      for (let k = 0; k < 10; k++) {
        if (!on[k])
          continue;
        const o = k * OSC_FIELDS;
        const pl = !Number.isNaN(s.pl[k].step(i, osc[k]));
        const ph = !Number.isNaN(s.ph[k].step(i, osc[k]));
        const oscR = at(s.oscs[k], i - lbR);
        const lastPl = st[o + LAST_PL], lastPh = st[o + LAST_PH];
        const plSince = i > 0 && lastPl >= 0 ? i - (lastPl + 1) : NaN;
        const phSince = i > 0 && lastPh >= 0 ? i - (lastPh + 1) : NaN;
        if (pl) {
          st[o + PL_OSC0] = st[o + PL_OSC1];
          st[o + PL_OSC1] = oscR;
          st[o + PL_LOW0] = st[o + PL_LOW1];
          st[o + PL_LOW1] = lowR;
        }
        if (ph) {
          st[o + PH_OSC0] = st[o + PH_OSC1];
          st[o + PH_OSC1] = oscR;
          st[o + PH_HIGH0] = st[o + PH_HIGH1];
          st[o + PH_HIGH1] = highR;
        }
        const plRange = rangeLower <= plSince && plSince <= rangeUpper;
        const phRange = rangeLower <= phSince && phSince <= rangeUpper;
        const vwPlOsc = st[o + PL_OSC0], vwPlLow = st[o + PL_LOW0], vwPhOsc = st[o + PH_OSC0], vwPhHigh = st[o + PH_HIGH0];
        if (plotBull && lowR < vwPlLow && oscR > vwPlOsc && plRange && pl)
          regBullCount++;
        if (plotBear && highR > vwPhHigh && oscR < vwPhOsc && phRange && ph)
          regBearCount++;
        if (plotHiddenBull && lowR > vwPlLow && oscR < vwPlOsc && plRange && pl)
          hidBullCount++;
        if (plotHiddenBear && highR < vwPhHigh && oscR > vwPhOsc && phRange && ph)
          hidBearCount++;
        if (pl)
          st[o + LAST_PL] = i;
        if (ph)
          st[o + LAST_PH] = i;
      }
      const p = i - lbR;
      const t = i - off;
      if (p >= 0 && t >= 0) {
        const time = bars[t].time;
        const lowP = bars[p].low;
        const highP = bars[p].high;
        if (shown(regBullCount)) {
          s.markers.push({
            time,
            position: "atPriceBottom",
            price: lowP - voffset,
            shape: "labelUp",
            color: teal,
            textColor: "#FFFFFF",
            text: label(regBullCount),
            id: shapeId(0, regBullCount)
          });
        }
        if (shown(regBearCount)) {
          s.markers.push({
            time,
            position: "atPriceTop",
            price: highP + voffset,
            shape: "labelDown",
            color: red,
            textColor: "#FFFFFF",
            text: label(regBearCount),
            id: shapeId(9, regBearCount)
          });
        }
        if (shown(hidBullCount)) {
          s.markers.push({
            time,
            position: "atPriceBottom",
            price: lowP - voffset,
            shape: "labelUp",
            color: green,
            textColor: "#FFFFFF",
            text: label(hidBullCount),
            id: shapeId(18, hidBullCount)
          });
        }
        if (shown(hidBearCount)) {
          s.markers.push({
            time,
            position: "atPriceTop",
            price: highP + voffset,
            shape: "labelDown",
            color: orange,
            textColor: "#FFFFFF",
            text: label(hidBearCount),
            id: shapeId(27, hidBearCount)
          });
        }
      }
      s.plot0[i] = { time: b.time, value: NaN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
        markers: s.markers.slice()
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
var MultipleDivergences = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MultipleDivergences,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
