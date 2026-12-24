import {
  WindowExtreme,
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vpsa-vtd.ts
import { taStep, color } from "oakscriptjs";
var hasAlertFunction = true;
var CONDITIONS = ["greater than or equal to", "less than or equal to"];
var defaultInputs = {
  nvsaPeriod: 14,
  voldecPeriod: 14,
  alertSpreadNormalized: 0.2,
  alertVolumeNormalized: 0.2,
  alertSpreadSigma: 1,
  alertVolumeSigma: 1,
  spreadCondition: "greater than or equal to",
  volumeCondition: "greater than or equal to",
  spreadSigmaCondition: "greater than or equal to",
  volumeSigmaCondition: "greater than or equal to",
  trendType: "SMA",
  trendDirection: "Upward",
  barType: "Any",
  enableCombinedAlert: true
};
var inputConfig = [
  { id: "nvsaPeriod", type: "int", title: "VPSA period for analysis", defval: 14, min: 1, group: "VPSA Analysis" },
  { id: "voldecPeriod", type: "int", title: "Volume Trend Detector period for analysis", defval: 14, min: 2, group: "Volume Trend Detector" },
  { id: "alertSpreadNormalized", type: "float", title: "Normalized Spread alert threshold", defval: 0.2, min: 0.01, max: 1, group: "VPSA Analysis" },
  { id: "alertVolumeNormalized", type: "float", title: "Normalized Volume alert threshold", defval: 0.2, min: 0.01, max: 1, group: "VPSA Analysis" },
  { id: "alertSpreadSigma", type: "float", title: "Spread Z-SCORE alert threshold", defval: 1, min: 0, group: "VPSA Analysis" },
  { id: "alertVolumeSigma", type: "float", title: "Volume Z-SCORE alert threshold", defval: 1, min: 0, group: "VPSA Analysis" },
  { id: "spreadCondition", type: "string", title: "Spread condition", defval: CONDITIONS[0], options: CONDITIONS, group: "VPSA Analysis" },
  { id: "volumeCondition", type: "string", title: "Volume condition", defval: CONDITIONS[0], options: CONDITIONS, group: "VPSA Analysis" },
  { id: "spreadSigmaCondition", type: "string", title: "Spread Z-SCORE condition", defval: CONDITIONS[0], options: CONDITIONS, group: "VPSA Analysis" },
  { id: "volumeSigmaCondition", type: "string", title: "Volume Z-SCORE condition", defval: CONDITIONS[0], options: CONDITIONS, group: "VPSA Analysis" },
  { id: "trendType", type: "string", title: "Method of trend determination", defval: "SMA", options: ["SMA", "Step By Step"], group: "Volume Trend Detector" },
  { id: "trendDirection", type: "string", title: "Trend direction", defval: "Upward", options: ["Upward", "Downward"], group: "Volume Trend Detector" },
  { id: "barType", type: "string", title: "Candle type", defval: "Any", options: ["Any", "Bullish only", "Bearish only"], group: "Volume Trend Detector" },
  { id: "enableCombinedAlert", type: "bool", title: "Enable combined alert for VPSA and Volume Trend Detector", defval: true, group: "Alerts" }
];
var SMA_COL = String(color.new(color.red, 0));
var plotConfig = [
  { id: "plot0", title: "Volume SMA", color: SMA_COL, lineWidth: 1 },
  { id: "plot1", title: "Normalized Volume", color: color.blue, lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "VPSA-VTD",
  shortTitle: "VPSA-VTD",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var PINE_TEXT = "#2962FF";
var CANDLE_WICK = "#737375";
var CANDLE_BORDER = "#000000";
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.nvsaPeriod;
  const vlen = cfg.voldecPeriod;
  const needed = vlen - 1 >= 0 ? Math.floor(vlen - 1) + 1 : 0;
  const isBarType = (b) => {
    if (cfg.barType === "Bullish only")
      return gt(b.close, b.open);
    if (cfg.barType === "Bearish only")
      return lt(b.close, b.open);
    return cfg.barType === "Any";
  };
  const zColor = (z) => gt(z, 3) ? color.fuchsia : gt(z, 2) ? color.red : lt(z, 1) ? color.blue : color.green;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const check = (cond, v, thr) => cond === "greater than or equal to" && ge(v, thr) || cond === "less than or equal to" && le(v, thr);
  const step = cfg.trendType === "Step By Step";
  const up = cfg.trendDirection === "Upward";
  return {
    init() {
      const spreadEma = taStep.ema(len);
      const spreadSd = new WindowStdev(len);
      const volumeEma = taStep.ema(len);
      const volumeSd = new WindowStdev(len);
      const spreadLo = new WindowExtreme(true, len);
      const spreadHi = new WindowExtreme(false, len);
      const volumeLo = new WindowExtreme(true, len);
      const volumeHi = new WindowExtreme(false, len);
      const smaVol = new WindowSma(vlen);
      const s = {
        spreadEma,
        spreadSd,
        volumeEma,
        volumeSd,
        spreadLo,
        spreadHi,
        volumeLo,
        volumeHi,
        smaVol,
        smaVolume: [],
        typeRun: [],
        called: [],
        plot0: [],
        plot1: [],
        candles: [],
        markers: [],
        alertCalls: [],
        steps: [spreadEma, spreadSd, volumeEma, volumeSd, spreadLo, spreadHi, volumeLo, volumeHi, smaVol],
        vars: { smaMaxGlobal: 0, stepCount: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.candles, s.markers, s.alertCalls];
      s.series = [s.smaVolume, s.typeRun, s.called, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      const spread = b.high - b.low;
      const volume = b.volume ?? NaN;
      const spreadZ = (spread - s.spreadEma.step(spread)) / s.spreadSd.step(spread);
      const volumeZ = (volume - s.volumeEma.step(volume)) / s.volumeSd.step(volume);
      const sLo = s.spreadLo.step(spread);
      const sDiff = s.spreadHi.step(spread) - sLo;
      const spreadNorm = ne(sDiff, 0) ? (spread - sLo) / sDiff : 0;
      const vLo = s.volumeLo.step(volume);
      const vDiff = s.volumeHi.step(volume) - vLo;
      const volumeNorm = ne(vDiff, 0) ? (volume - vLo) / vDiff : 0;
      const smaVolume = s.smaVol.step(volume);
      s.smaVolume[i] = smaVolume;
      v.smaMaxGlobal = Math.max(v.smaMaxGlobal, isNaN(smaVolume) ? 0 : smaVolume);
      const smaScaled = gt(v.smaMaxGlobal, 0) ? smaVolume / v.smaMaxGlobal : 0;
      const run = isBarType(b) ? (i > 0 ? s.typeRun[i - 1] : 0) + 1 : 0;
      s.typeRun[i] = run;
      const allType = !(i < vlen) && run >= needed;
      let conditionVtd;
      if (cfg.trendType === "SMA") {
        const smaFirst = i - (vlen - 1) >= 0 ? s.smaVolume[i - (vlen - 1)] : NaN;
        conditionVtd = up ? gt(smaVolume, smaFirst) && allType : lt(smaVolume, smaFirst) && allType;
      } else {
        const called = allType ? volume : NaN;
        s.called[i] = called;
        const prev = i > 0 ? s.called[i - 1] : NaN;
        if (Number.isFinite(called) && Number.isFinite(prev)) {
          v.stepCount = (up ? gt(called, prev) : lt(called, prev)) ? v.stepCount + 1 : 0;
        }
        conditionVtd = allType && v.stepCount >= vlen;
      }
      s.plot0[i] = { time, value: cfg.trendType === "SMA" ? fin(smaScaled) : NaN, color: SMA_COL };
      s.plot1[i] = { time, value: fin(volumeNorm), color: zColor(volumeZ) };
      if (Number.isFinite(spreadNorm)) {
        s.candles.push({
          time,
          open: 0,
          high: 0,
          low: 0,
          close: spreadNorm,
          color: zColor(spreadZ),
          wickColor: CANDLE_WICK,
          borderColor: CANDLE_BORDER
        });
      }
      if (conditionVtd) {
        const markers = s.markers;
        if (step && up)
          markers.push({ id: "shape0", time, position: "top", shape: "labelUp", color: color.green, text: "Step Up", textColor: PINE_TEXT, size: "auto" });
        if (step && !up)
          markers.push({ id: "shape1", time, position: "top", shape: "labelDown", color: color.red, text: "Step Down", textColor: PINE_TEXT, size: "auto" });
        if (!step && up)
          markers.push({ id: "shape2", time, position: "top", shape: "labelUp", color: color.lime, text: "SMA Up", textColor: PINE_TEXT, size: "auto" });
        if (!step && !up)
          markers.push({ id: "shape3", time, position: "top", shape: "labelDown", color: color.maroon, text: "SMA Down", textColor: PINE_TEXT, size: "auto" });
      }
      const call = (message) => s.alertCalls.push({ time, message, freq: "once_per_bar" });
      const spreadAlert = check(cfg.spreadCondition, spreadNorm, cfg.alertSpreadNormalized);
      const spreadSigmaAlert = check(cfg.spreadSigmaCondition, spreadZ, cfg.alertSpreadSigma);
      const volumeAlert = check(cfg.volumeCondition, volumeNorm, cfg.alertVolumeNormalized);
      const volumeSigmaAlert = check(cfg.volumeSigmaCondition, volumeZ, cfg.alertVolumeSigma);
      if (!cfg.enableCombinedAlert && spreadAlert && spreadSigmaAlert && volumeAlert && volumeSigmaAlert) {
        call("Conditions met: Spread & Volume.");
      }
      if (!cfg.enableCombinedAlert && conditionVtd)
        call("Condition met: Volume Trend Detector");
      if (cfg.enableCombinedAlert && spreadAlert && conditionVtd) {
        call("Conditions met: Spread, Volume & Volume Trend Detector.");
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        plotCandles: { normalizedSpread: s.candles.slice() },
        alertCalls: s.alertCalls.slice()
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
var VpsaVtd = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  VpsaVtd,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
