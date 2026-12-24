import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dope-dpo.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  enableSmoothing: true,
  smoothDpoLength: 5,
  checkPeriod: 5,
  checkPeriod2: 15,
  maType1: "WMA",
  maType2: "WMA",
  showDivergence: true,
  lookbackRight: 5,
  lookbackLeft: 5,
  rangeUpper: 60,
  rangeLower: 5,
  bearColor: color.red,
  bullColor: color.green,
  enableBGFills: true,
  showPaneFills: true,
  showOverlayFills: false,
  transpFlipBG: 75,
  transpSyncBG: 50,
  showLowConfidenceFills: true,
  showHighConfidenceFills: true
};
var MA_OPTIONS = ["SMA", "EMA", "WMA", "RMA"];
var inputConfig = [
  { id: "enableSmoothing", type: "bool", title: "Enable smoothing", defval: true },
  { id: "smoothDpoLength", type: "int", title: "Smoothing length", defval: 5 },
  { id: "checkPeriod", type: "int", title: "Bars back for short DPO", defval: 5 },
  { id: "checkPeriod2", type: "int", title: "Bars back for long DPO", defval: 15 },
  { id: "maType1", type: "string", title: "Short DPO moving average type", defval: "WMA", options: MA_OPTIONS },
  { id: "maType2", type: "string", title: "Long DPO moving average type", defval: "WMA", options: MA_OPTIONS },
  { id: "showDivergence", type: "bool", title: "Show Divergence", defval: true },
  { id: "lookbackRight", type: "int", title: "Lookback Right", defval: 5, min: 1 },
  { id: "lookbackLeft", type: "int", title: "Lookback Left", defval: 5, min: 1 },
  { id: "rangeUpper", type: "int", title: "Range Upper", defval: 60, min: 1 },
  { id: "rangeLower", type: "int", title: "Range Lower", defval: 5, min: 1 },
  { id: "bearColor", type: "color", title: "Bearish Price/Rsi Divergence", defval: color.red },
  { id: "bullColor", type: "color", title: "Bullish Price/Rsi Divergence", defval: color.green },
  { id: "enableBGFills", type: "bool", title: "Enable Background Fills", defval: true },
  { id: "showPaneFills", type: "bool", title: "Show in Subpane (Oscillator)", defval: true },
  { id: "showOverlayFills", type: "bool", title: "Show on Price Chart (force_overlay)", defval: false },
  { id: "transpFlipBG", type: "int", title: "Flip BG Transparency", defval: 75, min: 0, max: 100, step: 5 },
  { id: "transpSyncBG", type: "int", title: "Sync BG Transparency", defval: 50, min: 0, max: 100, step: 5 },
  { id: "showLowConfidenceFills", type: "bool", title: "Show Low-Confidence (Flip) BG", defval: true },
  { id: "showHighConfidenceFills", type: "bool", title: "Show High-Confidence (Sync) BG", defval: true }
];
var LINE2_DOWN = String(color.rgb(250, 123, 123));
var NONE_COLOR = String(color.new(color.white, 100));
var plotConfig = [
  { id: "plot0", title: "Final DPO 1", color: color.green, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Final DPO 2", color: color.lime, lineWidth: 4 },
  { id: "plot2", title: "Bullish", color: color.green, lineWidth: 4 },
  { id: "plot3", title: "Bearish", color: color.red, lineWidth: 4 }
];
var metadata = {
  title: "Dope DPO",
  shortTitle: "DDPO",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var pushed = (h, v) => h.length < 2 ? [...h, v] : [h[1], v];
var second = (h) => h.length === 2 ? h[0] : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const barsback = Math.trunc(5 / 2 + 1);
  const barsback2 = Math.trunc(10 / 2 + 1);
  const periods1 = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
  const periods2 = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const len = cfg.smoothDpoLength;
  const getMa = () => {
    switch (cfg.maType2) {
      case "SMA": {
        const m = taStep.sma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      case "EMA":
        return taStep.ema(len);
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      case "RMA":
        return taStep.rma(len);
      default:
        return null;
    }
  };
  const lbR = cfg.lookbackRight;
  const inRange = (bars_) => cfg.rangeLower <= bars_ && bars_ <= cfg.rangeUpper;
  const flipGreenC = String(color.new(color.green, cfg.transpFlipBG));
  const flipRedC = String(color.new(color.red, cfg.transpFlipBG));
  const syncGreenC = String(color.new(color.green, cfg.transpSyncBG));
  const syncRedC = String(color.new(color.red, cfg.transpSyncBG));
  const low = cfg.enableBGFills && cfg.showLowConfidenceFills;
  const high = cfg.enableBGFills && cfg.showHighConfidenceFills;
  const layerOn = [low, low, high, high];
  const layerColor = [flipGreenC, flipRedC, syncGreenC, syncRedC];
  const layerCond = [false, false, false, false];
  return {
    init() {
      const s = {
        wmas1: periods1.map(() => taStep.wma()),
        wmas2: periods2.map(() => taStep.wma()),
        smooth1: taStep.wma(),
        smooth2: taStep.wma(),
        ma1: cfg.enableSmoothing ? getMa() : null,
        ma2: cfg.enableSmoothing ? getMa() : null,
        pl: new PivotStep(cfg.lookbackLeft, lbR, false),
        ph: new PivotStep(cfg.lookbackLeft, lbR, true),
        mas1: periods1.map(() => []),
        mas2: periods2.map(() => []),
        smoothed: [],
        smoothed2: [],
        finalDpo2: [],
        histGreen: [],
        lineGreen: [],
        plFound: [],
        phFound: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        bgColors: [],
        steps: [],
        lists: [],
        series: [],
        vars: { plDpo: [], plLow: [], phDpo: [], phHigh: [], plCalls: NaN, phCalls: NaN }
      };
      s.steps = [...s.wmas1, ...s.wmas2, s.smooth1, s.smooth2, ...s.ma1 ? [s.ma1] : [], ...s.ma2 ? [s.ma2] : [], s.pl, s.ph];
      s.lists = [s.bgColors];
      s.series = [
        ...s.mas1,
        ...s.mas2,
        s.smoothed,
        s.smoothed2,
        s.finalDpo2,
        s.histGreen,
        s.lineGreen,
        s.plFound,
        s.phFound,
        s.plot0,
        s.plot1,
        s.plot2,
        s.plot3
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const c = b.close;
      const t = b.time;
      let sum = 0;
      for (let k = 0; k < 10; k++) {
        s.mas1[k][i] = s.wmas1[k].step(c, periods1[k]);
        sum += c - (i - barsback >= 0 ? s.mas1[k][i - barsback] : NaN);
      }
      const averageDpo = sum / 10;
      let sum2 = 0;
      for (let k = 0; k < 10; k++) {
        s.mas2[k][i] = s.wmas2[k].step(c, periods2[k]);
        sum2 += c - (i - barsback2 >= 0 ? s.mas2[k][i - barsback2] : NaN);
      }
      const averageDpo2 = sum2 / 10;
      const smoothed = s.smooth1.step(averageDpo, len);
      const smoothed2 = s.smooth2.step(averageDpo2, len);
      s.smoothed[i] = smoothed;
      s.smoothed2[i] = smoothed2;
      const finalDpo = cfg.enableSmoothing ? s.ma1 ? s.ma1.step(averageDpo) : NaN : averageDpo;
      const finalDpo2 = cfg.enableSmoothing ? s.ma2 ? s.ma2.step(averageDpo2) : NaN : averageDpo2;
      s.finalDpo2[i] = finalDpo2;
      const back1 = i - cfg.checkPeriod;
      const back2 = i - cfg.checkPeriod2;
      const hG = gt(smoothed, back1 >= 0 && back1 < i ? s.smoothed[back1] : back1 === i ? smoothed : NaN);
      const lG = gt(smoothed2, back2 >= 0 && back2 < i ? s.smoothed2[back2] : back2 === i ? smoothed2 : NaN);
      s.histGreen[i] = hG;
      s.lineGreen[i] = lG;
      const dpoColor = hG ? color.green : color.red;
      const dpoColor2 = lG ? color.lime : LINE2_DOWN;
      s.plot0[i] = { time: t, value: finalDpo, color: dpoColor };
      s.plot1[i] = { time: t, value: finalDpo2, color: dpoColor2 };
      const plFound = !isNaN(s.pl.step(i, finalDpo2));
      const phFound = !isNaN(s.ph.step(i, finalDpo2));
      s.plFound[i] = plFound;
      s.phFound[i] = phFound;
      const dpoLbr = i - lbR >= 0 ? s.finalDpo2[i - lbR] : NaN;
      const lowLbr = i - lbR >= 0 ? bars[i - lbR].low : NaN;
      const highLbr = i - lbR >= 0 ? bars[i - lbR].high : NaN;
      const prevPl = i > 0 && s.plFound[i - 1];
      const prevPh = i > 0 && s.phFound[i - 1];
      if (plFound) {
        v.plDpo = pushed(v.plDpo, dpoLbr);
        v.plLow = pushed(v.plLow, lowLbr);
      }
      let rsiHL = false;
      if (gt(dpoLbr, second(v.plDpo))) {
        if (prevPl)
          v.plCalls = 0;
        else if (!isNaN(v.plCalls))
          v.plCalls++;
        rsiHL = inRange(v.plCalls);
      }
      const priceLL = lt(lowLbr, second(v.plLow));
      const bullCond = cfg.showDivergence && priceLL && rsiHL && plFound;
      if (phFound) {
        v.phDpo = pushed(v.phDpo, dpoLbr);
        v.phHigh = pushed(v.phHigh, highLbr);
      }
      let rsiLH = false;
      if (lt(dpoLbr, second(v.phDpo))) {
        if (prevPh)
          v.phCalls = 0;
        else if (!isNaN(v.phCalls))
          v.phCalls++;
        rsiLH = inRange(v.phCalls);
      }
      const priceHH = gt(highLbr, second(v.phHigh));
      const bearCond = cfg.showDivergence && priceHH && rsiLH && phFound;
      if (i >= lbR) {
        const tb = bars[i - lbR].time;
        s.plot2[i] = { time: tb, value: plFound ? dpoLbr : NaN, color: bullCond ? cfg.bullColor : NONE_COLOR };
        s.plot3[i] = { time: tb, value: phFound ? dpoLbr : NaN, color: bearCond ? cfg.bearColor : NONE_COLOR };
      }
      const hR = dpoColor === color.red;
      const lR = dpoColor2 === LINE2_DOWN;
      const hG1 = i > 0 && s.histGreen[i - 1];
      const lG1 = i > 0 && s.lineGreen[i - 1];
      const hR1 = i > 0 && (s.histGreen[i - 1] ? color.green : color.red) === color.red;
      const lR1 = i > 0 && (s.lineGreen[i - 1] ? color.lime : LINE2_DOWN) === LINE2_DOWN;
      layerCond[0] = hG && !lG && !hG1;
      layerCond[1] = hR && !lR && !hR1;
      layerCond[2] = hG && lG && !(hG1 && lG1);
      layerCond[3] = hR && lR && !(hR1 && lR1);
      if (cfg.showPaneFills) {
        for (let k = 0; k < 4; k++) {
          if (layerOn[k] && layerCond[k])
            s.bgColors.push({ id: `bgcolor${k}`, time: t, color: layerColor[k] });
        }
      }
      if (cfg.showOverlayFills) {
        for (let k = 0; k < 4; k++) {
          if (layerOn[k] && layerCond[k])
            s.bgColors.push({ id: `bgcolor${k + 4}`, time: t, color: layerColor[k], forceOverlay: true });
        }
      }
    },
    copyVars: (v) => ({ ...v }),
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(lbR), plot3: s.plot3.slice(lbR) },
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
var DopeDpo = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DopeDpo,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
