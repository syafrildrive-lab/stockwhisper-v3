import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/enhanced-vfi-buyer-seller-pressure.ts
import { taStep, color, array } from "oakscriptjs";
var defaultInputs = {
  pressureThreshold: 0.75,
  vfiLength: 130,
  coef: 0.2,
  vcoef: 2.5,
  signalLength: 5,
  smoothVfi: true
};
var inputConfig = [
  { id: "pressureThreshold", type: "float", title: "Pressure Threshold", defval: 0.75, min: 0, step: 0.01 },
  { id: "vfiLength", type: "int", title: "VFI Length", defval: 130 },
  { id: "coef", type: "float", title: "Coefficient", defval: 0.2 },
  { id: "vcoef", type: "float", title: "Max. Volume Cutoff", defval: 2.5 },
  { id: "signalLength", type: "int", title: "Signal Length", defval: 5 },
  { id: "smoothVfi", type: "bool", title: "Smooth VFI?", defval: true }
];
var VFI_COL = String(color.new(color.aqua, 0));
var VFIMA_COL = String(color.new(color.yellow, 0));
var plotConfig = [
  { id: "plot0", title: "Buyer Pressure", color: color.green, lineWidth: 5, style: "histogram" },
  { id: "plot1", title: "Seller Pressure", color: color.red, lineWidth: 5, style: "histogram" },
  { id: "plot2", title: "VFI", color: VFI_COL, lineWidth: 2 },
  { id: "plot3", title: "VFI EMA", color: VFIMA_COL, lineWidth: 2 }
];
var metadata = {
  title: "Enhanced VFI Buyer/Seller Pressure",
  shortTitle: "Enhanced VFI Buyer/Seller Pressure",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var fin = (x) => Number.isFinite(x) ? x : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const th = cfg.pressureThreshold;
  const buyGreen = color.green;
  const buyFaded = String(color.new(color.green, 70));
  const sellRed = color.red;
  const sellFaded = String(color.new(color.red, 70));
  const bgBuy = String(color.new(color.green, 85));
  const bgSell = String(color.new(color.red, 85));
  const bgNeutral = String(color.new(color.gray, 95));
  let sumVcp = [];
  return {
    init() {
      sumVcp = new Array(cfg.vfiLength).fill(0);
      const s = {
        stdev: taStep.stdev(),
        smaVol: taStep.sma(),
        smooth: taStep.sma(),
        ema: taStep.ema(cfg.signalLength),
        over: taStep.crossover(),
        under: taStep.crossunder(),
        typical: [],
        smaVolArr: [],
        vcp: [],
        buyerPlot: [],
        sellerPlot: [],
        vfiPlot: [],
        vfimaPlot: [],
        bgColors: [],
        markers: [],
        flags: [[], [], [], [], []],
        times: [[], [], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.stdev, s.smaVol, s.smooth, s.ema, s.over, s.under];
      s.lists = [s.bgColors, s.markers, ...s.times];
      s.series = [s.typical, s.smaVolArr, s.vcp, s.buyerPlot, s.sellerPlot, s.vfiPlot, s.vfimaPlot, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const buyerPressure = (b.close - b.open) / (b.high - b.low);
      const sellerPressure = (b.open - b.close) / (b.high - b.low);
      const strongBuy = ge(buyerPressure, th);
      const strongSell = ge(sellerPressure, th);
      const neutral = !strongBuy && !strongSell;
      s.bgColors.push({ time: b.time, color: strongBuy ? bgBuy : strongSell ? bgSell : bgNeutral });
      const maxPressure = max(max(buyerPressure, sellerPressure), th);
      const histogramScale = gt(maxPressure, 0) ? 100 / maxPressure : 1;
      s.buyerPlot[i] = {
        time: b.time,
        value: fin(buyerPressure * histogramScale),
        color: strongBuy ? buyGreen : neutral ? color.gray : buyFaded
      };
      s.sellerPlot[i] = {
        time: b.time,
        value: fin(sellerPressure * histogramScale),
        color: strongSell ? sellRed : neutral ? color.gray : sellFaded
      };
      const typical = (b.high + b.low + b.close) / 3;
      s.typical[i] = typical;
      const inter = i > 0 ? Math.log(typical) - Math.log(s.typical[i - 1]) : NaN;
      const vinter = s.stdev.step(inter, 30);
      const volume = b.volume ?? NaN;
      s.smaVolArr[i] = s.smaVol.step(volume, cfg.vfiLength);
      const cutoff = cfg.coef * vinter * b.close;
      const vave = i > 0 ? s.smaVolArr[i - 1] : NaN;
      const vmax = vave * cfg.vcoef;
      const vc = lt(volume, vmax) ? volume : vmax;
      const mf = i > 0 ? typical - s.typical[i - 1] : NaN;
      s.vcp[i] = gt(mf, cutoff) ? vc : lt(mf, -cutoff) ? -vc : 0;
      for (let k = 0; k <= cfg.vfiLength - 1; k++)
        array.set(sumVcp, k, i - k >= 0 ? s.vcp[i - k] : NaN);
      const raw = array.sum(sumVcp) / vave;
      const vfi = cfg.smoothVfi ? s.smooth.step(raw, 3) : raw;
      const vfima = s.ema.step(vfi);
      const crossoverVfi = s.over.step(vfi, vfima);
      const crossunderVfi = s.under.step(vfi, vfima);
      s.vfiPlot[i] = { time: b.time, value: fin(vfi), color: VFI_COL };
      s.vfimaPlot[i] = { time: b.time, value: fin(vfima), color: VFIMA_COL };
      if (Number.isFinite(vfi)) {
        if (crossoverVfi) {
          s.markers.push({ time: b.time, position: "atPriceMiddle", price: vfi, shape: "circle", color: color.aqua, size: "auto", id: "shape0" });
        }
        if (crossunderVfi) {
          s.markers.push({ time: b.time, position: "atPriceMiddle", price: vfi, shape: "circle", color: color.yellow, size: "auto", id: "shape1" });
        }
      }
      const flags = [crossoverVfi, crossunderVfi, gt(buyerPressure, th), gt(sellerPressure, th), neutral];
      for (let k = 0; k < 5; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(b.time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.buyerPlot.slice(), plot1: s.sellerPlot.slice(), plot2: s.vfiPlot.slice(), plot3: s.vfimaPlot.slice() },
        hlines: [{ value: 0, options: { title: "Zero Line", color: color.gray, linestyle: "dotted", linewidth: 1 } }],
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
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
  { id: "alert0", title: "VFI Crossover", message: "VFI has crossed above the EMA." },
  { id: "alert1", title: "VFI Crossunder", message: "VFI has crossed below the EMA." },
  { id: "alert2", title: "Strong Buying Pressure", message: "Buyer pressure exceeds the threshold." },
  { id: "alert3", title: "Strong Selling Pressure", message: "Seller pressure exceeds the threshold." },
  { id: "alert4", title: "Neutral Zone", message: "Buyer and seller pressures are in the neutral range." }
];
var EnhancedVfiBuyerSellerPressure = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  EnhancedVfiBuyerSellerPressure,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
