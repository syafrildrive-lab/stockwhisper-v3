import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/aegis-prime-flow.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 14,
  smooth: 3,
  src: "hlc3"
};
var G_LOGIC = "Core Technical Logic Settings (\uD575\uC2EC \uC5F0\uC0B0 \uC54C\uACE0\uB9AC\uC998 \uC124\uC815)";
var inputConfig = [
  { id: "len", type: "int", title: "Oscillator Calculation Period (\uC624\uC2E4\uB808\uC774\uD130 \uC5F0\uC0B0 \uC8FC\uAE30)", defval: 14, min: 1, group: G_LOGIC },
  { id: "smooth", type: "int", title: "Signal Smoothness Length (\uC2DC\uADF8\uB110 \uD3C9\uD65C\uD654 \uC8FC\uAE30)", defval: 3, min: 1, group: G_LOGIC },
  { id: "src", type: "source", title: "Source Data Price (\uAE30\uC900 \uB370\uC774\uD130 \uC18C\uC2A4)", defval: "hlc3", group: G_LOGIC }
];
var TEAL = "#00ffbb";
var RED = "#ff3a2d";
var BG_TEAL = String(color.new(TEAL, 80));
var BG_RED = String(color.new(RED, 80));
var TEAL_50 = String(color.new(TEAL, 50));
var RED_50 = String(color.new(RED, 50));
var GRAY_80 = String(color.new(color.gray, 80));
var GUIDE = String(color.new(color.white, 80));
var ZERO_LINE = String(color.new(color.white, 90));
var plotConfig = [
  // plot(mf, color = na) / plot(0, color = na): fill anchors, not drawn
  { id: "plot0", title: "Money Flow Line", color: "transparent", lineWidth: 1 },
  { id: "plot1", title: "Zero Base Plot", color: "transparent", lineWidth: 1 },
  { id: "plot2", title: "Upper Power Bar Track", color: TEAL, lineWidth: 4, style: "linebr" },
  { id: "plot3", title: "Lower Power Bar Track", color: RED, lineWidth: 4, style: "linebr" },
  { id: "plot4", title: "Main Flow Oscillator", color: TEAL, lineWidth: 2 }
];
var hlineConfig = [
  { id: "hline_ob", price: 60, title: "Overbought Boundary", color: GUIDE, linestyle: "dashed" },
  { id: "hline_os", price: -60, title: "Oversold Boundary", color: GUIDE, linestyle: "dashed" },
  { id: "hline_zero", price: 0, title: "Quantum Zero Line", color: ZERO_LINE, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_mf", plot1: "plot0", plot2: "plot1", color: BG_TEAL, title: "Money Flow Cloud Layer" }
];
var metadata = {
  title: "Aegis Prime Flow [wjdtks255]",
  shortTitle: "Aegis_Flow+",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        esa: taStep.ema(cfg.len),
        dEma: taStep.ema(cfg.len),
        tciEma: taStep.ema(cfg.smooth),
        wt2Sma: new WindowSma(4),
        mfSma: new WindowSma(10),
        crosses: [taStep.crossunder(), taStep.crossover(), taStep.crossover(), taStep.crossunder()],
        plots: [[], [], [], [], []],
        fillColors: [],
        markers: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.esa, s.dEma, s.tciEma, s.wt2Sma, s.mfSma, ...s.crosses];
      s.lists = [s.markers, ...s.times];
      s.series = [...s.plots, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const ap = value(bars[i]);
      const esa = s.esa.step(ap);
      const d = s.dEma.step(Math.abs(ap - esa));
      const ci = (ap - esa) / (0.015 * d);
      const v = s.tciEma.step(ci);
      const wt2 = s.wt2Sma.step(v);
      const mf = s.mfSma.step(v);
      const isOs = s.crosses[0].step(v, -60);
      const isOb = s.crosses[1].step(v, 60);
      const crossUp = s.crosses[2].step(v, wt2);
      const crossDown = s.crosses[3].step(v, wt2);
      const p = s.plots;
      p[0][i] = { time: t, value: Number.isFinite(mf) ? mf : NaN, color: "transparent" };
      p[1][i] = { time: t, value: 0, color: "transparent" };
      s.fillColors[i] = gt(mf, 0) ? BG_TEAL : BG_RED;
      const top = gt(v, 0) ? gt(v, 60) ? TEAL : TEAL_50 : GRAY_80;
      const bot = lt(v, 0) ? lt(v, -60) ? RED : RED_50 : GRAY_80;
      p[2][i] = { time: t, value: 90, color: top };
      p[3][i] = { time: t, value: -90, color: bot };
      p[4][i] = { time: t, value: Number.isFinite(v) ? v : NaN, color: gt(v, wt2) ? TEAL : RED };
      if (isOs) {
        s.markers.push({
          time: t,
          position: "bottom",
          shape: "labelUp",
          color: color.orange,
          text: "OS",
          textColor: color.black,
          size: "tiny"
        });
      }
      if (isOb) {
        s.markers.push({
          time: t,
          position: "top",
          shape: "labelDown",
          color: color.orange,
          text: "OB",
          textColor: color.black,
          size: "tiny"
        });
      }
      const buy = crossUp && lt(v, -50);
      const sell = crossDown && gt(v, 50);
      if (buy) {
        s.markers.push({ time: t, position: "bottom", shape: "triangleUp", color: TEAL, size: "small" });
      }
      if (sell) {
        s.markers.push({ time: t, position: "top", shape: "triangleDown", color: RED, size: "small" });
      }
      const flags = [buy, sell, isOs, isOb];
      for (let k = 0; k < 4; k++) {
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
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
        hlines: [
          { value: 60, options: { title: "Overbought Boundary", color: GUIDE, linestyle: "dashed" } },
          { value: -60, options: { title: "Oversold Boundary", color: GUIDE, linestyle: "dashed" } },
          { value: 0, options: { title: "Quantum Zero Line", color: ZERO_LINE, linestyle: "dashed" } }
        ],
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Money Flow Cloud Layer" }, colors: s.fillColors.slice() }
        ],
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Bullish Reversal (\uAC15\uB825 \uB9E4\uC218 \uBC18\uC804)", message: "[Prime Flow] Bullish Reversal Signal Triggered! Capital Inflow Starting. Price: {{close}}" },
  { id: "alert1", title: "Bearish Reversal (\uAC15\uB825 \uB9E4\uB3C4 \uBC18\uC804)", message: "[Prime Flow] Bearish Reversal Signal Triggered! Capital Outflow Starting. Price: {{close}}" },
  { id: "alert2", title: "Oversold Entrance (\uACFC\uB9E4\uB3C4 \uC9C4\uC785)", message: "[Prime Flow] Market Entered Oversold Zone. Watch for Reversal. Price: {{close}}" },
  { id: "alert3", title: "Overbought Entrance (\uACFC\uB9E4\uC218 \uC9C4\uC785)", message: "[Prime Flow] Market Entered Overbought Zone. Watch for Correction. Price: {{close}}" }
];
var AegisPrimeFlow = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig,
  alertConditions
};
export {
  AegisPrimeFlow,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
