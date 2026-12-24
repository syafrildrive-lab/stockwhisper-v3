import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fixed-range-volume-profile-zones.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  lookbackDays: 30,
  numBins: 30,
  percentileUpper: 95,
  percentileLower: 5
};
var inputConfig = [
  { id: "lookbackDays", type: "int", title: "Lookback Days", defval: 30, min: 1 },
  { id: "numBins", type: "int", title: "Number of Bins", defval: 30, min: 5 },
  { id: "percentileUpper", type: "float", title: "VAH Percentile", defval: 95, min: 50, max: 100, step: 0.1 },
  { id: "percentileLower", type: "float", title: "VAL Percentile", defval: 5, min: 0, max: 50, step: 0.1 }
];
var MIN_COL = String(color.new(color.green, 100));
var MAX_COL = String(color.new(color.red, 100));
var plotConfig = [
  { id: "plot0", title: "VAL", color: color.green, lineWidth: 1 },
  { id: "plot1", title: "VAH", color: color.orange, lineWidth: 1 },
  { id: "plot2", title: "POC", color: color.red, lineWidth: 2 },
  { id: "plot3", title: "Min Price", color: MIN_COL, lineWidth: 1 },
  { id: "plot4", title: "Max Price", color: MAX_COL, lineWidth: 1 }
];
var metadata = {
  title: "Fixed Range Volume Profile Zones (with Dynamic Percentile Buffers)",
  shortTitle: "Fixed Range Volume Profile Zones (with Dynamic Percentile Buffers)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var CANDLE_BORDER = "#000000";
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { lookbackDays, numBins, percentileUpper, percentileLower } = cfg;
  const closes = [];
  const vols = [];
  const noCandle = String(color.new(color.black, 100));
  return {
    init() {
      const s = {
        plots: Array.from({ length: 5 }, () => []),
        candles: [],
        markers: [],
        steps: [],
        vars: { VAL: NaN, VAH: NaN, POC: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [...s.plots, s.candles];
      return s;
    },
    bar(s, k, bars) {
      const v = s.vars;
      let VAL = v.VAL;
      let VAH = v.VAH;
      let POC = v.POC;
      const from = Math.max(0, k - lookbackDays + 1);
      closes.length = 0;
      vols.length = 0;
      for (let j = from; j <= k; j++) {
        closes.push(bars[j].close);
        vols.push(bars[j].volume ?? NaN);
      }
      let pminV = NaN;
      let pmaxV = NaN;
      if (closes.length >= lookbackDays) {
        let pmin = Infinity;
        let pmax = -Infinity;
        for (let i = 0; i < closes.length; i++) {
          pmin = Math.min(pmin, closes[i]);
          pmax = Math.max(pmax, closes[i]);
        }
        const prange = pmax - pmin;
        const binWidth = gt(prange, 0) ? prange / numBins : 1;
        const binVol = new Array(numBins).fill(0);
        const binCenter = new Array(numBins).fill(0);
        for (let i = 0; i < numBins; i++) {
          const left = pmin + i * binWidth;
          const right = left + binWidth;
          binCenter[i] = (left + right) / 2;
        }
        for (let i = 0; i < closes.length; i++) {
          const binIndex = Math.min(numBins - 1, Math.max(0, Math.floor((closes[i] - pmin) / binWidth)));
          binVol[binIndex] = binVol[binIndex] + vols[i];
        }
        const nzCenter = [];
        const nzVol = [];
        for (let i = 0; i < numBins; i++) {
          const bv = binVol[i];
          if (gt(bv, 0)) {
            nzCenter.push(binCenter[i]);
            nzVol.push(bv);
          }
        }
        if (nzCenter.length >= 3) {
          const nz = nzCenter.length;
          const idx = nzCenter.map((_c, i) => i);
          for (let i = 0; i <= nz - 2; i++) {
            let minIdx = i;
            for (let j = i + 1; j <= nz - 1; j++) {
              if (lt(nzCenter[idx[j]], nzCenter[idx[minIdx]]))
                minIdx = j;
            }
            if (i !== minIdx) {
              const tmp = idx[i];
              idx[i] = idx[minIdx];
              idx[minIdx] = tmp;
            }
          }
          const zoneSize = Math.ceil(nz / 3);
          let maxVol = -1;
          for (let j = 0; j < nz; j++) {
            const bin = idx[j];
            const center = nzCenter[bin];
            const vol = nzVol[bin];
            let zone = j / zoneSize;
            if (gt(zone, 2))
              zone = 2;
            if (zone === 0)
              VAL = center;
            if (zone === 2)
              VAH = center;
            if (zone === 1 && gt(vol, maxVol)) {
              maxVol = vol;
              POC = center;
            }
          }
        }
        pminV = pmin;
        pmaxV = pmax;
      }
      v.VAL = VAL;
      v.VAH = VAH;
      v.POC = POC;
      const sorted = closes.sort((a, b2) => a - b2);
      const m = sorted.length;
      const idxUp = Math.max(0, Math.min(Math.round(m * percentileUpper / 100) - 1, m - 1));
      const idxLo = Math.max(0, Math.min(Math.round(m * percentileLower / 100) - 1, m - 1));
      const pctUp = sorted[idxUp];
      const pctLo = sorted[idxLo];
      const vahBuf = pctUp - VAH;
      const valBuf = VAL - pctLo;
      const b = bars[k];
      const time = b.time;
      s.plots[0][k] = { time, value: VAL, color: color.green };
      s.plots[1][k] = { time, value: VAH, color: color.orange };
      s.plots[2][k] = { time, value: POC, color: color.red };
      s.plots[3][k] = { time, value: pminV, color: MIN_COL };
      s.plots[4][k] = { time, value: pmaxV, color: MAX_COL };
      const c2 = k >= 2 ? bars[k - 2].close : NaN;
      const c1 = k >= 1 ? bars[k - 1].close : NaN;
      const col = lt(c2, c1) ? color.aqua : gt(c2, c1) ? color.fuchsia : noCandle;
      s.candles[k] = {
        time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: col,
        wickColor: color.white,
        borderColor: CANDLE_BORDER
      };
      const c = b.close;
      if (gt(c, VAH + vahBuf) && !isNaN(VAH))
        s.markers.push({ time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "tiny" });
      if (lt(c, VAL - valBuf) && !isNaN(VAL))
        s.markers.push({ time, position: "belowBar", shape: "triangleUp", color: color.green, size: "tiny" });
    },
    result(s, bars) {
      const n = bars.length;
      const fills = [
        { plot1: "plot0", plot2: "plot3", colors: new Array(n).fill(String(color.new(color.green, 90))) },
        { plot1: "plot1", plot2: "plot4", colors: new Array(n).fill(String(color.new(color.red, 90))) }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice()
        },
        fills,
        markers: s.markers.slice(),
        plotCandles: { priceAction: s.candles.slice() }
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
var FixedRangeVolumeProfileZones = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  FixedRangeVolumeProfileZones,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
