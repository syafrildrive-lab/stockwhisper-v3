import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volvol.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 5
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 5 }
];
var plotConfig = [
  { id: "plot0", title: "Direction", color: String(color.rgb(62, 228, 98, 92)), lineWidth: 1, style: "area" },
  { id: "plot1", title: "Intensity", color: String(color.rgb(33, 243, 233)), lineWidth: 1 },
  { id: "plot2", title: "Momentum", color: String(color.rgb(225, 29, 247, 19)), lineWidth: 1 }
];
var metadata = {
  title: "VolVol",
  shortTitle: "VolVol",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.length;
  const half = len / 2;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const posCol = String(color.rgb(62, 228, 98, 92));
  const negCol = String(color.rgb(228, 62, 68, 92));
  return {
    init() {
      const s = {
        emaC: taStep.ema(len),
        sdC: new WindowStdev(len),
        dir1: new WindowSma(len),
        dir2: new WindowSma(len),
        emaS: taStep.ema(len),
        sdS: new WindowStdev(len),
        int1: taStep.ema(half),
        int2: taStep.ema(half),
        mom: taStep.ema(half),
        direction: [],
        sum: [],
        bullEntry: [],
        bearEntry: [],
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.emaC, s.sdC, s.dir1, s.dir2, s.emaS, s.sdS, s.int1, s.int2, s.mom];
      s.lists = [s.markers];
      s.series = [s.direction, s.sum, s.bullEntry, s.bearEntry, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const emaC = s.emaC.step(b.close);
      const sdC = s.sdC.step(b.close);
      const rawDirection = 100 * (b.close - emaC) / sdC;
      const direction = s.dir2.step(s.dir1.step(rawDirection));
      s.direction[i] = direction;
      const source = gt(direction, 0) ? b.low : b.high;
      const emaS = s.emaS.step(source);
      const sdS = s.sdS.step(source);
      const rawIntensity = 100 * (source - emaS) / sdS;
      const intensity = s.int2.step(s.int1.step(rawIntensity));
      let bull = 0;
      let bear = 0;
      for (let k = 0; k <= len - 1; k++) {
        const c0 = i - k >= 0 ? bars[i - k].close : NaN;
        const c1 = i - k - 1 >= 0 ? bars[i - k - 1].close : NaN;
        const vol = i - k >= 0 ? bars[i - k].volume ?? NaN : NaN;
        if (gt(c0, c1))
          bull += vol * (len - k) * (len - k);
        else
          bear += vol * (len - k) * (len - k);
      }
      const rawMomentum = 100 * (bull - bear) / (bull + bear);
      const momentum = s.mom.step(rawMomentum);
      s.plot0[i] = { time: t, value: fin(direction), color: gt(direction, 0) ? posCol : negCol };
      s.plot1[i] = { time: t, value: fin(intensity) };
      s.plot2[i] = { time: t, value: fin(eq(momentum, 0) ? intensity : momentum) };
      const sum = intensity + momentum;
      s.sum[i] = sum;
      const sum1 = i >= 1 ? s.sum[i - 1] : NaN;
      const dir1 = i >= 1 ? s.direction[i - 1] : NaN;
      const bullSpike = gt(sum, 50);
      const bearSpike = lt(sum, -50);
      const bullSpike1 = gt(sum1, 50);
      const bearSpike1 = lt(sum1, -50);
      const bullEntry = gt(sum, sum1) && (gt(direction, dir1) || bullSpike);
      const bearEntry = lt(sum, sum1) && (lt(direction, dir1) || bearSpike);
      s.bullEntry[i] = bullEntry;
      s.bearEntry[i] = bearEntry;
      const bullEntry1 = i >= 1 && s.bullEntry[i - 1];
      const bearEntry1 = i >= 1 && s.bearEntry[i - 1];
      const markers = s.markers;
      const up = gt(direction, 0);
      const down = lt(direction, 0);
      if (up && bearSpike && !bearSpike1) {
        markers.push({ time: t, position: "belowBar", shape: "square", color: color.red, forceOverlay: true });
      }
      if (down && bullSpike && !bullSpike1) {
        markers.push({ time: t, position: "aboveBar", shape: "square", color: color.green, forceOverlay: true });
      }
      if (up && (bearSpike1 && !bearSpike || lt(intensity, 0) && gt(momentum, 0))) {
        markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: color.green, forceOverlay: true });
      }
      if (down && (bullSpike1 && !bullSpike || gt(intensity, 0) && lt(momentum, 0))) {
        markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: color.red, forceOverlay: true });
      }
      if (bullEntry && !bullEntry1) {
        markers.push({ time: t, position: "belowBar", shape: "circle", color: color.green, forceOverlay: true });
      }
      if (bearEntry && !bearEntry1) {
        markers.push({ time: t, position: "aboveBar", shape: "circle", color: color.red, forceOverlay: true });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        markers: s.markers.slice()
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
var VolVol = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolVol,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
