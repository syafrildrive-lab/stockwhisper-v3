import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/open-close-cross.ts
import { taStep } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "OCC BothCond", message: "OCC BothCond" },
  { id: "alert1", title: "OCC LongCond", message: "OCC LongCond" },
  { id: "alert2", title: "OCC ShortCond", message: "OCC ShortCond" }
];
var defaultInputs = {
  maType: "ZEMA",
  maPeriod: 8,
  resMultiplier: 6,
  useResMultiplier: true,
  showDivergence: false
};
var inputConfig = [
  { id: "maType", type: "string", title: "MA Type", defval: "ZEMA", options: ["SMA", "EMA", "WMA", "DEMA", "TEMA", "HullMA", "ZEMA", "SMMA", "SSMA", "TMA"] },
  { id: "maPeriod", type: "int", title: "MA Period", defval: 8, min: 1 },
  { id: "resMultiplier", type: "int", title: "Resolution Multiplier", defval: 6, min: 1 },
  { id: "useResMultiplier", type: "bool", title: "Use Res Multiplier", defval: true },
  { id: "showDivergence", type: "bool", title: "Show Divergence", defval: false }
];
var plotConfig = [
  { id: "pcd", title: "PCD Area", color: "#26A69A", lineWidth: 1, style: "histogram" },
  { id: "pcdLine", title: "PCD Line", color: "#26A69A", lineWidth: 2 },
  { id: "zero", title: "Zero", color: "#787B86", lineWidth: 1 }
];
var metadata = {
  title: "Open Close Cross",
  shortTitle: "OCC",
  overlay: false
};
var lengthStep = (m, length) => ({ step: (v) => m.step(v, length), commit: () => m.commit() });
function chain(pick, steps, f) {
  const out = new Array(steps.length);
  return {
    step(i, bars) {
      let v = pick(bars[i]);
      for (let k = 0; k < steps.length; k++) {
        v = steps[k].step(v);
        out[k] = v;
      }
      return f(out);
    },
    commit() {
      for (const m of steps)
        m.commit();
    }
  };
}
var SmmaStep = class {
  constructor(pick, length) {
    this.pick = pick;
    this.length = length;
  }
  sum = 0;
  prev = NaN;
  nextSum = 0;
  next = NaN;
  stepped = false;
  step(i, bars) {
    this.stepped = true;
    const v = this.pick(bars[i]);
    this.nextSum = this.sum;
    let out = NaN;
    if (!isNaN(v)) {
      if (i < this.length) {
        this.nextSum = this.sum + v;
        if (i === this.length - 1)
          out = this.nextSum / this.length;
      } else {
        out = (this.prev * (this.length - 1) + v) / this.length;
      }
    }
    this.next = out;
    return out;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.sum = this.nextSum;
    this.prev = this.next;
  }
};
var SsmaStep = class {
  constructor(pick, length) {
    this.pick = pick;
    const PI = Math.PI;
    this.a1 = Math.exp(-1.414 * PI / length);
    this.b1 = 2 * this.a1 * Math.cos(1.414 * PI / length);
    this.c1 = 1 - this.b1 + this.a1 * this.a1;
  }
  o1 = NaN;
  o2 = NaN;
  next = NaN;
  stepped = false;
  a1;
  b1;
  c1;
  step(i, bars) {
    this.stepped = true;
    const v = this.pick(bars[i]);
    let out = NaN;
    if (!isNaN(v)) {
      if (i < 2) {
        out = v;
      } else {
        const prev1 = isNaN(this.o1) ? v : this.o1;
        const prev2 = isNaN(this.o2) ? v : this.o2;
        const p = this.pick(bars[i - 1]);
        const srcPrev = isNaN(p) ? v : p;
        out = this.c1 * (v + srcPrev) / 2 + this.b1 * prev1 - this.a1 * this.a1 * prev2;
      }
    }
    this.next = out;
    return out;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.o2 = this.o1;
    this.o1 = this.next;
  }
};
function variant(pick, length, maType) {
  const one = (out) => out[out.length - 1];
  switch (maType) {
    case "SMA":
      return chain(pick, [new WindowSma(length)], one);
    case "EMA":
      return chain(pick, [taStep.ema(length)], one);
    case "WMA":
      return chain(pick, [lengthStep(taStep.wma(), length)], one);
    case "HullMA":
      return chain(pick, [taStep.hma(length)], one);
    case "TMA":
      return chain(pick, [new WindowSma(length), new WindowSma(length)], one);
    case "DEMA":
      return chain(pick, [taStep.ema(length), taStep.ema(length)], (o) => 2 * o[0] - (o[1] ?? NaN));
    case "TEMA": {
      return chain(pick, [taStep.ema(length), taStep.ema(length), taStep.ema(length)], (o) => 3 * (o[0] - o[1]) + o[2]);
    }
    case "ZEMA": {
      const lag = Math.floor((length - 1) / 2);
      const ema = taStep.ema(length);
      return {
        step(i, bars) {
          const v = pick(bars[i]);
          return ema.step(i < lag ? v : v + (v - pick(bars[i - lag])));
        },
        commit: () => ema.commit()
      };
    }
    case "SMMA":
      return new SmmaStep(pick, length);
    case "SSMA":
      return new SsmaStep(pick, length);
    default:
      return chain(pick, [taStep.ema(length)], one);
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const effectiveLen = cfg.useResMultiplier ? cfg.maPeriod * cfg.resMultiplier : cfg.maPeriod;
  const warmup = effectiveLen;
  return {
    init() {
      const closeMa = variant((b) => b.close, effectiveLen, cfg.maType);
      const openMa = variant((b) => b.open, effectiveLen, cfg.maType);
      const s = {
        closeMa,
        openMa,
        closeMA: [],
        openMA: [],
        pcd: [],
        areaData: [],
        lineData: [],
        zeroData: [],
        crossMarkers: [],
        divMarkers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [closeMa, openMa],
        vars: { prevTopPcd: NaN, prevTopPrice: NaN, prevBotPcd: NaN, prevBotPrice: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.crossMarkers, s.divMarkers, ...s.times];
      s.series = [s.closeMA, s.openMA, s.pcd, s.areaData, s.lineData, s.zeroData, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const closeMA = s.closeMa.step(i, bars);
      const openMA = s.openMa.step(i, bars);
      s.closeMA[i] = closeMA;
      s.openMA[i] = openMA;
      const diff = closeMA - openMA;
      const avg = (closeMA + openMA) / 2;
      const pcdV = avg !== 0 ? 5e4 * diff / avg : 0;
      s.pcd[i] = pcdV;
      let xlong = false;
      let xshort = false;
      if (i >= 1 && !(i < warmup || isNaN(closeMA) || isNaN(openMA))) {
        xlong = s.closeMA[i - 1] <= s.openMA[i - 1] && closeMA > openMA;
        xshort = s.closeMA[i - 1] >= s.openMA[i - 1] && closeMA < openMA;
        if (xlong) {
          s.crossMarkers.push({ time: b.time, position: "belowBar", shape: "circle", color: "#26A69A", text: "Long", id: "shape0" });
        }
        if (xshort) {
          s.crossMarkers.push({ time: b.time, position: "belowBar", shape: "circle", color: "#EF5350", text: "Short", id: "shape0" });
        }
      }
      const both = xlong || xshort;
      s.flags[0][i] = both;
      s.flags[1][i] = xlong;
      s.flags[2][i] = xshort;
      if (both)
        s.times[0].push(b.time);
      if (xlong)
        s.times[1].push(b.time);
      if (xshort)
        s.times[2].push(b.time);
      if (cfg.showDivergence && i >= 4 && !(i - 2 < warmup)) {
        const v = s.vars;
        const pcd = s.pcd;
        const isTopFractal = pcd[i - 4] < pcd[i - 2] && pcd[i - 3] < pcd[i - 2] && pcd[i - 2] > pcd[i - 1] && pcd[i - 2] > pcd[i];
        const isBotFractal = pcd[i - 4] > pcd[i - 2] && pcd[i - 3] > pcd[i - 2] && pcd[i - 2] < pcd[i - 1] && pcd[i - 2] < pcd[i];
        const back = bars[i - 2];
        if (isTopFractal && !isNaN(v.prevTopPcd)) {
          const curPcd = pcd[i - 2];
          const curPrice = back.high;
          if (curPrice > v.prevTopPrice && curPcd < v.prevTopPcd) {
            s.divMarkers.push({ time: back.time, position: "aboveBar", shape: "diamond", color: "#EF5350", text: "Bear Div", id: "shape1" });
          }
          if (curPrice < v.prevTopPrice && curPcd > v.prevTopPcd) {
            s.divMarkers.push({ time: back.time, position: "aboveBar", shape: "diamond", color: "#FF9800", text: "H.Bear", id: "shape2" });
          }
        }
        if (isBotFractal && !isNaN(v.prevBotPcd)) {
          const curPcd = pcd[i - 2];
          const curPrice = back.low;
          if (curPrice < v.prevBotPrice && curPcd > v.prevBotPcd) {
            s.divMarkers.push({ time: back.time, position: "belowBar", shape: "diamond", color: "#26A69A", text: "Bull Div", id: "shape3" });
          }
          if (curPrice > v.prevBotPrice && curPcd < v.prevBotPcd) {
            s.divMarkers.push({ time: back.time, position: "belowBar", shape: "diamond", color: "#FF9800", text: "H.Bull", id: "shape4" });
          }
        }
        if (isTopFractal) {
          v.prevTopPcd = pcd[i - 2];
          v.prevTopPrice = back.high;
        }
        if (isBotFractal) {
          v.prevBotPcd = pcd[i - 2];
          v.prevBotPrice = back.low;
        }
      }
      const bullish = closeMA > openMA;
      const shown = i < warmup || isNaN(pcdV) ? NaN : pcdV;
      s.areaData[i] = { time: b.time, value: shown, color: bullish ? "rgba(38,166,154,0.4)" : "rgba(239,83,80,0.4)" };
      s.lineData[i] = { time: b.time, value: shown, color: bullish ? "#26A69A" : "#EF5350" };
      s.zeroData[i] = { time: b.time, value: 0 };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          pcd: s.areaData.slice(),
          pcdLine: s.lineData.slice(),
          zero: s.zeroData.slice()
        },
        hlines: [
          { value: 0, options: { color: "#787B86", linestyle: "dashed", title: "Zero" } }
        ],
        markers: [...s.crossMarkers, ...s.divMarkers],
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
var OpenCloseCross = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  OpenCloseCross,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
