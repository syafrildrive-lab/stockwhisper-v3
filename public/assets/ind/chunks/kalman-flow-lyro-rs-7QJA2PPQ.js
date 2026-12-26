import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/kalman-flow-lyro-rs.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  sensitivity: 4,
  madMultp: 1.65,
  madMultn: 1,
  volLen: 50,
  showSignals: true,
  showBands: true,
  candleColor: true,
  colMode: "Mystic",
  cpyn: true,
  cpUpC: "#00ff00",
  cpDnC: "#ff0000"
};
var SETTINGS = "\u{1D5E6}\u{1D5D8}\u{1D5E7}\u{1D5E7}\u{1D5DC}\u{1D5E1}\u{1D5DA}\u{1D5E6}";
var FEATURES = "\u{1D5D9}\u{1D5D8}\u{1D5D4}\u{1D5E7}\u{1D5E8}\u{1D5E5}\u{1D5D8}\u{1D5E6}";
var COLOR = "\u{1D5D6}\u{1D5E2}\u{1D5DF}\u{1D5E2}\u{1D5E5}";
var inputConfig = [
  { id: "src", type: "source", title: "\u{1D5E6}\u{1D5FC}\u{1D602}\u{1D5FF}\u{1D5F0}\u{1D5F2}", defval: "close", group: SETTINGS },
  { id: "sensitivity", type: "float", title: "\u{1D5E6}\u{1D5F2}\u{1D5FB}\u{1D600}\u{1D5F6}\u{1D601}\u{1D5F6}\u{1D603}\u{1D5F6}\u{1D601}\u{1D606}", defval: 4, min: 1, max: 10, step: 0.5, group: SETTINGS },
  { id: "madMultp", type: "float", title: "+ \u{1D5E0}\u{1D602}\u{1D5F9}\u{1D601}\u{1D5F6}\u{1D5FD}\u{1D5F9}\u{1D5F6}\u{1D5F2}\u{1D5FF}", defval: 1.65, min: 0.5, max: 5, step: 0.1, group: SETTINGS },
  { id: "madMultn", type: "float", title: "- \u{1D5E0}\u{1D602}\u{1D5F9}\u{1D601}\u{1D5F6}\u{1D5FD}\u{1D5F9}\u{1D5F6}\u{1D5F2}\u{1D5FF}", defval: 1, min: 0.5, max: 5, step: 0.1, group: SETTINGS },
  { id: "volLen", type: "int", title: "\u{1D5E1}\u{1D5FC}\u{1D5F6}\u{1D600}\u{1D5F2} \u{1D5DF}\u{1D5F2}\u{1D5FB}\u{1D5F4}\u{1D601}\u{1D5F5}", defval: 50, min: 5, max: 500, group: SETTINGS },
  { id: "showSignals", type: "bool", title: "\u{1D5E6}\u{1D5F5}\u{1D5FC}\u{1D604} \u{1D5E6}\u{1D5F6}\u{1D5F4}\u{1D5FB}\u{1D5EE}\u{1D5F9}\u{1D600}", defval: true, group: FEATURES },
  { id: "showBands", type: "bool", title: "\u{1D5E6}\u{1D5F5}\u{1D5FC}\u{1D604} \u{1D5D5}\u{1D5EE}\u{1D5FB}\u{1D5F1}\u{1D600}", defval: true, group: FEATURES },
  { id: "candleColor", type: "bool", title: "\u{1D5D6}\u{1D5EE}\u{1D5FB}\u{1D5F1}\u{1D5F9}\u{1D5F2} \u{1D5D6}\u{1D5FC}\u{1D5F9}\u{1D5FC}\u{1D5FF}\u{1D5F6}\u{1D5FB}\u{1D5F4}", defval: true, group: FEATURES },
  { id: "colMode", type: "string", title: "Custom Color Palette", defval: "Mystic", options: ["Classic", "Mystic", "Accented", "Royal"], group: COLOR, inline: "drop", display: "none" },
  { id: "cpyn", type: "bool", title: "Use Custom Palette", defval: true, group: COLOR, display: "none" },
  { id: "cpUpC", type: "color", title: "Custom Up", defval: "#00ff00", group: COLOR, inline: "Custom Palette", display: "none" },
  { id: "cpDnC", type: "color", title: "Custom Down", defval: "#ff0000", group: COLOR, inline: "Custom Palette", display: "none" }
];
var plotConfig = [
  { id: "plot0", title: "Kalman Baseline [Glow]", color: String(color.new(color.gray, 80)), lineWidth: 6 },
  { id: "plot1", title: "Kalman Baseline", color: color.gray, lineWidth: 2 },
  { id: "plot2", title: "Upper Band", color: String(color.new(color.gray, 70)), lineWidth: 1 },
  { id: "plot3", title: "Lower Band", color: String(color.new(color.gray, 70)), lineWidth: 1 }
];
var metadata = {
  title: "Kalman Flow | Lyro RS",
  shortTitle: "Kalman Flow | Lyro RS",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var PALETTES = {
  Classic: ["#00E676", "#880E4F"],
  Mystic: ["#30FDCF", "#E117B7"],
  Accented: ["#9618F7", "#FF0078"],
  Royal: ["#FFC107", "#673AB7"]
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const [upC, dnC] = cfg.cpyn ? [cfg.cpUpC, cfg.cpDnC] : PALETTES[cfg.colMode];
  const q = Math.pow(10, cfg.sensitivity / 2 - 6);
  const r = 1;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const sma = new WindowSma(cfg.volLen);
      const s = {
        sma,
        trend: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        fillColors: [],
        candles: [],
        flags: [[], [], []],
        times: [[], [], []],
        markers: [],
        steps: [sma],
        vars: { kfLevel: NaN, kfVeloc: 0, p11: 1, p12: 0, p21: 0, p22: 1, tr: 0 },
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers];
      s.series = [s.trend, s.plot0, s.plot1, s.plot2, s.plot3, s.fillColors, s.candles, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const src = value(b);
      if (isNaN(v.kfLevel)) {
        v.kfLevel = src;
      } else {
        const predLevel = v.kfLevel + v.kfVeloc;
        const predVeloc = v.kfVeloc;
        const p11p = v.p11 + v.p12 + v.p21 + v.p22 + q;
        const p12p = v.p12 + v.p22;
        const p21p = v.p21 + v.p22;
        const p22p = v.p22 + q;
        const sv = p11p + r;
        const k1 = p11p / sv;
        const k2 = p21p / sv;
        const innov = src - predLevel;
        v.kfLevel = predLevel + k1 * innov;
        v.kfVeloc = predVeloc + k2 * innov;
        v.p11 = (1 - k1) * p11p;
        v.p12 = (1 - k1) * p12p;
        v.p21 = p21p - k2 * p11p;
        v.p22 = p22p - k2 * p12p;
      }
      const level = v.kfLevel;
      const veloc = v.kfVeloc;
      const trackErr = s.sma.step(Math.abs(src - level));
      const upper = level + cfg.madMultp * trackErr;
      const lower = level - cfg.madMultn * trackErr;
      if (gt(b.close, upper) && gt(veloc, 0))
        v.tr = 1;
      else if (lt(b.close, lower) && lt(veloc, 0))
        v.tr = -1;
      const t = v.tr;
      s.trend[i] = t;
      const trendCol = t === 1 ? upC : t === -1 ? dnC : color.gray;
      const flipUp = i > 0 && t === 1 && s.trend[i - 1] !== 1;
      const flipDown = i > 0 && t === -1 && s.trend[i - 1] !== -1;
      if (cfg.showSignals && flipUp) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: upC,
          text: "\u{1D4DB}\u{1D4F8}\u{1D4F7}\u{1D4F0}",
          textColor: "#000000",
          size: "small"
        });
      }
      if (cfg.showSignals && flipDown) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: dnC,
          text: "\u{1D4E2}\u{1D4F1}\u{1D4F8}\u{1D4FB}\u{1D4FD}",
          textColor: "#000000",
          size: "small"
        });
      }
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: trendCol,
        wickColor: trendCol,
        borderColor: trendCol
      };
      s.plot0[i] = { time: b.time, value: level, color: String(color.new(trendCol, 80)) };
      s.plot1[i] = { time: b.time, value: level, color: trendCol };
      s.plot2[i] = { time: b.time, value: cfg.showBands ? upper : NaN, color: String(color.new(trendCol, 70)) };
      s.plot3[i] = { time: b.time, value: cfg.showBands ? lower : NaN, color: String(color.new(trendCol, 70)) };
      s.fillColors[i] = cfg.showBands ? String(color.new(trendCol, 92)) : "transparent";
      const flags = [flipUp, flipDown, flipUp || flipDown];
      for (let k = 0; k < 3; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(b.time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        // fill(pUp, pDn, color = showBands ? color.new(trendCol, 92) : na, title = "Band Fill")
        fills: [{
          plot1: "plot2",
          plot2: "plot3",
          options: { title: "Band Fill" },
          colors: s.fillColors.slice()
        }],
        markers: s.markers.slice(),
        plotCandles: { candlePlot: s.candles.slice() },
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
  { id: "alert0", title: "Bullish Trend Flip", message: "Kalman Flow | Lyro RS: Bullish trend flip on {{ticker}} ({{interval}})" },
  { id: "alert1", title: "Bearish Trend Flip", message: "Kalman Flow | Lyro RS: Bearish trend flip on {{ticker}} ({{interval}})" },
  { id: "alert2", title: "Any Trend Flip", message: "Kalman Flow | Lyro RS: Trend flip on {{ticker}} ({{interval}})" }
];
var KalmanFlowLyroRs = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  KalmanFlowLyroRs,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
