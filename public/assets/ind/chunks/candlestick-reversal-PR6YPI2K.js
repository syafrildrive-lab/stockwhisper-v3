import {
  PivotStep,
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/candlestick-reversal.ts
var defaultInputs = {
  pivotLen: 5,
  showMA: false,
  maLen: 10,
  maColor: "#2196F3",
  enableWick: true,
  wickMultiplier: 2.5,
  wickBodyPct: 0.25,
  enableExtreme: true,
  bodySize: 0.525,
  extremeBarsBack: 50,
  bodyMultiplier: 2,
  enableOutside: true,
  barMultiplier: 1.25,
  outsideBarsBack: 50,
  enableDoji: true,
  dojiPct: 0.1
};
var inputConfig = [
  { id: "pivotLen", type: "int", title: "Length to Highest/Lowest", defval: 5, min: 1 },
  { id: "showMA", type: "bool", title: "Show SMA", defval: false },
  { id: "maLen", type: "int", title: "SMA Length", defval: 10, min: 1 },
  { id: "maColor", type: "color", title: "SMA Color", defval: "#2196F3" },
  { id: "enableWick", type: "bool", title: "Enable Wick Reversal System", defval: true },
  { id: "wickMultiplier", type: "float", title: "Wick Multiplier", defval: 2.5, step: 0.5, max: 20 },
  { id: "wickBodyPct", type: "float", title: "Wick Body Percentage", defval: 0.25, step: 0.1, max: 1 },
  { id: "enableExtreme", type: "bool", title: "Enable Extreme Reversal System", defval: true },
  { id: "bodySize", type: "float", title: "Body Size", defval: 0.525, step: 0.05, max: 1 },
  { id: "extremeBarsBack", type: "int", title: "Extreme Bars Back", defval: 50, max: 50 },
  { id: "bodyMultiplier", type: "float", title: "Body Multiplier", defval: 2, step: 0.25, max: 5 },
  { id: "enableOutside", type: "bool", title: "Enable Outside Reversal System", defval: true },
  { id: "barMultiplier", type: "float", title: "Outside Bar Multiplier", defval: 1.25, step: 0.05, max: 3.5 },
  { id: "outsideBarsBack", type: "int", title: "Outside Bars Back", defval: 50, max: 250 },
  { id: "enableDoji", type: "bool", title: "Enable Doji Reversal System", defval: true },
  { id: "dojiPct", type: "float", title: "Doji Body Percentage", defval: 0.1, step: 0.1, min: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "SMA", color: "#2196F3", lineWidth: 2 }
];
var metadata = {
  title: "Candlestick Reversal System",
  shortTitle: "CdlRev",
  overlay: true
};
function study(inputs) {
  const {
    pivotLen,
    showMA,
    maLen,
    maColor,
    enableWick,
    wickMultiplier,
    wickBodyPct,
    enableExtreme,
    bodySize,
    extremeBarsBack,
    bodyMultiplier,
    enableOutside,
    barMultiplier,
    outsideBarsBack,
    enableDoji,
    dojiPct
  } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ranges = /* @__PURE__ */ new Map();
      const closes = /* @__PURE__ */ new Map();
      const average = (m, length) => {
        let a = m.get(length);
        if (!a) {
          a = new WindowSma(length);
          m.set(length, a);
        }
        return a;
      };
      const ph = new PivotStep(pivotLen, 0, true);
      const pl = new PivotStep(pivotLen, 0, false);
      const sma = average(closes, maLen);
      const rangeAvg50 = average(ranges, 50);
      const avgBody = new WindowSma(extremeBarsBack);
      const avgCandle = average(ranges, extremeBarsBack);
      const avgCandleOutside = average(ranges, outsideBarsBack);
      const sma10 = average(closes, 10);
      const s = {
        // --- Pivot high/low for trend context (left=pivotLen, right=0) ---
        ph,
        pl,
        sma,
        rangeAvg50,
        avgBody,
        avgCandle,
        avgCandleOutside,
        sma10,
        closeAvgs: [...closes.values()],
        rangeAvgs: [...ranges.values()],
        plot0: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [ph, pl, ...s.closeAvgs, ...s.rangeAvgs, avgBody];
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const O = bars[i].open;
      const C = bars[i].close;
      const H = bars[i].high;
      const L = bars[i].low;
      const time = bars[i].time;
      const highleftempty = !isNaN(s.ph.step(i, H));
      const lowleftempty = !isNaN(s.pl.step(i, L));
      const c0 = s.closeAvgs[0].step(C);
      const c1 = s.closeAvgs.length > 1 ? s.closeAvgs[1].step(C) : c0;
      const sma = s.sma === s.closeAvgs[0] ? c0 : c1;
      s.plot0[i] = { time, value: showMA ? sma : NaN, color: maColor };
      const sma10 = s.sma10 === s.closeAvgs[0] ? c0 : c1;
      const r = s.rangeAvgs;
      const r0 = r[0].step(H - L);
      const r1 = r.length > 1 ? r[1].step(H - L) : r0;
      const r2 = r.length > 2 ? r[2].step(H - L) : r0;
      const rangeAvg = s.rangeAvg50 === r[0] ? r0 : s.rangeAvg50 === r[1] ? r1 : r2;
      const avgBody = s.avgBody.step(Math.abs(C - O));
      const avgCandle = s.avgCandle === r[0] ? r0 : s.avgCandle === r[1] ? r1 : r2;
      const avgCandle1 = s.avgCandleOutside === r[0] ? r0 : s.avgCandleOutside === r[1] ? r1 : r2;
      let Wlongsignal = false;
      if (enableWick) {
        const hl = H - L;
        Wlongsignal = C > O && O - L >= (C - O) * wickMultiplier && H - C <= hl * wickBodyPct || C < O && C - L >= (O - C) * wickMultiplier && H - C <= hl * wickBodyPct || C === O && C !== H && hl >= (H - C) * wickMultiplier && H - C <= hl * wickBodyPct || O === H && C === H && hl >= rangeAvg;
      }
      let Elongsignal = false;
      let Eshortsignal = false;
      if (enableExtreme && i >= 1) {
        const O1 = bars[i - 1].open;
        const C1 = bars[i - 1].close;
        const H1 = bars[i - 1].high;
        const L1 = bars[i - 1].low;
        Elongsignal = O1 - C1 >= bodySize * (H1 - L1) && H1 - L1 > avgCandle * bodyMultiplier && O1 - C1 > avgBody && C > O;
        Eshortsignal = C1 - O1 >= bodySize * (H1 - L1) && H1 - L1 > avgCandle * bodyMultiplier && C1 - O1 > avgBody && O > C;
      }
      let Olongsignal = false;
      let Oshortsignal = false;
      if (enableOutside && i >= 1) {
        const H1 = bars[i - 1].high;
        const L1 = bars[i - 1].low;
        Olongsignal = L < L1 && C > H1 && H - L >= avgCandle1 * barMultiplier;
        Oshortsignal = H > H1 && C < L1 && H - L >= avgCandle1 * barMultiplier;
      }
      let Dlongsignal = false;
      let Dshortsignal = false;
      if (enableDoji && i >= 2) {
        const H1 = bars[i - 1].high;
        const L1 = bars[i - 1].low;
        const O1 = bars[i - 1].open;
        const C1 = bars[i - 1].close;
        const H2 = bars[i - 2].high;
        const L2 = bars[i - 2].low;
        const C1_val = bars[i - 1].close;
        const frangehl = H1 - L1;
        const frangeco = Math.abs(C1 - O1);
        Dshortsignal = frangeco <= frangehl * dojiPct && C < L1 && L1 > sma10 && C < O || C < L2 && C1_val >= L2 && frangeco <= frangeco * dojiPct && C < O && L2 > sma10;
        Dlongsignal = frangeco <= frangehl * dojiPct && C > H1 && H1 < sma10 && C > O || C > H2 && C1_val <= H2 && frangeco <= frangeco * dojiPct && C > O && H2 < sma10;
      }
      const longsignal = lowleftempty && (enableWick && Wlongsignal || enableExtreme && Elongsignal || enableOutside && Olongsignal || enableDoji && Dlongsignal);
      const shortsignal = highleftempty && (enableWick && Wlongsignal || enableExtreme && Eshortsignal || enableOutside && Oshortsignal || enableDoji && Dshortsignal);
      s.flags[0][i] = longsignal;
      s.flags[1][i] = shortsignal;
      if (longsignal)
        s.times[0].push(time);
      if (shortsignal)
        s.times[1].push(time);
      if (longsignal) {
        s.markers.push({ time, position: "belowBar", shape: "triangleUp", color: "#2196F3" });
      }
      if (shortsignal) {
        s.markers.push({ time, position: "aboveBar", shape: "triangleDown", color: "#FF5252" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Long Signal", message: "Long Signal" },
  { id: "alert1", title: "Short Signal", message: "Short Signal" }
];
var CandlestickReversal = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  CandlestickReversal,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
