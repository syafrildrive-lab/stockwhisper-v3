import {
  hasCalendar,
  periodChanges
} from "./chunk-CWB3MYXU.js";
import {
  AlmaStep,
  WindowSma,
  WindowStdev,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pure-coca.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lookback: 26,
  maLength: 1,
  maType: "EMA",
  src: "close",
  upperB: 1.9,
  upperMD: 0.3,
  downT: false,
  lowerB: -2.4,
  lowerMD: -0.1,
  barColoring: true,
  showBGCol: true
};
var inputConfig = [
  { id: "lookback", type: "int", title: "Lookback Period", defval: 26 },
  { id: "maLength", type: "int", title: "MA Length", defval: 1 },
  {
    id: "maType",
    type: "string",
    title: "MA Type",
    defval: "EMA",
    options: ["SMA", "EMA", "WMA", "RMA", "VWMA", "ALMA", "TEMA", "DEMA", "KAMA", "T3", "JMA", "SMMA", "VWAP"]
  },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "upperB", type: "float", title: "Upper Boundery", defval: 1.9, step: 0.1 },
  { id: "upperMD", type: "float", title: "Midline For Upper Boundery", defval: 0.3, step: 0.1 },
  { id: "downT", type: "bool", title: "Down Trend Plot", defval: false },
  { id: "lowerB", type: "float", title: "Lower Boundery", defval: -2.4, step: 0.1 },
  { id: "lowerMD", type: "float", title: "Midline For Lowe Boundery", defval: -0.1, step: 0.1 },
  { id: "barColoring", type: "bool", title: "Bar Coloring", defval: true },
  { id: "showBGCol", type: "bool", title: "Background Color", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Z-Score", color: "#ff0000", lineWidth: 1, style: "histogram" }
];
var metadata = {
  title: "Pure Coca",
  shortTitle: "( \u0361x \u035C\u0296 \u0361x)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function newDay(bars, chart) {
  return periodChanges(bars, "1D", chart).map((change, i) => i === 0 || change);
}
var DAY = 864e5;
var crossover = (i, z, pz, level) => i > 0 && z > level && pz <= level;
var crossunder = (i, z, pz, level) => i > 0 && z < level && pz >= level;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const len = cfg.maLength;
  const isVwap = cfg.maType === "VWAP";
  let ms = false;
  let days = null;
  const dayOf = (t) => Math.floor((ms ? t : t * 1e3) / DAY);
  const red = "#ff0000";
  const white = "#ffffff";
  const dimGray = "#696969";
  const bgRed = String(color.new("#ff0000", 75));
  const bgDown = String(color.new("#646464", 40));
  const bgS = String(color.new("#1d1d1d", 75));
  return {
    fullRunReason: (c) => !isBarSource(cfg.src) ? "source of another study" : isVwap && hasCalendar(c) ? "VWAP days of the exchange calendar" : null,
    // the UTC days read the time unit of the first bar
    key: (bars) => String(bars.length > 0 && bars[0].time >= 1e12),
    init(bars, c) {
      ms = bars.length > 0 && bars[0].time >= 1e12;
      days = isVwap && hasCalendar(c) ? newDay(bars, c) : null;
      const steps = [];
      let ma;
      switch (cfg.maType) {
        case "SMA": {
          const m = new WindowSma(len);
          steps.push(m);
          ma = (_b, v) => m.step(v);
          break;
        }
        case "EMA": {
          const m = taStep.ema(len);
          steps.push(m);
          ma = (_b, v) => m.step(v);
          break;
        }
        case "WMA":
        case "JMA": {
          const m = taStep.wma();
          steps.push(m);
          ma = (_b, v) => m.step(v, len);
          break;
        }
        case "RMA":
        case "SMMA": {
          const m = taStep.rma(len);
          steps.push(m);
          ma = (_b, v) => m.step(v);
          break;
        }
        case "VWMA": {
          const m = new WindowVwma(len);
          steps.push(m);
          ma = (b, v) => m.step(v, b.volume ?? NaN);
          break;
        }
        case "ALMA": {
          const m = new AlmaStep(len, 0.85, 6);
          steps.push(m);
          ma = (_b, v) => m.step(v);
          break;
        }
        case "T3": {
          const w1 = taStep.wma(), w2 = taStep.wma(), w3 = taStep.wma();
          steps.push(w1, w2, w3);
          ma = (_b, v) => w3.step(w2.step(w1.step(v, len), len), len);
          break;
        }
        case "VWAP": {
          ma = (b, _v, i, all) => {
            const st = s.vars;
            const h = (b.high + b.low + b.close) / 3;
            const vol = b.volume ?? NaN;
            const anchor = days ? days[i] : i === 0 || dayOf(b.time) !== dayOf(all[i - 1].time);
            if (anchor) {
              st.sumPV = h * vol;
              st.sumV = vol;
            } else {
              st.sumPV += h * vol;
              st.sumV += vol;
            }
            return st.sumV === 0 ? NaN : st.sumPV / st.sumV;
          };
          break;
        }
        default:
          ma = () => NaN;
      }
      const mean = new WindowSma(cfg.lookback);
      const sd = new WindowStdev(cfg.lookback);
      const s = {
        ma,
        mean,
        sd,
        z: [],
        plot0: [],
        candles: [],
        bgColors: [],
        steps: [...steps, mean, sd],
        vars: { coloring: null, bgCol: null, cuPrevZ: NaN, cuRan: false, sumPV: NaN, sumV: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.z, s.plot0, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const smoothed = s.ma(b, value(b), i, bars);
      const mean = s.mean.step(smoothed);
      const sd = s.sd.step(smoothed);
      const z = (smoothed - mean) / sd;
      s.z[i] = z;
      const pz = i > 0 ? s.z[i - 1] : NaN;
      const co = crossover(i, z, pz, cfg.lowerMD);
      let cu = false;
      if (!co) {
        cu = v.cuRan && z < cfg.upperMD && v.cuPrevZ >= cfg.upperMD;
        v.cuPrevZ = z;
        v.cuRan = true;
      }
      const sig = co || cu;
      if (crossover(i, z, pz, cfg.upperB)) {
        v.coloring = red;
        v.bgCol = bgRed;
      }
      if (cfg.downT && crossunder(i, z, pz, cfg.lowerB)) {
        v.coloring = white;
        v.bgCol = bgDown;
      }
      if (sig) {
        v.coloring = dimGray;
        v.bgCol = bgS;
      }
      const c = cfg.barColoring && v.coloring ? v.coloring : "transparent";
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: c,
        borderColor: c,
        wickColor: c,
        forceOverlay: true
      };
      if (cfg.showBGCol && v.bgCol)
        s.bgColors.push({ time: b.time, color: v.bgCol, forceOverlay: true });
      s.plot0[i] = { time: b.time, value: Number.isFinite(z) ? z : NaN, color: gt(z, 0) ? red : white };
    },
    result(s) {
      const hlines = [
        { value: cfg.upperB, options: { title: "Upper Boundery", color: "#ffffff", linestyle: "dashed" } },
        { value: cfg.upperMD, options: { title: "Midline For Upper Boundery", color: "#ffffff", linestyle: "solid" } },
        ...cfg.downT ? [
          { value: cfg.lowerMD, options: { title: "Midline For Upper Boundery", color: "#ff0000", linestyle: "solid" } },
          { value: cfg.lowerB, options: { title: "Lower Boundery", color: "#ff0000", linestyle: "dashed" } }
        ] : []
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines,
        bgColors: s.bgColors.slice(),
        plotCandles: { BarColor: s.candles.slice() }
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
var PureCoca = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PureCoca,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
