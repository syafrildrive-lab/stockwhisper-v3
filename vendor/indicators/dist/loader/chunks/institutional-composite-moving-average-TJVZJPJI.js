import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/institutional-composite-moving-average.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  showMa1: true,
  ma1Source: "close",
  ma1Length: 20,
  ma1Color: String(color.new(color.gray, 0)),
  showMa2: true,
  ma2Source: "close",
  ma2Length: 50,
  ma2Color: String(color.new(color.green, 0)),
  showMa3: true,
  ma3Source: "close",
  ma3Length: 100,
  ma3Color: String(color.new(color.red, 0)),
  showMa4: true,
  ma4Source: "close",
  ma4Length: 200,
  ma4Color: String(color.new(color.purple, 0))
};
var inputConfig = [
  { id: "showMa1", type: "bool", title: "Show MA #1", defval: true, inline: "MA #1", group: "MA #1" },
  { id: "ma1Source", type: "source", title: "MA #1 Source", defval: "close", inline: "MA #1", group: "MA #1" },
  { id: "ma1Length", type: "int", title: "MA #1 Length", defval: 20, min: 1, inline: "MA #1", group: "MA #1" },
  { id: "ma1Color", type: "color", title: "MA #1 Color", defval: defaultInputs.ma1Color, inline: "MA #1", group: "MA #1" },
  { id: "showMa2", type: "bool", title: "Show MA #2", defval: true, inline: "MA #2", group: "MA #2" },
  { id: "ma2Source", type: "source", title: "MA #2 Source", defval: "close", inline: "MA #2", group: "MA #2" },
  { id: "ma2Length", type: "int", title: "MA #2 Length", defval: 50, min: 1, inline: "MA #2", group: "MA #2" },
  { id: "ma2Color", type: "color", title: "MA #2 Color", defval: defaultInputs.ma2Color, inline: "MA #2", group: "MA #2" },
  { id: "showMa3", type: "bool", title: "Show MA #3", defval: true, inline: "MA #3", group: "MA #3" },
  { id: "ma3Source", type: "source", title: "MA #3 Source", defval: "close", inline: "MA #3", group: "MA #3" },
  { id: "ma3Length", type: "int", title: "MA #3 Length", defval: 100, min: 1, inline: "MA #3", group: "MA #3" },
  { id: "ma3Color", type: "color", title: "MA #3 Color", defval: defaultInputs.ma3Color, inline: "MA #3", group: "MA #3" },
  { id: "showMa4", type: "bool", title: "Show MA #4", defval: true, inline: "MA #4", group: "MA #4" },
  { id: "ma4Source", type: "source", title: "MA #4 Source", defval: "close", inline: "MA #4", group: "MA #4" },
  { id: "ma4Length", type: "int", title: "MA #4 Length", defval: 200, min: 1, inline: "MA #4", group: "MA #4" },
  { id: "ma4Color", type: "color", title: "MA #4 Color", defval: defaultInputs.ma4Color, inline: "MA #4", group: "MA #4" }
];
var plotConfig = [
  { id: "plot0", title: "Composite MA #1", color: defaultInputs.ma1Color, lineWidth: 1 },
  { id: "plot1", title: "Composite MA #2", color: defaultInputs.ma2Color, lineWidth: 1 },
  { id: "plot2", title: "Composite MA #3", color: defaultInputs.ma3Color, lineWidth: 1 },
  { id: "plot3", title: "Composite MA #4", color: defaultInputs.ma4Color, lineWidth: 1 }
];
var metadata = {
  title: "Institutional Composite Moving Average (ICMA) [Volume Vigilante]",
  shortTitle: "ICMA [Volume Vigilante]",
  overlay: true
};
var CompositeMA = class {
  constructor(len) {
    this.len = len;
    this.ema = taStep.ema(len);
    this.hmaLength = Math.round(Math.sqrt(len));
  }
  sma = taStep.sma();
  ema;
  wma = taStep.wma();
  wmaHalf = taStep.wma();
  hma = taStep.wma();
  hmaLength;
  step(v) {
    const sma = this.sma.step(v, this.len);
    const ema = this.ema.step(v);
    const wma = this.wma.step(v, this.len);
    const wmaHalf = this.wmaHalf.step(v, this.len / 2);
    const hma = this.hma.step(2 * wmaHalf - wma, this.hmaLength);
    return (sma + ema + hma + wma) / 4;
  }
  commit() {
    this.sma.commit();
    this.ema.commit();
    this.wma.commit();
    this.wmaHalf.commit();
    this.hma.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lines = [
    { show: cfg.showMa1, source: cfg.ma1Source, len: cfg.ma1Length, col: cfg.ma1Color },
    { show: cfg.showMa2, source: cfg.ma2Source, len: cfg.ma2Length, col: cfg.ma2Color },
    { show: cfg.showMa3, source: cfg.ma3Source, len: cfg.ma3Length, col: cfg.ma3Color },
    { show: cfg.showMa4, source: cfg.ma4Source, len: cfg.ma4Length, col: cfg.ma4Color }
  ].map((l) => ({ ...l, value: barSource(l.source) }));
  let mas = [];
  return {
    fullRunReason: () => lines.every((l) => isBarSource(l.source)) ? null : "source of another study",
    init() {
      mas = lines.map((l) => new CompositeMA(l.len));
      const s = { plots: lines.map(() => []), steps: mas, vars: {}, lists: [], series: [] };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      lines.forEach((l, k) => {
        const ma = mas[k].step(l.value(b));
        s.plots[k][i] = { time: b.time, value: l.show ? ma : NaN, color: l.col };
      });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() }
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
var InstitutionalCompositeMovingAverage = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  InstitutionalCompositeMovingAverage,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
