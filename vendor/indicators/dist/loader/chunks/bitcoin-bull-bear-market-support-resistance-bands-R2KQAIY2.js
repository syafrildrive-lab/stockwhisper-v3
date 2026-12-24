import {
  WindowSma,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bitcoin-bull-bear-market-support-resistance-bands.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  showMa1: true,
  ma1Type: "SMA",
  ma1Source: "close",
  ma1Length: 20,
  ma1Color: "#ff3347",
  showMa2: true,
  ma2Type: "EMA",
  ma2Source: "close",
  ma2Length: 21,
  ma2Color: "#4caf50",
  showMa3: false,
  ma3Type: "SMA",
  ma3Source: "close",
  ma3Length: 100,
  ma3Color: "#b4602a",
  showMa4: false,
  ma4Type: "SMA",
  ma4Source: "close",
  ma4Length: 200,
  ma4Color: "#b52b24",
  showFill: true,
  fillOpacity: 75
};
var MA_TYPES = ["SMA", "EMA", "SMMA (RMA)", "WMA", "VWMA"];
var maInputs = (k) => {
  const d = defaultInputs;
  return [
    { id: `showMa${k}`, type: "bool", title: `MA #${k}`, defval: d[`showMa${k}`], inline: `MA #${k}` },
    { id: `ma${k}Type`, type: "string", title: `MA #${k} Type`, defval: d[`ma${k}Type`], options: MA_TYPES, inline: `MA #${k}` },
    { id: `ma${k}Source`, type: "source", title: `MA #${k} Source`, defval: "close", inline: `MA #${k}` },
    { id: `ma${k}Length`, type: "int", title: `MA #${k} Length`, defval: d[`ma${k}Length`], min: 1, inline: `MA #${k}` },
    { id: `ma${k}Color`, type: "color", title: `MA #${k} Color`, defval: d[`ma${k}Color`], inline: `MA #${k}` }
  ];
};
var inputConfig = [
  ...maInputs(1),
  ...maInputs(2),
  ...maInputs(3),
  ...maInputs(4),
  { id: "showFill", type: "bool", title: "Fill MA #1 \u2194 MA #2", defval: true },
  { id: "fillOpacity", type: "int", title: "Fill Transparency", defval: 75, min: 0, max: 100 }
];
var plotConfig = [1, 2, 3, 4].map((k) => ({
  id: `plot${k - 1}`,
  title: `MA #${k}`,
  color: defaultInputs[`ma${k}Color`],
  lineWidth: 1,
  visible: `showMa${k}`
}));
var metadata = {
  title: "Bitcoin Bull/Bear Market Support/Resistance Bands",
  shortTitle: "BTC MSR",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function maStep(length, type) {
  switch (type) {
    case "SMA": {
      const m = new WindowSma(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "EMA": {
      const m = taStep.ema(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "SMMA (RMA)": {
      const m = taStep.rma(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "WMA": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, length), commit: () => m.commit() };
    }
    case "VWMA": {
      const m = new WindowVwma(length);
      return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
    }
    default:
      return null;
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const c = cfg;
  const shown = [1, 2, 3, 4].map((k) => !!c[`showMa${k}`]);
  const sources = [1, 2, 3, 4].map((k) => c[`ma${k}Source`]);
  const values = sources.map((src) => barSource(src));
  const cols = [1, 2, 3, 4].map((k) => c[`ma${k}Color`]);
  const red = String(color.new(color.red, cfg.fillOpacity));
  const green = String(color.new(color.green, cfg.fillOpacity));
  const on = cfg.showFill && cfg.showMa1 && cfg.showMa2;
  return {
    fullRunReason: () => sources.every((src, k) => !shown[k] || isBarSource(src)) ? null : "source of another study",
    init() {
      const mas = [1, 2, 3, 4].map((k, j) => shown[j] ? maStep(c[`ma${k}Length`], c[`ma${k}Type`]) : null);
      const s = {
        mas,
        plots: [[], [], [], []],
        colors: [],
        steps: mas.filter((m) => m !== null),
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.plots, s.colors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const volume = b.volume ?? NaN;
      let m1 = NaN;
      let m2 = NaN;
      for (let j = 0; j < 4; j++) {
        const m = s.mas[j];
        const v = m ? m.step(values[j](b), volume) : NaN;
        if (j === 0)
          m1 = v;
        else if (j === 1)
          m2 = v;
        s.plots[j][i] = { time, value: v, color: cols[j] };
      }
      s.colors[i] = on ? ge(m1, m2) ? red : green : "transparent";
    },
    result(s) {
      const plots = {};
      for (let j = 0; j < 4; j++)
        plots[`plot${j}`] = s.plots[j].slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: [{ plot1: "plot0", plot2: "plot1", colors: s.colors.slice() }]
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
var BitcoinBullBearMarketBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BitcoinBullBearMarketBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
