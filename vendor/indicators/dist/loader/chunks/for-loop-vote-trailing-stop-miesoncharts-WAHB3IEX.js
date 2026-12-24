import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/for-loop-vote-trailing-stop-miesoncharts.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "hl2",
  a: 1,
  b: 70,
  thrUp: 0.6,
  thrDn: -0.2,
  atrLen: 14,
  atrK: 1.75
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "hl2" },
  { id: "a", type: "int", title: "Min Horizon (bars)", defval: 1, min: 1 },
  { id: "b", type: "int", title: "Max Horizon (bars)", defval: 70, min: 5 },
  { id: "thrUp", type: "float", title: "Long Threshold", defval: 0.6, min: 0, max: 1, step: 0.05 },
  { id: "thrDn", type: "float", title: "Short Threshold", defval: -0.2, min: -1, max: 0, step: 0.05 },
  { id: "atrLen", type: "int", title: "ATR Length (stop offset)", defval: 14, min: 1 },
  { id: "atrK", type: "float", title: "ATR Multiplier", defval: 1.75, min: 0.5, step: 0.25 }
];
var UP_COLOR = String(color.new(color.rgb(0, 255, 21), 0));
var DN_COLOR = String(color.new(color.rgb(255, 0, 0), 0));
var plotConfig = [
  { id: "plot0", title: "Vote Stop", color: UP_COLOR, lineWidth: 2, style: "linebr" }
];
var metadata = {
  title: "For-Loop Vote Trailing Stop | Mies",
  shortTitle: "For-Loop Vote Trailing Stop | Mies",
  overlay: true
};
var EPS = 1e-10;
var gt = (x, y) => x - y > EPS;
var ge = (x, y) => !isNaN(x) && !isNaN(y) && !(y - x > EPS);
var le = (x, y) => !isNaN(x) && !isNaN(y) && !(x - y > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const source = barSource(cfg.src);
  const step = cfg.a <= cfg.b ? 1 : -1;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const atr = taStep.atr(cfg.atrLen);
      const s = {
        atr,
        src: [],
        plot0: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [atr],
        vars: { dir: 0, stop: NaN, prevDir: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.src, s.plot0, ...s.flags];
      return s;
    },
    bar(s, k, bars) {
      const v = s.vars;
      const bar = bars[k];
      const src = s.src;
      src[k] = source(bar);
      const atr = s.atr.step(bar.high, bar.low, bar.close);
      let score = 0;
      for (let i = cfg.a; step > 0 ? i <= cfg.b : i >= cfg.b; i += step) {
        const past = k - i >= 0 ? src[k - i] : NaN;
        score += gt(src[k], past) ? 1 : -1;
      }
      score /= cfg.b - cfg.a + 1;
      const atrOff = cfg.atrK * atr;
      const longSig = ge(score, cfg.thrUp);
      const shortSig = le(score, cfg.thrDn);
      if (longSig && v.dir !== 1) {
        v.dir = 1;
        v.stop = src[k] - atrOff;
      } else if (shortSig && v.dir !== -1) {
        v.dir = -1;
        v.stop = src[k] + atrOff;
      } else if (v.dir === 1) {
        v.stop = Math.max(v.stop, src[k] - atrOff);
      } else if (v.dir === -1) {
        v.stop = Math.min(v.stop, src[k] + atrOff);
      }
      const dir = v.dir;
      const isUp = dir === 1;
      s.plot0[k] = { time: bar.time, value: Number.isFinite(v.stop) ? v.stop : NaN, color: isUp ? UP_COLOR : DN_COLOR };
      const flipUp = dir === 1 && !isNaN(v.prevDir) && v.prevDir !== 1;
      const flipDn = dir === -1 && !isNaN(v.prevDir) && v.prevDir !== -1;
      if (flipUp) {
        s.markers.push({ time: bar.time, position: "belowBar", shape: "triangleUp", color: UP_COLOR, size: "small" });
      }
      if (flipDn) {
        s.markers.push({ time: bar.time, position: "aboveBar", shape: "triangleDown", color: DN_COLOR, size: "small" });
      }
      s.flags[0][k] = flipUp;
      s.flags[1][k] = flipDn;
      if (flipUp)
        s.times[0].push(bar.time);
      if (flipDn)
        s.times[1].push(bar.time);
      v.prevDir = dir;
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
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
  { id: "alert0", title: "Vote Stop Long", message: "Multi-horizon vote crossed long threshold" },
  { id: "alert1", title: "Vote Stop Short", message: "Multi-horizon vote crossed short threshold" }
];
var ForLoopVoteTrailingStopMiesoncharts = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ForLoopVoteTrailingStopMiesoncharts,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
