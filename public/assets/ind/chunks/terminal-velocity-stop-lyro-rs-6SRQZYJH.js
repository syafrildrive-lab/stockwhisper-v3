import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/terminal-velocity-stop-lyro-rs.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  atrLen: 14,
  mult: 3,
  multm: 3,
  vmax: 0.3,
  colMode: "Mystic",
  useCustomPalette: false,
  customUpColor: "#00ff00",
  customDownColor: "#ff0000"
};
var inputConfig = [
  { id: "atrLen", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "mult", type: "float", title: "+ Multiplier", defval: 3, min: 0.5, step: 0.25 },
  { id: "multm", type: "float", title: "- Multiplier", defval: 3, min: 0.5, step: 0.25 },
  { id: "vmax", type: "float", title: "Terminal Velocity", defval: 0.3, min: 0.05, max: 2, step: 0.05 },
  { id: "colMode", type: "string", title: "Custom Color Palette", defval: "Mystic", options: ["Classic", "Mystic", "Accented", "Royal"] },
  { id: "useCustomPalette", type: "bool", title: "Use Custom Palette", defval: false },
  { id: "customUpColor", type: "color", title: "Custom Up", defval: "#00ff00" },
  { id: "customDownColor", type: "color", title: "Custom Down", defval: "#ff0000" }
];
var PALETTES = {
  Classic: ["#00E676", "#880E4F"],
  Mystic: ["#30FDCF", "#E117B7"],
  Accented: ["#9618F7", "#FF0078"],
  Royal: ["#FFC107", "#673AB7"]
};
var plotConfig = [
  { id: "plot0", title: "Bull Stop [Glow]", color: String(color.new("#30FDCF", 80)), lineWidth: 6, style: "linebr" },
  { id: "plot1", title: "Bull Stop", color: "#30FDCF", lineWidth: 2, style: "linebr" },
  { id: "plot2", title: "Bear Stop [Glow]", color: String(color.new("#E117B7", 80)), lineWidth: 6, style: "linebr" },
  { id: "plot3", title: "Bear Stop", color: "#E117B7", lineWidth: 2, style: "linebr" },
  { id: "plot4", title: "Stop Anchor", color: "transparent", lineWidth: 1 },
  { id: "plot5", title: "Price Anchor", color: "transparent", lineWidth: 1 },
  { id: "plot6", title: "Flip Dot", color: "#30FDCF", lineWidth: 4, style: "circles" }
];
var metadata = {
  title: "Terminal Velocity Stop | Lyro RS",
  shortTitle: "TVS | Lyro RS",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let [upC, dnC] = PALETTES[cfg.colMode] ?? ["transparent", "transparent"];
  if (cfg.useCustomPalette) {
    upC = cfg.customUpColor;
    dnC = cfg.customDownColor;
  }
  const upGlow = String(color.new(upC, 80));
  const dnGlow = String(color.new(dnC, 80));
  const up90 = String(color.new(upC, 90));
  const up50 = String(color.new(upC, 50));
  const dn90 = String(color.new(dnC, 90));
  const dn50 = String(color.new(dnC, 50));
  const upDot = String(color.new(upC, 0));
  const dnDot = String(color.new(dnC, 0));
  return {
    init() {
      const atr = taStep.atr(cfg.atrLen);
      const s = {
        atr,
        plots: Array.from({ length: 7 }, () => []),
        topValue: [],
        bottomValue: [],
        topColor: [],
        bottomColor: [],
        candles: [],
        flags: [[], []],
        times: [[], []],
        steps: [atr],
        vars: { stop: NaN, dir: 1 },
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [...s.plots, s.topValue, s.bottomValue, s.topColor, s.bottomColor, s.candles, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const close = b.close;
      const a = s.atr.step(b.high, b.low, close);
      const prevDir = v.dir;
      const target = v.dir === 1 ? close - cfg.mult * a : close + cfg.multm * a;
      if (isNaN(v.stop)) {
        v.stop = target;
      } else {
        const step = Math.max(Math.min(target - v.stop, cfg.vmax * a), -cfg.vmax * a);
        if (v.dir === 1) {
          v.stop = Math.max(v.stop, v.stop + step);
          if (lt(close, v.stop)) {
            v.dir = -1;
            v.stop = close + cfg.multm * a;
          }
        } else {
          v.stop = Math.min(v.stop, v.stop + step);
          if (gt(close, v.stop)) {
            v.dir = 1;
            v.stop = close - cfg.mult * a;
          }
        }
      }
      const stop = v.stop;
      const dir = v.dir;
      const flipUp = dir === 1 && i > 0 && prevDir === -1;
      const flipDown = dir === -1 && i > 0 && prevDir === 1;
      const css = dir === 1 ? upC : dnC;
      const bull = dir === 1 && !flipUp ? stop : NaN;
      const bear = dir === -1 && !flipDown ? stop : NaN;
      const p = s.plots;
      p[0][i] = { time: t, value: bull, color: upGlow };
      p[1][i] = { time: t, value: bull, color: upC };
      p[2][i] = { time: t, value: bear, color: dnGlow };
      p[3][i] = { time: t, value: bear, color: dnC };
      p[4][i] = { time: t, value: stop };
      p[5][i] = { time: t, value: close };
      p[6][i] = { time: t, value: flipUp || flipDown ? stop : NaN, color: dir === 1 ? upDot : dnDot };
      const up = dir === 1;
      s.topValue[i] = up ? stop : close;
      s.bottomValue[i] = up ? close : stop;
      s.topColor[i] = up ? up90 : dn50;
      s.bottomColor[i] = up ? up50 : dn90;
      s.candles[i] = {
        time: t,
        open: b.open,
        high: b.high,
        low: b.low,
        close,
        color: css,
        wickColor: css,
        borderColor: css
      };
      s.flags[0][i] = flipUp;
      s.flags[1][i] = flipDown;
      if (flipUp)
        s.times[0].push(t);
      if (flipDown)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const [plot0, plot1, plot2, plot3, plot4, plot5, plot6] = s.plots.map((x) => x.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3, plot4, plot5, plot6 },
        fills: [{
          plot1: "plot4",
          plot2: "plot5",
          gradient: {
            topValue: s.topValue.slice(),
            bottomValue: s.bottomValue.slice(),
            topColor: s.topColor.slice(),
            bottomColor: s.bottomColor.slice()
          }
        }],
        markers: [],
        plotCandles: { candles: s.candles.slice() },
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
  { id: "alert0", title: "Bullish Flip", message: "TVS | Lyro RS: Bullish stop flip on {{ticker}} ({{interval}})" },
  { id: "alert1", title: "Bearish Flip", message: "TVS | Lyro RS: Bearish stop flip on {{ticker}} ({{interval}})" }
];
var TerminalVelocityStopLyroRs = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TerminalVelocityStopLyroRs,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
