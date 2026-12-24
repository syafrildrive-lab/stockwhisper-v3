import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/weis-wave-volume.ts
import { color, taStep } from "oakscriptjs";
var UP = String(color.new(color.green, 75));
var DOWN = String(color.new(color.red, 75));
var defaultInputs = {
  methodType: "ATR",
  methodValue: 14,
  priceSource: "Close",
  useTrueRange: "Auto",
  isOscillating: false,
  normalize: false
};
var inputConfig = [
  { id: "methodType", type: "string", title: "Renko Assignment Method", defval: "ATR", options: ["ATR", "Traditional", "Part of Price"] },
  { id: "methodValue", type: "float", title: "Value", defval: 14, min: 0 },
  { id: "priceSource", type: "string", title: "Price Source", defval: "Close", options: ["Close", "Open / Close", "High / Low"] },
  { id: "useTrueRange", type: "string", title: "Use True Range instead of Volume", defval: "Auto", options: ["Always", "Auto", "Never"] },
  { id: "isOscillating", type: "bool", title: "Oscillating", defval: false },
  { id: "normalize", type: "bool", title: "Normalize", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Wave Volume", color: UP, lineWidth: 3, style: "columns" }
];
var metadata = {
  title: "Weis Wave Volume",
  shortTitle: "WWV",
  overlay: false
};
var fin = (v) => v !== void 0 && v !== null && Number.isFinite(v);
function study(inputs) {
  const { methodType, methodValue, priceSource, useTrueRange, isOscillating, normalize } = { ...defaultInputs, ...inputs };
  const useClose = priceSource === "Close";
  const useOpenClose = priceSource === "Open / Close" || useClose;
  return {
    init() {
      const tr = taStep.tr(false);
      const atr = methodType === "ATR" ? taStep.atr(Math.round(methodValue)) : null;
      const s = {
        tr,
        atr,
        plot0: [],
        steps: atr ? [tr, atr] : [tr],
        vars: { prevCurr: NaN, prevDir: NaN, prevVol: NaN, prevCount: NaN },
        lists: [],
        series: []
      };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const tr = s.tr.step(b.high, b.low, b.close);
      const atr = s.atr ? s.atr.step(b.high, b.low, b.close) : NaN;
      const volume = fin(b.volume) ? b.volume : NaN;
      let vol = useTrueRange === "Always" || useTrueRange === "Auto" && !fin(volume) ? tr : volume;
      const op = useClose ? b.close : b.open;
      const hi = useOpenClose ? b.close >= op ? b.close : op : b.high;
      const lo = useOpenClose ? b.close <= op ? b.close : op : b.low;
      const box = methodType === "ATR" ? atr : methodType === "Part of Price" ? b.close / methodValue : methodValue;
      const prevclose = fin(v.prevCurr) ? v.prevCurr : 0;
      const currclose = hi > prevclose + box ? hi : lo < prevclose - box ? lo : prevclose;
      const direction = currclose > prevclose ? 1 : currclose < prevclose ? -1 : fin(v.prevDir) ? v.prevDir : 0;
      const changed = i > 0 && direction - v.prevDir !== 0;
      let barcount = 1;
      if (!changed && normalize)
        barcount = v.prevCount + barcount;
      if (!changed)
        vol = v.prevVol + vol;
      const res = barcount > 1 ? vol / barcount : vol;
      const value = isOscillating && direction < 0 ? -res : res;
      s.plot0[i] = { time: b.time, value: fin(value) ? value : NaN, color: direction > 0 ? UP : DOWN };
      v.prevCurr = currclose;
      v.prevDir = direction;
      v.prevVol = vol;
      v.prevCount = barcount;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() }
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
var WeisWaveVolume = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  WeisWaveVolume,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
