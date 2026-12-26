import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/buy-sell-volume-totals-for-period.ts
var defaultInputs = {
  startTime: 16390944e5,
  // timestamp("10 Dec 2021")
  useEndTime: false,
  endTime: 16412544e5
  // timestamp("04 Jan 2022")
};
var inputConfig = [
  { id: "startTime", type: "time", title: "Start Time", defval: 16390944e5 },
  { id: "useEndTime", type: "bool", title: "Use End Time?", defval: false },
  { id: "endTime", type: "time", title: "End Time", defval: 16412544e5 }
];
var GREEN = "#4CAF50";
var RED = "#FF5252";
var YELLOW = "#FFEB3B";
var TEAL = "#00897B";
var BG_GREEN = "rgba(76, 175, 80, 0.3)";
var BG_RED = "rgba(255, 82, 82, 0.3)";
var plotConfig = [
  { id: "plot0", title: "BUY+SELL V", color: RED, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "BUY V", color: TEAL, lineWidth: 1, style: "columns" }
];
var shapeConfig = [
  { id: "char0", kind: "char", title: "Total Buy Volume", char: "", location: "top", color: GREEN },
  { id: "char1", kind: "char", title: "Total Sell Volume", char: "", location: "top", color: RED },
  { id: "char2", kind: "char", title: "Total Buy/Sell Ratio", char: "", location: "top", color: YELLOW }
];
var barColorConfig = [{ id: "bgcolor0", kind: "bgcolor", title: "Background Color" }];
var metadata = {
  title: "Buy/Sell Volume Totals for Period",
  shortTitle: "Buy/Sell Volume Totals for Period",
  overlay: false,
  format: "volume",
  precision: 3
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const chars = [GREEN, RED, YELLOW];
  const timeUnit = (bars) => bars.length > 0 && bars[0].time < 1e12 ? 1e3 : 1;
  return {
    // the time unit of the first bar
    key: (bars) => String(timeUnit(bars)),
    init(bars) {
      const s = {
        ms: timeUnit(bars),
        plot0: [],
        plot1: [],
        markers: [],
        bgColors: [],
        steps: [],
        vars: { totalBuyVolume: 0, totalSellVolume: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time * s.ms;
      const inDateRange = cfg.useEndTime ? t >= cfg.startTime && t <= cfg.endTime : t >= cfg.startTime;
      if (!inDateRange) {
        v.totalBuyVolume = 0;
        v.totalSellVolume = 0;
      }
      const vol = b.volume ?? NaN;
      const flat = eq(b.high, b.low);
      const buyVolume = flat ? 0 : vol * (b.close - b.low) / (b.high - b.low);
      const sellVolume = flat ? 0 : vol * (b.high - b.close) / (b.high - b.low);
      if (inDateRange) {
        v.totalBuyVolume += buyVolume;
        v.totalSellVolume += sellVolume;
      }
      const totalBuyVolume = v.totalBuyVolume;
      const totalSellVolume = v.totalSellVolume;
      const ratio = gt(totalSellVolume, 0) ? totalBuyVolume / totalSellVolume : 0;
      const isAccumulation = gt(totalBuyVolume, totalSellVolume);
      for (let k = 0; k < 3; k++) {
        const x = k === 0 ? totalBuyVolume : k === 1 ? totalSellVolume : ratio;
        if (Number.isFinite(x) && x !== 0) {
          s.markers.push({
            id: `char${k}`,
            time: b.time,
            position: "top",
            shape: "circle",
            color: "transparent",
            text: "",
            textColor: chars[k]
          });
        }
      }
      s.plot0[i] = { time: b.time, value: Number.isFinite(vol) ? vol : NaN };
      s.plot1[i] = { time: b.time, value: Number.isFinite(buyVolume) ? buyVolume : NaN };
      if (inDateRange)
        s.bgColors.push({ id: "bgcolor0", time: b.time, color: isAccumulation ? BG_GREEN : BG_RED });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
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
var BuySellVolumeTotalsForPeriod = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  shapeConfig,
  barColorConfig
};
export {
  BuySellVolumeTotalsForPeriod,
  barColorConfig,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
