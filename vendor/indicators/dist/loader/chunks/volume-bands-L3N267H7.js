import {
  WindowExtreme,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-bands.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  len: 14,
  mlen: 14,
  vlen: 14,
  mulu: 1.35,
  muld: 1.35
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "len", type: "int", title: "Source Length", defval: 14 },
  { id: "mlen", type: "int", title: "Median Length", defval: 14 },
  { id: "vlen", type: "int", title: "ATR Length", defval: 14 },
  { id: "mulu", type: "float", title: "Multiplier upper", defval: 1.35, step: 0.01 },
  { id: "muld", type: "float", title: "Multiplier lower", defval: 1.35, step: 0.01 }
];
var LONG_COL = String(color.rgb(0, 255, 187));
var SHORT_COL = String(color.rgb(255, 0, 157));
var NEUTRAL_COL = String(color.rgb(72, 72, 72));
var plotConfig = [
  { id: "plot0", title: "Upper", color: LONG_COL, lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Lower", color: SHORT_COL, lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Close", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Volume Bands",
  shortTitle: "Volume Bands | MisinkoMaster",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const source = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        // xm = ta.hma(src, math.round(math.sqrt(len)))
        hma: taStep.hma(Math.round(Math.sqrt(cfg.len))),
        hv: new WindowExtreme(false, cfg.len),
        median: taStep.median(cfg.mlen),
        atr: taStep.atr(cfg.vlen),
        vol: [],
        xm: [],
        trend: [],
        plots: [[], [], []],
        markers: [],
        candles: [],
        steps: [],
        vars: { trend: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.hma, s.hv, s.median, s.atr];
      s.lists = [s.markers];
      s.series = [s.vol, s.xm, s.trend, ...s.plots, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const src = source(b);
      const vol = s.vol;
      const xm = s.xm;
      vol[i] = b.volume ?? NaN;
      xm[i] = s.hma.step(src);
      const hv = s.hv.step(vol[i]);
      let xr = 0;
      for (let k = 0; k <= cfg.len - 1; k++) {
        if (i - k >= 0 && eq(vol[i - k], hv))
          xr = xm[i - k];
      }
      const x = s.median.step(xr);
      const atr = s.atr.step(b.high, b.low, b.close);
      const upper = x + atr * cfg.mulu;
      const lower = x - atr * cfg.muld;
      const L = gt(src, upper);
      const Sh = lt(src, lower);
      if (L && !Sh)
        s.vars.trend = 1;
      if (Sh)
        s.vars.trend = -1;
      const dir = s.vars.trend;
      s.trend[i] = dir;
      const upSeries = dir === 1 ? lower : NaN;
      const downSeries = dir === -1 ? upper : NaN;
      const col = dir === 1 ? LONG_COL : dir === -1 ? SHORT_COL : NEUTRAL_COL;
      s.plots[0][i] = { time, value: upSeries, color: LONG_COL };
      s.plots[1][i] = { time, value: downSeries, color: SHORT_COL };
      s.plots[2][i] = { time, value: b.close };
      if (i >= 1) {
        if (dir > s.trend[i - 1] && !isNaN(upSeries)) {
          s.markers.push({
            time,
            position: "atPriceBottom",
            price: upSeries,
            shape: "labelUp",
            color: LONG_COL,
            size: "normal",
            text: "\u{1D4DB}\u{1D4F8}\u{1D4F7}\u{1D4F0}",
            textColor: String(color.rgb(7, 83, 63))
          });
        }
        if (dir < s.trend[i - 1] && !isNaN(downSeries)) {
          s.markers.push({
            time,
            position: "atPriceTop",
            price: downSeries,
            shape: "labelDown",
            color: SHORT_COL,
            size: "normal",
            text: "\u{1D4E2}\u{1D4F1}\u{1D4F8}\u{1D4FB}\u{1D4FD}",
            textColor: String(color.rgb(146, 11, 94))
          });
        }
      }
      s.candles[i] = {
        time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: col,
        borderColor: col,
        wickColor: col
      };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice() },
        // fill(a, c, color.rgb(0, 255, 187, 50)); fill(b, c, color.rgb(255, 0, 157, 50))
        fills: [
          { plot1: "plot0", plot2: "plot2", options: { color: String(color.rgb(0, 255, 187, 50)) } },
          { plot1: "plot1", plot2: "plot2", options: { color: String(color.rgb(255, 0, 157, 50)) } }
        ],
        markers: s.markers.slice(),
        plotCandles: { PlotCandle: s.candles.slice() }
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
var VolumeBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
