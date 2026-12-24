import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/williams-fractals.ts
var defaultInputs = {
  n: 2
};
var inputConfig = [
  { id: "n", type: "int", title: "Periods", defval: 2, min: 2 }
];
var plotConfig = [];
var outputs = [
  { kind: "shape", id: "downFractal", title: "Shapes" },
  { kind: "shape", id: "upFractal", title: "Shapes" }
];
var metadata = {
  title: "Williams Fractals",
  shortTitle: "Fractals",
  overlay: true
};
function study(inputs) {
  const { n } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { markers: [], downCond: [], upCond: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      s.series = [s.downCond, s.upCond];
      return s;
    },
    bar(s, t, bars) {
      let up = false;
      let down = false;
      if (t >= n) {
        const c = t - n;
        {
          let downFrontier = true;
          for (let i = 1; i <= n; i++) {
            if (c + i > t || bars[c + i].high >= bars[c].high) {
              downFrontier = false;
              break;
            }
          }
          if (downFrontier) {
            let frontier0 = true;
            for (let i = 1; i <= n; i++) {
              if (c - i < 0 || bars[c - i].high >= bars[c].high) {
                frontier0 = false;
                break;
              }
            }
            let frontier1 = c - 1 >= 0 && bars[c - 1].high <= bars[c].high;
            if (frontier1) {
              for (let i = 1; i <= n; i++) {
                if (c - 1 - i < 0 || bars[c - 1 - i].high >= bars[c].high) {
                  frontier1 = false;
                  break;
                }
              }
            }
            let frontier2 = c - 1 >= 0 && bars[c - 1].high <= bars[c].high && c - 2 >= 0 && bars[c - 2].high <= bars[c].high;
            if (frontier2) {
              for (let i = 1; i <= n; i++) {
                if (c - 2 - i < 0 || bars[c - 2 - i].high >= bars[c].high) {
                  frontier2 = false;
                  break;
                }
              }
            }
            let frontier3 = c - 1 >= 0 && bars[c - 1].high <= bars[c].high && c - 2 >= 0 && bars[c - 2].high <= bars[c].high && c - 3 >= 0 && bars[c - 3].high <= bars[c].high;
            if (frontier3) {
              for (let i = 1; i <= n; i++) {
                if (c - 3 - i < 0 || bars[c - 3 - i].high >= bars[c].high) {
                  frontier3 = false;
                  break;
                }
              }
            }
            let frontier4 = c - 1 >= 0 && bars[c - 1].high <= bars[c].high && c - 2 >= 0 && bars[c - 2].high <= bars[c].high && c - 3 >= 0 && bars[c - 3].high <= bars[c].high && c - 4 >= 0 && bars[c - 4].high <= bars[c].high;
            if (frontier4) {
              for (let i = 1; i <= n; i++) {
                if (c - 4 - i < 0 || bars[c - 4 - i].high >= bars[c].high) {
                  frontier4 = false;
                  break;
                }
              }
            }
            if (frontier0 || frontier1 || frontier2 || frontier3 || frontier4) {
              up = true;
            }
          }
        }
        {
          let downFrontier = true;
          for (let i = 1; i <= n; i++) {
            if (c + i > t || bars[c + i].low <= bars[c].low) {
              downFrontier = false;
              break;
            }
          }
          if (downFrontier) {
            let frontier0 = true;
            for (let i = 1; i <= n; i++) {
              if (c - i < 0 || bars[c - i].low <= bars[c].low) {
                frontier0 = false;
                break;
              }
            }
            let frontier1 = c - 1 >= 0 && bars[c - 1].low >= bars[c].low;
            if (frontier1) {
              for (let i = 1; i <= n; i++) {
                if (c - 1 - i < 0 || bars[c - 1 - i].low <= bars[c].low) {
                  frontier1 = false;
                  break;
                }
              }
            }
            let frontier2 = c - 1 >= 0 && bars[c - 1].low >= bars[c].low && c - 2 >= 0 && bars[c - 2].low >= bars[c].low;
            if (frontier2) {
              for (let i = 1; i <= n; i++) {
                if (c - 2 - i < 0 || bars[c - 2 - i].low <= bars[c].low) {
                  frontier2 = false;
                  break;
                }
              }
            }
            let frontier3 = c - 1 >= 0 && bars[c - 1].low >= bars[c].low && c - 2 >= 0 && bars[c - 2].low >= bars[c].low && c - 3 >= 0 && bars[c - 3].low >= bars[c].low;
            if (frontier3) {
              for (let i = 1; i <= n; i++) {
                if (c - 3 - i < 0 || bars[c - 3 - i].low <= bars[c].low) {
                  frontier3 = false;
                  break;
                }
              }
            }
            let frontier4 = c - 1 >= 0 && bars[c - 1].low >= bars[c].low && c - 2 >= 0 && bars[c - 2].low >= bars[c].low && c - 3 >= 0 && bars[c - 3].low >= bars[c].low && c - 4 >= 0 && bars[c - 4].low >= bars[c].low;
            if (frontier4) {
              for (let i = 1; i <= n; i++) {
                if (c - 4 - i < 0 || bars[c - 4 - i].low <= bars[c].low) {
                  frontier4 = false;
                  break;
                }
              }
            }
            if (frontier0 || frontier1 || frontier2 || frontier3 || frontier4) {
              down = true;
            }
          }
        }
        if (up) {
          markers(s, bars[c].time, "aboveBar", "triangleUp", "#009688", "upFractal");
        }
        if (down) {
          markers(s, bars[c].time, "belowBar", "triangleDown", "#F44336", "downFractal");
        }
      }
      const time = bars[t].time;
      s.downCond[t] = { time, value: down ? 1 : 0 };
      s.upCond[t] = { time, value: up ? 1 : 0 };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        outputValues: { downFractal: s.downCond.slice(), upFractal: s.upCond.slice() }
      };
    }
  };
}
function markers(s, time, position, shape, color, id) {
  s.markers.push({ time, position, shape, color, id, size: 1 });
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var WilliamsFractals = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, outputs };
export {
  WilliamsFractals,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  outputs,
  plotConfig
};
