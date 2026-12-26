import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/renko-mod.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  bricksize: 5e-4
};
var inputConfig = [
  { id: "bricksize", type: "float", title: "Brick Size:", defval: 5e-4 }
];
var plotConfig = [
  { id: "plot0", title: "Renko Open", color: color.green, lineWidth: 3, style: "cross" },
  { id: "plot1", title: "Renko Close", color: color.gray, lineWidth: 2, style: "circles" }
];
var metadata = {
  title: "Renko Mod",
  shortTitle: "Rm",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var nz = (x) => isNaN(x) ? 0 : x;
var rc = (d) => d === 1 ? color.green : d === -1 ? color.maroon : "transparent";
function study(inputs) {
  const { bricksize } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        plot0: [],
        plot1: [],
        steps: [],
        vars: { ropen: NaN, rclose: NaN, direction: NaN },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const { close, high, low, time } = bars[i];
      const v = s.vars;
      const propen = nz(v.ropen);
      const up = propen + bricksize;
      const down = propen - bricksize;
      const ropen = gt(close, up) || gt(high, up) ? up : lt(close, down) || lt(low, down) ? down : propen;
      const prevClose = nz(v.rclose);
      const prevDir = nz(v.direction);
      const rclose = gt(ropen, propen) ? ropen - bricksize : lt(ropen, propen) ? ropen + bricksize : prevClose;
      const direction = gt(ropen, propen) ? 1 : lt(ropen, propen) ? -1 : prevDir;
      v.ropen = ropen;
      v.rclose = rclose;
      v.direction = direction;
      s.plot0[i] = { time, value: ropen, color: rc(direction) };
      s.plot1[i] = { time, value: rclose, color: color.gray };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() }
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
var RenkoMod = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RenkoMod,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
