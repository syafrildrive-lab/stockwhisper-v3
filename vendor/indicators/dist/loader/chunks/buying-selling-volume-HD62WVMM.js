import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/buying-selling-volume.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  vnLen: 1
};
var inputConfig = [
  { id: "vnLen", type: "int", title: "Volume Index Length", defval: 1, min: 1 }
];
var plotConfig = [
  { id: "volume", title: "Volume", color: "#787B86", lineWidth: 3, style: "columns" },
  { id: "buyVol", title: "BuyVolume", color: "#26A69A", lineWidth: 1, style: "columns" },
  { id: "sellVol", title: "SellVolume", color: "#EF5350", lineWidth: 1, style: "columns" },
  { id: "buyPct", title: "BuyVolume%", color: "#4CAF50", lineWidth: 1, style: "circles" },
  { id: "sellPct", title: "SellVolume%", color: "#EF5350", lineWidth: 1, style: "circles" },
  { id: "volIndex", title: "VolumeIndex", color: "#00FFFF", lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Buying Selling Volume",
  shortTitle: "BSVol",
  overlay: false
};
function study(inputs) {
  const { vnLen } = { ...defaultInputs, ...inputs };
  const warmup = 20;
  return {
    init() {
      const ema = taStep.ema(20);
      const s = {
        ema,
        plots: [[], [], [], [], [], []],
        barColors: [],
        steps: [ema],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const volume = b.volume ?? 0;
      const range = b.high - b.low;
      const bv = range === 0 ? 0 : volume * (b.close - b.low) / range;
      const sv = range === 0 ? 0 : volume * (b.high - b.close) / range;
      const vol = Math.max(b.volume ?? 0, 1);
      const tp = bv + sv;
      const bpv = tp === 0 ? 0 : bv / tp * vol;
      const spv = tp === 0 ? 0 : sv / tp * vol;
      const bpCon = bpv > spv ? bpv : -Math.abs(bpv);
      const spCon = spv > bpv ? spv : -Math.abs(spv);
      const total = bv + sv;
      const buyPct = total === 0 ? 50 : 100 * bv / total;
      const sellPct = total === 0 ? 50 : 100 * sv / total;
      const volEma20 = s.ema.step(vol);
      const vn = (volEma20 ?? 1) === 0 ? 0 : vol / (volEma20 ?? 1);
      const p = s.plots;
      p[0][i] = { time, value: vol, color: b.close >= b.open ? "rgba(76,175,80,0.30)" : "rgba(244,67,54,0.30)" };
      p[1][i] = { time, value: bpCon, color: "#26A69A" };
      p[2][i] = { time, value: spCon, color: "#EF5350" };
      p[3][i] = { time, value: buyPct, color: "#4CAF50" };
      p[4][i] = { time, value: sellPct, color: "#EF5350" };
      if (i < warmup) {
        p[5][i] = { time, value: NaN };
      } else {
        const isUp = b.close > b.open;
        const color = vn > vnLen && isUp ? "#00FFFF" : vn > vnLen ? "rgba(158,158,158,0.90)" : "rgba(255,255,0,0.90)";
        p[5][i] = { time, value: vn, color };
      }
      if (bpCon > spCon)
        s.barColors.push({ time, color: "#2196F3" });
      else if (spCon > bpCon)
        s.barColors.push({ time, color: "#9C27B0" });
      else
        s.barColors.push({ time, color: "#787B86" });
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          volume: p[0].slice(),
          buyVol: p[1].slice(),
          sellVol: p[2].slice(),
          buyPct: p[3].slice(),
          sellPct: p[4].slice(),
          volIndex: p[5].slice()
        },
        barColors: s.barColors.slice()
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
var BuyingSellVolume = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  BuyingSellVolume,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
