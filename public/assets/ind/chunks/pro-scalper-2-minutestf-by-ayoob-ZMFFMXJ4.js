import {
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pro-scalper-2-minutestf-by-ayoob.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lenVwma: 7,
  lenTrend: 200
};
var inputConfig = [
  { id: "lenVwma", type: "int", title: "VWMA Length", defval: 7 },
  { id: "lenTrend", type: "int", title: "Institutional Trend MA", defval: 200 }
];
var plotConfig = [
  { id: "plot0", title: "VWMA 7", color: color.blue, lineWidth: 2 },
  { id: "plot1", title: "200 Trend Baseline", color: color.gray, lineWidth: 2 }
];
var metadata = {
  title: "Strict 1-Signal Pro Scalper v2",
  shortTitle: "Strict 1-Signal Pro Scalper v2",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var noShape = String(color.new(color.white, 100));
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const vwma = new WindowVwma(cfg.lenVwma);
      const trend = taStep.ema(cfg.lenTrend);
      const up = taStep.crossover();
      const dn = taStep.crossunder();
      const s = {
        vwma,
        trend,
        up,
        dn,
        vw: [],
        vwData: [],
        trendData: [],
        markers: [],
        steps: [vwma, trend, up, dn],
        vars: { state: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.vw, s.vwData, s.trendData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const vw = s.vwma.step((b.high + b.low + b.close) / 3, b.volume ?? NaN);
      const trendMA = s.trend.step(b.close);
      const crossUp = s.up.step(b.close, vw);
      const crossDn = s.dn.step(b.close, vw);
      s.vw[i] = vw;
      const prev = i > 0 ? s.vw[i - 1] : NaN;
      const rising = gt(vw, prev);
      const falling = gt(prev, vw);
      let isLong = false;
      let isShort = false;
      const v = s.vars;
      if (crossUp && rising && v.state !== 1) {
        isLong = true;
        v.state = 1;
      }
      if (crossDn && falling && v.state !== -1) {
        isShort = true;
        v.state = -1;
      }
      if (isLong) {
        s.markers.push({
          time: b.time,
          position: "atPriceBottom",
          price: b.low,
          shape: "labelUp",
          color: noShape,
          text: "BUY",
          textColor: color.green,
          size: "small"
        });
      }
      if (isShort) {
        s.markers.push({
          time: b.time,
          position: "atPriceTop",
          price: b.high,
          shape: "labelDown",
          color: noShape,
          text: "SELL",
          textColor: color.red,
          size: "small"
        });
      }
      s.vwData[i] = { time: b.time, value: vw, color: color.blue };
      s.trendData[i] = { time: b.time, value: trendMA, color: color.gray };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.vwData.slice(), plot1: s.trendData.slice() },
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
var ProScalperAyoob = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ProScalperAyoob,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
