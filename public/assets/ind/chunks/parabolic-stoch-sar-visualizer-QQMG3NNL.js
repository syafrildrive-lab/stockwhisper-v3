import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/parabolic-stoch-sar-visualizer.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  stochLen: 14,
  upperThresh: 70,
  lowerThresh: 30,
  showSAR: true,
  accelStart: 0.02,
  accelStep: 0.1,
  accelMax: 0.2,
  minBarsGap: 1,
  minSARMove: 0,
  clrUptrend: String(color.new("#00c853", 66)),
  clrDowntrend: String(color.new("#d50000", 82))
};
var inputConfig = [
  { id: "stochLen", type: "int", title: "Stochastic Length", defval: 14, group: "Oscillator" },
  { id: "upperThresh", type: "int", title: "Upper Threshold", defval: 70, inline: "thresh" },
  { id: "lowerThresh", type: "int", title: "Lower Threshold", defval: 30, inline: "thresh" },
  { id: "showSAR", type: "bool", title: "Show SAR Dots", defval: true, group: "SAR Settings" },
  { id: "accelStart", type: "float", title: "Accel Start", defval: 0.02, step: 0.01, inline: "accel", group: "SAR Settings" },
  { id: "accelStep", type: "float", title: "Accel Increment", defval: 0.1, step: 0.01, inline: "accel", group: "SAR Settings" },
  { id: "accelMax", type: "float", title: "Accel Max", defval: 0.2, step: 0.01, inline: "accel", group: "SAR Settings" },
  { id: "minBarsGap", type: "int", title: "Min Bars Between Dots", defval: 1, min: 1 },
  { id: "minSARMove", type: "float", title: "Min SAR Move Between Dots", defval: 0 },
  { id: "clrUptrend", type: "color", title: "Uptrend Color", defval: defaultInputs.clrUptrend, inline: "clr" },
  { id: "clrDowntrend", type: "color", title: "Downtrend Color", defval: defaultInputs.clrDowntrend, inline: "clr" }
];
var plotConfig = [
  { id: "plot0", title: "Stoch %K Smooth", color: "#00c853", lineWidth: 3 },
  { id: "plot1", title: "Glow Upper", color: String(color.new("#00c853", 90)), lineWidth: 6 },
  { id: "plot2", title: "Glow Lower", color: String(color.new("#00c853", 90)), lineWidth: 6 },
  { id: "plot3", title: "Mid", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot4", title: "Stoch %K (Overbought Fill)", color: "#2962FF", lineWidth: 1 },
  { id: "plot5", title: "Stoch %K (Oversold Fill)", color: "#2962FF", lineWidth: 1 },
  { id: "plot6", title: "SAR Dot Glow1", color: String(color.new("#00c853", 66)), lineWidth: 4, style: "circles" },
  { id: "plot7", title: "SAR Dot Glow2", color: String(color.new("#00c853", 66)), lineWidth: 3, style: "circles" },
  { id: "plot8", title: "SAR Dot Main", color: String(color.new("#00c853", 66)), lineWidth: 1, style: "circles" }
];
var hlineConfig = [
  { id: "hline_upper", price: 70, title: "Upper Band", color: "#787B86", linestyle: "dashed" },
  { id: "hline_mid", price: 50, title: "Mid Band", color: String(color.new("#787B86", 50)), linestyle: "dashed" },
  { id: "hline_lower", price: 30, title: "Lower Band", color: "#787B86", linestyle: "dashed" }
];
var BAND_FILL = String(color.new("#c292571a", 90));
var OB_FILL = String(color.new(color.red, 80));
var OS_FILL = String(color.new(color.orange, 80));
var fillConfig = [
  { id: "fill_bands", plot1: "hline_upper", plot2: "hline_lower", color: BAND_FILL, title: "Background Fill" },
  { id: "fill_ob", plot1: "plot4", plot2: "plot3", color: OB_FILL, title: "Overbought Gradient" },
  { id: "fill_os", plot1: "plot3", plot2: "plot5", color: OS_FILL, title: "Oversold Gradient" }
];
var metadata = {
  title: "Parabolic Stoch SAR Visualizer",
  shortTitle: "Parabolic Stoch SAR Visualizer",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
function rgbOf(c) {
  return [color.r(c), color.g(c), color.b(c)];
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const [r1, g1, b1] = rgbOf(cfg.clrDowntrend);
  const [r2, g2, b2] = rgbOf(cfg.clrUptrend);
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const stoch = taStep.stoch(cfg.stochLen);
      const sma1 = new WindowSma(3);
      const sma2 = new WindowSma(3);
      const s = {
        stoch,
        sma1,
        sma2,
        plots: Array.from({ length: 9 }, () => []),
        steps: [stoch, sma1, sma2],
        vars: { sar: NaN, ep: NaN, af: cfg.accelStart, isUp: true, lastDotIdx: NaN, lastDotVal: NaN },
        lists: [],
        series: []
      };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const stoch = s.sma2.step(s.sma1.step(s.stoch.step(b.close, b.high, b.low)));
      const src = stoch;
      if (isNaN(v.sar)) {
        v.sar = src;
        v.ep = src;
        v.isUp = true;
        v.af = cfg.accelStart;
      } else if (v.isUp) {
        v.sar += v.af * (v.ep - v.sar);
        if (gt(src, v.ep)) {
          v.ep = src;
          v.af = min(v.af + cfg.accelStep, cfg.accelMax);
        }
        if (lt(src, v.sar)) {
          v.isUp = false;
          v.sar = src + 5;
          v.ep = src;
          v.af = cfg.accelStart;
        }
      } else {
        v.sar -= v.af * (v.sar - v.ep);
        if (lt(src, v.ep)) {
          v.ep = src;
          v.af = min(v.af + cfg.accelStep, cfg.accelMax);
        }
        if (gt(src, v.sar)) {
          v.isUp = true;
          v.sar = src - 5;
          v.ep = src;
          v.af = cfg.accelStart;
        }
      }
      v.sar = max(0, min(100, v.sar));
      const sarVal = v.sar;
      const sarUp = v.isUp;
      let canDraw = false;
      if (cfg.showSAR) {
        if (isNaN(v.lastDotIdx) || i - v.lastDotIdx >= cfg.minBarsGap) {
          if (isNaN(v.lastDotVal) || ge(Math.abs(sarVal - v.lastDotVal), cfg.minSARMove)) {
            canDraw = true;
            v.lastDotIdx = i;
            v.lastDotVal = sarVal;
          }
        }
      }
      const pct = min(1, max(0, (stoch - cfg.lowerThresh) / (cfg.upperThresh - cfg.lowerThresh)));
      const ch = (a, c) => Math.round(a + (c - a) * pct);
      const lineColor = String(color.rgb(ch(r1, r2), ch(g1, g2), ch(b1, b2)));
      const dotValue = !(cfg.showSAR && canDraw) ? NaN : fin(sarUp ? sarVal + 12 : sarVal - 12);
      const dotMain = sarUp ? cfg.clrUptrend : cfg.clrDowntrend;
      const dotShadow = String(color.new(dotMain, 20));
      const time = b.time;
      const P = s.plots;
      P[0][i] = { time, value: fin(stoch), color: lineColor };
      P[1][i] = { time, value: fin(stoch + 0.15), color: String(color.new(lineColor, 90)) };
      P[2][i] = { time, value: fin(stoch - 0.15), color: String(color.new(lineColor, 90)) };
      P[3][i] = { time, value: 50 };
      P[4][i] = { time, value: fin(stoch) };
      P[5][i] = { time, value: fin(stoch) };
      P[6][i] = { time, value: dotValue, color: dotShadow };
      P[7][i] = { time, value: dotValue, color: dotShadow };
      P[8][i] = { time, value: dotValue, color: dotMain };
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: [
          { value: cfg.upperThresh, options: { title: "Upper Band", color: "#787B86", linestyle: "dashed" } },
          { value: 50, options: { title: "Mid Band", color: String(color.new("#787B86", 50)), linestyle: "dashed" } },
          { value: cfg.lowerThresh, options: { title: "Lower Band", color: "#787B86", linestyle: "dashed" } }
        ],
        fills: [
          {
            plot1: "hline_upper",
            plot2: "hline_lower",
            options: { title: "Background Fill", color: BAND_FILL },
            colors: new Array(n).fill(BAND_FILL)
          },
          {
            plot1: "plot4",
            plot2: "plot3",
            options: { title: "Overbought Gradient", color: OB_FILL },
            colors: new Array(n).fill(OB_FILL)
          },
          {
            plot1: "plot3",
            plot2: "plot5",
            options: { title: "Oversold Gradient", color: OS_FILL },
            colors: new Array(n).fill(OS_FILL)
          }
        ]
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
var ParabolicStochSarVisualizer = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  ParabolicStochSarVisualizer,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
