import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fibsync-dynamicfibsupport.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  n: 250,
  showDynamic: true,
  dynLookback: 200,
  swingLen: 10
};
var inputConfig = [
  { id: "n", type: "int", title: "Static Fib Period", defval: 250 },
  { id: "showDynamic", type: "bool", title: "Show Dynamic Fibonacci Levels", defval: true },
  { id: "dynLookback", type: "int", title: "Dynamic Fib Swing Search Window", defval: 200 },
  { id: "swingLen", type: "int", title: "Swing Strength (bars left/right)", defval: 10 }
];
var YELLOW = String(color.new(color.yellow, 0));
var RED = String(color.new(color.red, 0));
var BLUE = String(color.new(color.blue, 0));
var GREEN = String(color.new(color.green, 0));
var GRAY = String(color.new(color.gray, 0));
var WHITE = String(color.new(color.white, 0));
var YELLOW50 = String(color.new(color.yellow, 50));
var RED50 = String(color.new(color.red, 50));
var BLUE50 = String(color.new(color.blue, 50));
var GRAY50 = String(color.new(color.gray, 50));
var GREEN50 = String(color.new(color.green, 50));
var plotConfig = [
  { id: "plot0", title: "p1 0.236", color: YELLOW, lineWidth: 1 },
  { id: "plot1", title: "p2 0.382", color: RED, lineWidth: 1 },
  { id: "plot2", title: "p4 0.618", color: BLUE, lineWidth: 1 },
  { id: "plot3", title: "p5 0.786", color: GREEN, lineWidth: 1 },
  { id: "plot4", title: "p3 0.5", color: GRAY, lineWidth: 1, display: "none" },
  { id: "plot5", title: "Lowest", color: GREEN, lineWidth: 2, display: "none" },
  { id: "plot6", title: "Highest", color: RED, lineWidth: 2, display: "none" },
  { id: "plot7", title: "Close", color: WHITE, lineWidth: 1, display: "none" },
  { id: "plot8", title: "Dynamic 0.236", color: YELLOW50, lineWidth: 1, style: "linebr" },
  { id: "plot9", title: "Dynamic 0.382", color: RED50, lineWidth: 1, style: "linebr" },
  { id: "plot10", title: "Dynamic 0.618", color: BLUE50, lineWidth: 1, style: "linebr" },
  { id: "plot11", title: "Dynamic 0.5", color: GRAY50, lineWidth: 1, style: "linebr", display: "none" },
  { id: "plot12", title: "Dynamic 0.786", color: GREEN50, lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "FibSync - DynamicFibSupport",
  shortTitle: "FibSync - DynamicFibSupport",
  overlay: true
};
var eq = (a, b) => Math.abs(a - b) <= 1e-10;
var COLOURS = [YELLOW, RED, BLUE, GREEN, GRAY, GREEN, RED, WHITE, YELLOW50, RED50, BLUE50, GRAY50, GREEN50];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const sl = cfg.swingLen;
  return {
    init() {
      const hh = new WindowExtreme(false, cfg.n);
      const ll = new WindowExtreme(true, cfg.n);
      const winHigh = new WindowExtreme(false, sl * 2 + 1);
      const winLow = new WindowExtreme(true, sl * 2 + 1);
      const s = {
        hh,
        ll,
        winHigh,
        winLow,
        plots: COLOURS.map(() => []),
        steps: [hh, ll, winHigh, winLow],
        vars: { sh: NaN, slo: NaN },
        lists: [],
        series: []
      };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const hh = s.hh.step(b.high);
      const ll = s.ll.step(b.low);
      const wh = s.winHigh.step(b.high);
      const wl = s.winLow.step(b.low);
      const hBack = i - sl >= 0 ? bars[i - sl].high : NaN;
      const lBack = i - sl >= 0 ? bars[i - sl].low : NaN;
      v.sh = eq(hBack, wh) ? hBack : v.sh;
      v.slo = eq(lBack, wl) ? lBack : v.slo;
      const range = hh - ll;
      const p1 = ll + range * 0.236;
      const p2 = ll + range * 0.382;
      const p3 = ll + range * 0.5;
      const p4 = ll + range * 0.618;
      const p5 = ll + range * 0.786;
      const rsh = 0 <= cfg.dynLookback ? v.sh : NaN;
      const rsl = 0 <= cfg.dynLookback ? v.slo : NaN;
      let d236 = NaN;
      let d382 = NaN;
      let d500 = NaN;
      let d618 = NaN;
      let d786 = NaN;
      if (!isNaN(rsh) && !isNaN(rsl)) {
        const fibRange = rsh - rsl;
        d236 = rsl + fibRange * 0.236;
        d382 = rsl + fibRange * 0.382;
        d500 = rsl + fibRange * 0.5;
        d618 = rsl + fibRange * 0.618;
        d786 = rsl + fibRange * 0.786;
      }
      const dyn = (x) => cfg.showDynamic ? x : NaN;
      const P = s.plots;
      P[0][i] = { time: t, value: p1, color: COLOURS[0] };
      P[1][i] = { time: t, value: p2, color: COLOURS[1] };
      P[2][i] = { time: t, value: p4, color: COLOURS[2] };
      P[3][i] = { time: t, value: p5, color: COLOURS[3] };
      P[4][i] = { time: t, value: p3, color: COLOURS[4] };
      P[5][i] = { time: t, value: ll, color: COLOURS[5] };
      P[6][i] = { time: t, value: hh, color: COLOURS[6] };
      P[7][i] = { time: t, value: b.close, color: COLOURS[7] };
      P[8][i] = { time: t, value: dyn(d236), color: COLOURS[8] };
      P[9][i] = { time: t, value: dyn(d382), color: COLOURS[9] };
      P[10][i] = { time: t, value: dyn(d618), color: COLOURS[10] };
      P[11][i] = { time: t, value: dyn(d500), color: COLOURS[11] };
      P[12][i] = { time: t, value: dyn(d786), color: COLOURS[12] };
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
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
var FibsyncDynamicfibsupport = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  FibsyncDynamicfibsupport,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
