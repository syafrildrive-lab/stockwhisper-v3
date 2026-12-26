import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dynamic-volume-clusters.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 500,
  zoneP: 1.5,
  red1: color.maroon,
  red2: "#FF0000",
  green1: color.green,
  green2: "#09ff00",
  width: 2,
  retestSignals: true,
  minBarsBetweenSignals: 10,
  maxBarsBetweenSignals: 200,
  retestCol1: color.lime,
  retestCol2: color.red,
  maxLength: 500,
  filterStrength: 0.01,
  priceClusterStart: 2,
  priceClusterPeak: 100,
  bullishCluster1: color.lime,
  bullishCluster2: "#14e4ff",
  bearishCluster1: color.red,
  bearishCluster2: "#14e4ff"
};
var inputConfig = [
  { id: "len", type: "int", title: "Range Lookback Period", defval: 500, min: 2 },
  { id: "zoneP", type: "float", title: "Zone Width (% of Range)", defval: 1.5, min: 1, max: 50, step: 0.5 },
  { id: "red1", type: "color", title: "Upper Line Color 1", defval: color.maroon },
  { id: "red2", type: "color", title: "Upper Line Color 2", defval: "#FF0000" },
  { id: "green1", type: "color", title: "Lower Line Color 1", defval: color.green },
  { id: "green2", type: "color", title: "Lower Line Color 2", defval: "#09ff00" },
  { id: "width", type: "int", title: "Width", defval: 2, min: 1, max: 10 },
  { id: "retestSignals", type: "bool", title: "Retest Signals", defval: true },
  { id: "minBarsBetweenSignals", type: "int", title: "Minimum Bars to initite a Retest", defval: 10, min: 1 },
  { id: "maxBarsBetweenSignals", type: "int", title: "Maximum Bars Between Retests", defval: 200, min: 1 },
  { id: "retestCol1", type: "color", title: "Retest Color 1", defval: color.lime },
  { id: "retestCol2", type: "color", title: "Retest Color 2", defval: color.red },
  { id: "maxLength", type: "int", title: "Price Cluster Period", defval: 500, min: 1 },
  { id: "filterStrength", type: "float", title: "Cluster Confirmation", defval: 0.01, min: 5e-3, max: 1, step: 5e-3 },
  { id: "priceClusterStart", type: "int", title: "Price Cluster Start", defval: 2, min: 1 },
  { id: "priceClusterPeak", type: "int", title: "Price Cluster Peak", defval: 100, min: 1 },
  { id: "bullishCluster1", type: "color", title: "Bullish Cluster Color 1", defval: color.lime },
  { id: "bullishCluster2", type: "color", title: "Bullish Cluster Color 2", defval: "#14e4ff" },
  { id: "bearishCluster1", type: "color", title: "Bearish Cluster Color 1", defval: color.red },
  { id: "bearishCluster2", type: "color", title: "Bearish Cluster Color 2", defval: "#14e4ff" }
];
var plotConfig = [
  { id: "plot0", title: "VPMA Upper", color: "#FF0000", lineWidth: 2 },
  { id: "plot1", title: "VPMA Lower", color: "#09ff00", lineWidth: 2 }
];
var metadata = {
  title: "Dynamic Volume Clusters with Retest Signals (Zeiierman)",
  shortTitle: "Dynamic Volume Clusters",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => gt(b, a);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !lt(a, b);
var le = (a, b) => ge(b, a);
var eq = (a, b) => ge(a, b) && le(a, b);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const gradient = (count, bottom, top, c1, c2) => String(color.from_gradient(count, bottom, top, color.new(c1, 20 - count), c2));
  return {
    init() {
      const s = {
        hh: taStep.highest(),
        ll: taStep.lowest(),
        sma: taStep.sma(),
        maxAbs: taStep.highest(),
        maxDelta: taStep.highest(),
        hi5: taStep.highest(),
        lo5: taStep.lowest(),
        tr: taStep.tr(false),
        trEma: taStep.ema(20),
        vpmU: [],
        vpmL: [],
        smaArr: [],
        countsDiff: [],
        upperPlot: [],
        lowerPlot: [],
        candles: [],
        markers: [],
        steps: [],
        vars: {
          maU: NaN,
          lenU: 0,
          countU: 0,
          maL: NaN,
          lenL: 0,
          countL: 0,
          lastU: 0,
          lastL: 0,
          upCount: 0,
          dnCount: 0,
          dyn: NaN,
          kf: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [s.hh, s.ll, s.sma, s.maxAbs, s.maxDelta, s.hi5, s.lo5, s.tr, s.trEma];
      s.lists = [s.markers];
      s.series = [s.vpmU, s.vpmL, s.smaArr, s.countsDiff, s.upperPlot, s.lowerPlot, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const c = b.close;
      const at = (a2, j) => j >= 0 ? a2[j] : NaN;
      const hh = s.hh.step(b.high, cfg.len) ?? NaN;
      const ll = s.ll.step(b.low, cfg.len) ?? NaN;
      const rangee = hh - ll;
      const upperZoneTop = hh;
      const upperZoneBottom = hh - rangee * cfg.zoneP / 100;
      const lowerZoneTop = ll + rangee * cfg.zoneP / 100;
      const lowerZoneBottom = ll;
      if (gt(c, upperZoneBottom) && le(c, upperZoneTop)) {
        v.maU = c;
        v.lenU = 1;
        v.countU = 0;
        v.lastU = i;
      } else if (v.lenU > 0) {
        if (v.countU >= 2) {
          v.maU = (v.maU * v.lenU + c) / (v.lenU + 1);
          v.lenU = v.lenU + 1;
        }
        v.countU = v.countU + 1;
      }
      if (ge(c, lowerZoneBottom) && lt(c, lowerZoneTop)) {
        v.maL = c;
        v.lenL = 1;
        v.countL = 0;
        v.lastL = i;
      } else if (v.lenL > 0) {
        if (v.countL >= 2) {
          v.maL = (v.maL * v.lenL + c) / (v.lenL + 1);
          v.lenL = v.lenL + 1;
        }
        v.countL = v.countL + 1;
      }
      const vpmU = s.vpmU;
      const vpmL = s.vpmL;
      vpmU[i] = v.maU;
      vpmL[i] = v.maL;
      const sma = s.sma.step(c, 5) ?? NaN;
      s.smaArr[i] = sma;
      const prevSma = i > 0 ? s.smaArr[i - 1] : NaN;
      if (Number.isFinite(sma) && Number.isFinite(prevSma)) {
        v.upCount = sma - prevSma > 1e-10 ? v.upCount + 1 : 0;
        v.dnCount = prevSma - sma > 1e-10 ? v.dnCount + 1 : 0;
      }
      const up = v.upCount >= 5;
      const dn = v.dnCount >= 5;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const crossover = i > 0 && c > vpmU[i] && prevClose <= vpmU[i - 1];
      const crossunder = i > 0 && c < vpmL[i] && prevClose >= vpmL[i - 1];
      const sinceU = i - v.lastU;
      const sinceL = i - v.lastL;
      const upperRetest = cfg.retestSignals && crossover && up && sinceU >= cfg.minBarsBetweenSignals && sinceU <= cfg.maxBarsBetweenSignals && le(at(vpmU, i - 1), vpmU[i]);
      const lowerRetest = cfg.retestSignals && crossunder && dn && sinceL >= cfg.minBarsBetweenSignals && sinceL <= cfg.maxBarsBetweenSignals && le(vpmL[i], at(vpmL, i - 1));
      const d = vpmU[i] - vpmL[i];
      s.countsDiff[i] = d;
      const maxAbs = s.maxAbs.step(Math.abs(d), 200) ?? NaN;
      const norm = (d + maxAbs) / (2 * maxAbs);
      const dynLength = 5 + norm * (cfg.maxLength - 5);
      const prevD = at(s.countsDiff, i - 1);
      const delta = Math.abs(d - (isNaN(prevD) ? 0 : prevD));
      const m = s.maxDelta.step(delta, 20) ?? NaN;
      const maxDelta = m === 0 ? 1 : m;
      const accel = delta / maxDelta;
      const a = 2 / (dynLength + 1) * (1 + accel * 5);
      const alpha = isNaN(a) ? NaN : Math.min(1, a);
      v.dyn = isNaN(v.dyn) ? c : alpha * c + (1 - alpha) * v.dyn;
      v.kf = isNaN(v.kf) ? v.dyn : v.kf + cfg.filterStrength * (v.dyn - v.kf);
      const cluster = v.kf;
      const clusterCount = (avg) => {
        let count = 0;
        for (let k = 0; k <= cfg.len - 1; k++) {
          const j = i - k;
          if (ge(j >= 0 ? bars[j].high : NaN, avg) && le(j >= 0 ? bars[j].low : NaN, avg))
            count += 1;
        }
        return count;
      };
      const uCol = eq(vpmU[i], c) ? "transparent" : gradient(clusterCount(vpmU[i]), 5, 15, cfg.red1, cfg.red2);
      const lCol = eq(vpmL[i], c) ? "transparent" : gradient(clusterCount(vpmL[i]), 5, 15, cfg.green1, cfg.green2);
      let trendCol = "transparent";
      if (!eq(cluster, c)) {
        const count = clusterCount(cluster);
        trendCol = gt(c, cluster) ? gradient(count, cfg.priceClusterStart, cfg.priceClusterPeak, cfg.bullishCluster1, cfg.bullishCluster2) : gradient(count, cfg.priceClusterStart, cfg.priceClusterPeak, cfg.bearishCluster1, cfg.bearishCluster2);
      }
      s.upperPlot[i] = { time: t, value: vpmU[i], color: uCol };
      s.lowerPlot[i] = { time: t, value: vpmL[i], color: lCol };
      s.candles[i] = {
        time: t,
        open: b.open,
        high: b.high,
        low: b.low,
        close: c,
        color: trendCol,
        wickColor: trendCol,
        borderColor: trendCol
      };
      const hi5 = s.hi5.step(b.high, 5) ?? NaN;
      const lo5 = s.lo5.step(b.low, 5) ?? NaN;
      const trEma = s.trEma.step(s.tr.step(b.high, b.low, c)) ?? NaN;
      const placeSell = hi5 + trEma;
      const placeBuy = lo5 - trEma;
      const markers = s.markers;
      if (upperRetest && !isNaN(placeSell)) {
        markers.push({
          time: t,
          position: "atPriceMiddle",
          price: placeSell,
          shape: "triangleDown",
          color: cfg.retestCol2,
          size: "tiny",
          id: "shape0"
        });
        markers.push({
          time: t,
          position: "atPriceMiddle",
          price: placeSell,
          shape: "triangleDown",
          color: String(color.new(cfg.retestCol2, 50)),
          size: "normal",
          id: "shape2"
        });
      }
      if (lowerRetest && !isNaN(placeBuy)) {
        markers.push({
          time: t,
          position: "atPriceMiddle",
          price: placeBuy,
          shape: "triangleUp",
          color: cfg.retestCol1,
          size: "tiny",
          id: "shape1"
        });
        markers.push({
          time: t,
          position: "atPriceMiddle",
          price: placeBuy,
          shape: "triangleUp",
          color: String(color.new(cfg.retestCol1, 50)),
          size: "normal",
          id: "shape3"
        });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.upperPlot.slice(), plot1: s.lowerPlot.slice() },
        markers: s.markers.slice(),
        plotCandles: { clusterCandles: s.candles.slice() }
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
var DynamicVolumeClusters = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DynamicVolumeClusters,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
