import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/anchored-vwap-with-buy-sell-signals.ts
import { taStep, color } from "oakscriptjs";
var DEFAULT_ANCHOR = Date.UTC(2023, 9, 1);
var defaultInputs = {
  anchorDate: DEFAULT_ANCHOR
};
var inputConfig = [
  { id: "anchorDate", type: "time", title: "Anchor Date", defval: DEFAULT_ANCHOR }
];
var plotConfig = [
  { id: "plot0", title: "AVWAP", color: color.blue, lineWidth: 2 }
];
var metadata = {
  title: "Anchored VWAP with Buy/Sell Signals",
  shortTitle: "Anchored VWAP with Buy/Sell Signals",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const buyBg = String(color.new(color.green, 90));
  const sellBg = String(color.new(color.red, 90));
  return {
    init() {
      const buy = taStep.crossover();
      const sell = taStep.crossunder();
      const s = {
        buy,
        sell,
        plot0: [],
        markers: [],
        bgColors: [],
        steps: [buy, sell],
        lists: [],
        series: [],
        vars: { cumVol: NaN, cumPv: NaN }
      };
      s.lists = [s.markers, s.bgColors];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      if (b.time * 1e3 >= cfg.anchorDate) {
        v.cumVol = (isNaN(v.cumVol) ? 0 : v.cumVol) + (b.volume ?? NaN);
        v.cumPv = (isNaN(v.cumPv) ? 0 : v.cumPv) + (b.volume ?? NaN) * (b.high + b.low + b.close) / 3;
      } else {
        v.cumVol = NaN;
        v.cumPv = NaN;
      }
      const avwap = v.cumPv / v.cumVol;
      const buy = s.buy.step(b.close, avwap);
      const sell = s.sell.step(b.close, avwap);
      const time = b.time;
      if (buy) {
        s.markers.push({ time, position: "belowBar", shape: "labelUp", color: color.green, text: "BUY", textColor: color.blue, size: "small" });
      }
      if (sell) {
        s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: color.red, text: "SELL", textColor: color.blue, size: "small" });
      }
      if (buy)
        s.bgColors.push({ time, color: buyBg });
      if (sell)
        s.bgColors.push({ time, color: sellBg });
      s.plot0[i] = { time, value: Number.isFinite(avwap) ? avwap : NaN, color: color.blue };
    },
    copyVars: (v) => ({ ...v }),
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice()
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
var AnchoredVwapWithBuySellSignals = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AnchoredVwapWithBuySellSignals,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
