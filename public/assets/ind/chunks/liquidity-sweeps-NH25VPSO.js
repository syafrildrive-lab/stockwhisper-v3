import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/liquidity-sweeps.ts
var defaultInputs = {
  term: "Long Term"
};
var inputConfig = [
  {
    id: "term",
    type: "string",
    title: "Detection",
    defval: "Long Term",
    options: ["Short Term", "Intermediate Term", "Long Term"]
  }
];
var plotConfig = [];
var metadata = {
  title: "Liquidity Sweeps [LuxAlgo]",
  shortTitle: "LiqSweeps",
  overlay: true
};
var copySwings = (id) => id.map((v) => v.map((w) => ({ y: w.y, x: w.x })));
var copyLevels = (p) => p.map((l) => ({ prc: l.prc, bix: l.bix, mit: l.mit, wic: l.wic }));
function study(inputs) {
  const { term } = { ...defaultInputs, ...inputs };
  const depth = term === "Short Term" ? 1 : term === "Intermediate Term" ? 2 : 3;
  const colBl = "#089981";
  const colBlS = "rgba(8,153,129,0.5)";
  const colBr = "#f23645";
  const colBrS = "rgba(242,54,69,0.5)";
  function detect(id, mode) {
    let swingLevel = null;
    for (let i = 0; i < depth; i++) {
      const v = id[i];
      if (v.length === 3) {
        let pivot;
        if (mode === "bull") {
          pivot = Math.max(v[0].y, v[1].y, v[2].y);
        } else {
          pivot = Math.min(v[0].y, v[1].y, v[2].y);
        }
        if (pivot === v[1].y) {
          if (i < depth - 1) {
            id[i + 1].unshift({ y: v[1].y, x: v[1].x });
            if (id[i + 1].length > 3) {
              id[i + 1].pop();
            }
          } else {
            swingLevel = { y: v[1].y, x: v[1].x };
          }
          v.pop();
          v.pop();
        }
      }
    }
    return swingLevel;
  }
  return {
    init() {
      const fh = [];
      const fl = [];
      for (let d = 0; d < depth; d++) {
        fh.push([]);
        fl.push([]);
      }
      const s = {
        lines: [],
        boxes: [],
        steps: [],
        vars: { fh, fl, pivH: [], pivL: [] },
        lists: [],
        series: []
      };
      s.lists = [s.lines, s.boxes];
      return s;
    },
    copyVars: (v) => ({ fh: copySwings(v.fh), fl: copySwings(v.fl), pivH: copyLevels(v.pivH), pivL: copyLevels(v.pivL) }),
    bar(s, i, bars) {
      const bar = bars[i];
      const { fh, fl, pivH, pivL } = s.vars;
      const { lines, boxes } = s;
      fh[0].unshift({ y: bar.high, x: i });
      fl[0].unshift({ y: bar.low, x: i });
      if (fh[0].length > 3)
        fh[0].pop();
      if (fl[0].length > 3)
        fl[0].pop();
      const top = detect(fh, "bull");
      const btm = detect(fl, "bear");
      if (top !== null && top.y > 0) {
        if (pivH.length === 0 || pivH[0].prc !== top.y || pivH[0].bix !== top.x) {
          pivH.unshift({ prc: top.y, bix: top.x, mit: false, wic: false });
        }
      }
      if (btm !== null && btm.y > 0) {
        if (pivL.length === 0 || pivL[0].prc !== btm.y || pivL[0].bix !== btm.x) {
          pivL.unshift({ prc: btm.y, bix: btm.x, mit: false, wic: false });
        }
      }
      for (let j = pivH.length - 1; j >= 0; j--) {
        const lev = pivH[j];
        if (!lev.mit) {
          if (bar.close > lev.prc) {
            lev.mit = true;
          }
          if (!lev.wic) {
            if (bar.high > lev.prc && bar.close < lev.prc) {
              lines.push({
                time1: bars[lev.bix].time,
                price1: lev.prc,
                time2: bar.time,
                price2: lev.prc,
                color: colBr,
                width: 1,
                style: "solid"
              });
              boxes.push({ bar: i, time1: bars[Math.max(0, i - 1)].time, price1: bar.high, price2: lev.prc, bgColor: colBrS });
              lev.wic = true;
            }
          }
        }
        if (i - lev.bix > 2e3 || lev.mit) {
          pivH.splice(j, 1);
        }
      }
      for (let j = pivL.length - 1; j >= 0; j--) {
        const lev = pivL[j];
        if (!lev.mit) {
          if (bar.close < lev.prc) {
            lev.mit = true;
          }
          if (!lev.wic) {
            if (bar.low < lev.prc && bar.close > lev.prc) {
              lines.push({
                time1: bars[lev.bix].time,
                price1: lev.prc,
                time2: bar.time,
                price2: lev.prc,
                color: colBl,
                width: 1,
                style: "solid"
              });
              boxes.push({ bar: i, time1: bars[Math.max(0, i - 1)].time, price1: lev.prc, price2: bar.low, bgColor: colBlS });
              lev.wic = true;
            }
          }
        }
        if (i - lev.bix > 2e3 || lev.mit) {
          pivL.splice(j, 1);
        }
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines: s.lines.slice(),
        // the right edge of a box: the bar after the sweep (the last bar for a sweep on it)
        boxes: s.boxes.map((b) => ({
          time1: b.time1,
          price1: b.price1,
          time2: bars[Math.min(n - 1, b.bar + 1)].time,
          price2: b.price2,
          bgColor: b.bgColor,
          borderColor: "transparent"
        }))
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
var LiquiditySweeps = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  LiquiditySweeps,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
