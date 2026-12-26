import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/linear-volume-macd-lyro-rs.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  sigType: "Linear Regression",
  fastLength: 12,
  slowLength: 21,
  signalLength: 5,
  lrLength: 35,
  stdevLength: 200,
  stdevMult: 2,
  colMode: "Mystic",
  cpyn: true,
  cpUpC: "#00ff00",
  cpDnC: "#ff0000"
};
var CORE = "\u{1D5D6}\u{1D5E2}\u{1D5E5}\u{1D5D8}";
var STDEV = "\u{1D5E6}\u{1D5E7}\u{1D5D7}\u{1D5D8}\u{1D5E9} \u{1D5D5}\u{1D5D4}\u{1D5E1}\u{1D5D7}\u{1D5E6}";
var COLORS = "\u{1D5D6}\u{1D5E2}\u{1D5DF}\u{1D5E2}\u{1D5E5}\u{1D5E6}";
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "sigType", type: "string", title: "Signal Type", defval: "Linear Regression", options: ["Linear Regression", "Strong/Weak Trend", "Volume MACD"], group: CORE },
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12, group: CORE },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 21, group: CORE },
  { id: "signalLength", type: "int", title: "Signal Smoothing", defval: 5, group: CORE },
  { id: "lrLength", type: "int", title: "LR Length", defval: 35, group: CORE },
  { id: "stdevLength", type: "int", title: "Stdev Length", defval: 200, group: STDEV },
  { id: "stdevMult", type: "float", title: "Stdev Multiplier", defval: 2, group: STDEV },
  { id: "colMode", type: "string", title: "Custom Color Palette", defval: "Mystic", options: ["Classic", "Mystic", "Accented", "Royal"], group: COLORS, inline: "drop", display: "none" },
  { id: "cpyn", type: "bool", title: "Use Custom Palette", defval: true, group: COLORS, display: "none" },
  { id: "cpUpC", type: "color", title: "Custom Up", defval: "#00ff00", group: COLORS, inline: "Custom Palette", display: "none" },
  { id: "cpDnC", type: "color", title: "Custom Down", defval: "#ff0000", group: COLORS, inline: "Custom Palette", display: "none" }
];
var plotConfig = [
  { id: "plot0", title: "Zero Line", color: String(color.new("#787B86", 50)), lineWidth: 1 },
  { id: "plot1", title: "Histogram", color: "#00ff00", lineWidth: 1, style: "columns" },
  { id: "plot2", title: "-2 Stdev", color: String(color.new("#00ff00", 50)), lineWidth: 1 },
  { id: "plot3", title: "-1 Stdev", color: String(color.new("#00ff00", 50)), lineWidth: 1 },
  { id: "plot4", title: "+2 Stdev", color: String(color.new("#ff0000", 50)), lineWidth: 1 },
  { id: "plot5", title: "+1 Stdev", color: String(color.new("#ff0000", 50)), lineWidth: 1 }
];
var metadata = {
  title: "Linear Volume MACD | Lyro RS",
  shortTitle: "Linear Volume MACD | \u{1D4DB}\u{1D502}\u{1D4FB}\u{1D4F8} \u{1D4E1}\u{1D4E2}",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var PALETTES = {
  Classic: ["#00E676", "#880E4F"],
  Mystic: ["#30FDCF", "#E117B7"],
  Accented: ["#9618F7", "#FF0078"],
  Royal: ["#FFC107", "#673AB7"]
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const source = barSource(cfg.src);
  const [upC, dnC] = cfg.cpyn ? [cfg.cpUpC, cfg.cpDnC] : PALETTES[cfg.colMode];
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const zeroCol = String(color.new("#787B86", 50));
  const upBand = String(color.new(upC, 50));
  const dnBand = String(color.new(dnC, 50));
  const upFill = String(color.new(upC, 75));
  const dnFill = String(color.new(dnC, 75));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        fastNum: taStep.ema(cfg.fastLength),
        fastDen: taStep.ema(cfg.fastLength),
        slowNum: taStep.ema(cfg.slowLength),
        slowDen: taStep.ema(cfg.slowLength),
        signal: taStep.ema(cfg.signalLength),
        linreg: taStep.linreg(cfg.lrLength, 0),
        base: new WindowSma(cfg.stdevLength),
        sd: new WindowStdev(cfg.stdevLength),
        macdLr: [],
        plots: Array.from({ length: 6 }, () => []),
        barColors: [],
        bgColors: [],
        flags: Array.from({ length: 6 }, () => []),
        times: Array.from({ length: 6 }, () => []),
        steps: [],
        vars: { cur: null, lr: 0, swt: 0, vm: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.fastNum, s.fastDen, s.slowNum, s.slowDen, s.signal, s.linreg, s.base, s.sd];
      s.lists = [s.barColors, s.bgColors, ...s.times];
      s.series = [s.macdLr, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const vol = b.volume ?? NaN;
      const pv = fin(source(b) * vol);
      const volF = fin(vol);
      const fastNum = s.fastNum.step(pv);
      const fastDen = s.fastDen.step(volF);
      const slowNum = s.slowNum.step(pv);
      const slowDen = s.slowDen.step(volF);
      const macd = fastNum / fastDen - slowNum / slowDen;
      const signal = s.signal.step(fin(macd));
      const hist = macd - signal;
      const macdLr = s.linreg.step(fin(hist));
      s.macdLr[i] = macdLr;
      const histType = cfg.sigType === "Volume MACD" ? hist : macdLr;
      const base = s.base.step(fin(histType));
      const sd = s.sd.step(fin(histType));
      const dev1 = cfg.stdevMult / 2 * sd;
      const dev2 = cfg.stdevMult * sd;
      const u1 = base + dev1;
      const l1 = base - dev1;
      const u2 = base + dev2;
      const l2 = base - dev2;
      if (cfg.sigType === "Linear Regression") {
        if (gt(macdLr, 0)) {
          v.cur = upC;
          v.lr = 1;
        }
        if (lt(macdLr, 0)) {
          v.cur = dnC;
          v.lr = -1;
        }
      } else if (cfg.sigType === "Strong/Weak Trend") {
        const prev = i > 0 ? s.macdLr[i - 1] : NaN;
        const up = lt(prev, macdLr);
        v.cur = up ? upC : dnC;
        v.swt = up ? 1 : -1;
      } else {
        if (ge(hist, 0)) {
          v.cur = upC;
          v.vm = 1;
        } else if (le(hist, 0)) {
          v.cur = dnC;
          v.vm = -1;
        }
      }
      const pc = v.cur;
      if (pc !== null)
        s.barColors.push({ time: t, color: pc, id: "barcolor0" });
      const bg = gt(histType, u2) ? dnFill : lt(histType, l2) ? upFill : null;
      if (bg !== null) {
        s.bgColors.push({ time: t, color: bg, id: "bgcolor0" });
        s.bgColors.push({ time: t, color: bg, forceOverlay: true, id: "bgcolor1" });
      }
      const p = s.plots;
      p[0][i] = { time: t, value: 0, color: zeroCol };
      p[1][i] = { time: t, value: fin(histType), color: pc ?? "transparent" };
      p[2][i] = { time: t, value: fin(l2), color: upBand };
      p[3][i] = { time: t, value: fin(l1), color: upBand };
      p[4][i] = { time: t, value: fin(u2), color: dnBand };
      p[5][i] = { time: t, value: fin(u1), color: dnBand };
      const flags = [v.lr === 1, v.lr === -1, v.swt === 1, v.swt === -1, v.vm === 1, v.vm === -1];
      for (let k = 0; k < 6; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice()
        },
        fills: [
          // fill(pl2, pl1, color.new(UpC, 75)); fill(pu2, pu1, color.new(DnC, 75))
          { plot1: "plot2", plot2: "plot3", colors: new Array(n).fill(upFill) },
          { plot1: "plot4", plot2: "plot5", colors: new Array(n).fill(dnFill) },
          // fill(pu1, zline, color.new(DnC, 75)); fill(pl1, zline, color.new(UpC, 75))
          { plot1: "plot5", plot2: "plot0", colors: new Array(n).fill(dnFill) },
          { plot1: "plot3", plot2: "plot0", colors: new Array(n).fill(upFill) }
        ],
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "Linear Volume MACD - Linear Regression Bull", message: "Linear Volume MACD, linear regression mode is bullish {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "Linear Volume MACD - Linear Regression Bearish", message: "Linear Volume MACD, linear regression mode is bearish {{exchange}}:{{ticker}}" },
  { id: "alert2", title: "Linear Volume MACD - Strong/Weak Trend Bull", message: "Linear Volume MACD, strong/weak trend mode is bullish {{exchange}}:{{ticker}}" },
  { id: "alert3", title: "Linear Volume MACD - Strong/Weak Trend Bearish", message: "Linear Volume MACD, strong/weak trend mode is bearish {{exchange}}:{{ticker}}" },
  { id: "alert4", title: "Linear Volume MACD - Volume MACD Bull", message: "Linear Volume MACD, volume MACD mode is bullish {{exchange}}:{{ticker}}" },
  { id: "alert5", title: "Linear Volume MACD - Volume MACD Bearish", message: "Linear Volume MACD, volume MACD mode is bearish {{exchange}}:{{ticker}}" }
];
var LinearVolumeMacdLyroRs = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  LinearVolumeMacdLyroRs,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
