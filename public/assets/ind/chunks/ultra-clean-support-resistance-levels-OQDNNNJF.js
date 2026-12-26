import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ultra-clean-support-resistance-levels.ts
var defaultInputs = {
  pvtLenL: 25,
  pvtLenR: 5
};
var inputConfig = [
  { id: "pvtLenL", type: "int", title: "Pivot Length Left Hand Side", defval: 25, min: 1 },
  { id: "pvtLenR", type: "int", title: "Pivot Length Right Hand Side", defval: 5, min: 1 }
];
var RES_COLOR = "#4c0042";
var SUP_COLOR = "#004c0a";
var plotConfig = [
  { id: "plot0", title: "Resistance", color: RES_COLOR, lineWidth: 2 },
  { id: "plot1", title: "Support", color: SUP_COLOR, lineWidth: 2 },
  { id: "plot2", title: "Resistance 2", color: RES_COLOR, lineWidth: 2 },
  { id: "plot3", title: "Support 2", color: SUP_COLOR, lineWidth: 2 }
];
var metadata = {
  title: "Ultra Clean Support / Resistance Levels",
  shortTitle: "U C Sup Res",
  overlay: true
};
var ne = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const shunt = 1;
  const k = cfg.pvtLenR + shunt;
  return {
    init() {
      const ph = new PivotStep(cfg.pvtLenL, cfg.pvtLenR, true);
      const pl = new PivotStep(cfg.pvtLenL, cfg.pvtLenR, false);
      const s = {
        ph,
        pl,
        pvthi: [],
        pvtlo: [],
        pvthis: [],
        pvtlos: [],
        plots: [[], [], [], []],
        steps: [ph, pl],
        vars: { hi: NaN, lo: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.plots[0], s.plots[1]];
      s.series = [s.pvthi, s.pvtlo, s.pvthis, s.pvtlos, s.plots[2], s.plots[3]];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      s.pvthi[i] = s.ph.step(i, b.high);
      s.pvtlo[i] = s.pl.step(i, b.low);
      const ph = i >= shunt ? s.pvthi[i - shunt] : NaN;
      const pl = i >= shunt ? s.pvtlo[i - shunt] : NaN;
      if (!isNaN(ph))
        v.hi = ph;
      if (!isNaN(pl))
        v.lo = pl;
      const hi = v.hi;
      const lo = v.lo;
      s.pvthis[i] = hi;
      s.pvtlos[i] = lo;
      const hipc = i > 0 && ne(hi - s.pvthis[i - 1], 0) ? "transparent" : RES_COLOR;
      const lopc = i > 0 && ne(lo - s.pvtlos[i - 1], 0) ? "transparent" : SUP_COLOR;
      if (i >= k) {
        const time = bars[i - k].time;
        s.plots[0].push({ time, value: hi, color: hipc });
        s.plots[1].push({ time, value: lo, color: lopc });
      }
      s.plots[2][i] = { time: b.time, value: hi, color: hipc };
      s.plots[3][i] = { time: b.time, value: lo, color: lopc };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice()
        }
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
var UltraCleanSupportResistanceLevels = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  UltraCleanSupportResistanceLevels,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
