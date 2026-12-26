import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rmi-trend-sniper.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rmiLen: 14,
  pmom: 66,
  nmom: 30,
  fillShow: true
};
var inputConfig = [
  { id: "rmiLen", type: "int", title: "RMI Length", defval: 14, min: 1 },
  { id: "pmom", type: "int", title: "Positive above", defval: 66, min: 1, max: 100 },
  { id: "nmom", type: "int", title: "Negative below", defval: 30, min: 1, max: 100 },
  { id: "fillShow", type: "bool", title: "Show Range MA", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "RRTH", color: "#00bcd4", lineWidth: 1 },
  { id: "plot1", title: "RRTH2", color: "#00bcd4", lineWidth: 2 },
  { id: "plot2", title: "RRTH3", color: "#00bcd4", lineWidth: 3 },
  { id: "plot3", title: "RRTH4", color: "#00bcd4", lineWidth: 4 },
  { id: "plot4", title: "Max Band", color: "transparent", lineWidth: 0 },
  { id: "plot5", title: "Min Band", color: "transparent", lineWidth: 0 }
];
var metadata = {
  title: "RMI Trend Sniper",
  shortTitle: "RMI Sniper",
  overlay: true
};
function study(inputs) {
  const { rmiLen, pmom, nmom, fillShow } = { ...defaultInputs, ...inputs };
  const bull = "#00bcd4";
  const bear = "#ff5252";
  return {
    init() {
      const s = {
        rmaUp: taStep.rma(rmiLen),
        rmaDown: taStep.rma(rmiLen),
        mfi: taStep.mfi(rmiLen),
        ema: taStep.ema(5),
        atr: taStep.atr(30),
        rsiMfi: [],
        ema5: [],
        posArr: [],
        negArr: [],
        bandRaw: [],
        barRange: [],
        weightArr: [],
        cwArr: [],
        plots: Array.from({ length: 6 }, () => []),
        maxArr: [],
        rwmaValArr: [],
        minArr: [],
        colour75: [],
        barColors: [],
        candles: [],
        labels: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { positive: false, negative: false },
        lists: [],
        series: []
      };
      s.steps = [s.rmaUp, s.rmaDown, s.mfi, s.ema, s.atr];
      s.lists = [s.barColors, s.candles, s.labels, ...s.times];
      s.series = [
        s.rsiMfi,
        s.ema5,
        s.posArr,
        s.negArr,
        s.bandRaw,
        s.barRange,
        s.weightArr,
        s.cwArr,
        ...s.plots,
        s.maxArr,
        s.rwmaValArr,
        s.minArr,
        s.colour75,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      let upRaw;
      let downRaw;
      if (i < 1 || b.close == null || bars[i - 1].close == null) {
        upRaw = 0;
        downRaw = 0;
      } else {
        const diff = b.close - bars[i - 1].close;
        upRaw = Math.max(0, diff);
        downRaw = Math.max(0, -diff);
      }
      const u = s.rmaUp.step(upRaw);
      const d = s.rmaDown.step(downRaw);
      const r = d === 0 ? 100 : u === 0 ? 0 : 100 - 100 / (1 + u / d);
      const m = s.mfi.step((b.high + b.low + b.close) / 3, b.volume ?? 0);
      s.rsiMfi[i] = isNaN(r) || isNaN(m) ? NaN : (r + m) / 2;
      s.ema5[i] = s.ema.step(b.close);
      if (i >= 1) {
        const cur = s.rsiMfi[i];
        const prev = s.rsiMfi[i - 1];
        if (!(isNaN(cur) || isNaN(prev))) {
          const emaChange = s.ema5[i] - s.ema5[i - 1];
          const pMom = prev < pmom && cur > pmom && cur > nmom && emaChange > 0;
          const nMom = cur < nmom && emaChange < 0;
          if (pMom) {
            v.positive = true;
            v.negative = false;
          }
          if (nMom) {
            v.positive = false;
            v.negative = true;
          }
        }
        s.posArr[i] = v.positive;
        s.negArr[i] = v.negative;
      } else {
        s.posArr[i] = false;
        s.negArr[i] = false;
      }
      const atrVal = s.atr.step(b.high, b.low, b.close);
      s.bandRaw[i] = Math.min(atrVal * 0.3, b.close * 3e-3);
      const band = i >= 20 ? s.bandRaw[i - 20] / 2 * 8 : 0;
      s.barRange[i] = b.high - b.low;
      let rangeSum20 = 0;
      for (let j = i < 19 ? 0 : i - 19; j <= i; j++)
        rangeSum20 += s.barRange[j];
      s.weightArr[i] = rangeSum20 > 0 ? s.barRange[i] / rangeSum20 : 0;
      s.cwArr[i] = b.close * s.weightArr[i];
      let rwma = NaN;
      if (i >= 19) {
        let sumCW = 0;
        let sumW = 0;
        for (let j = i - 19; j <= i; j++) {
          sumCW += s.cwArr[j];
          sumW += s.weightArr[j];
        }
        rwma = sumW > 0 ? sumCW / sumW : b.close;
      }
      const pos = s.posArr[i];
      const neg = s.negArr[i];
      const showPlot = fillShow && !isNaN(rwma) && band > 0 && (pos || neg);
      const RWMA = pos ? rwma - band : neg ? rwma + band : NaN;
      s.colour75[i] = color.new_color(pos ? bull : bear, 75);
      if (!isNaN(rwma) && band > 0 && !isNaN(RWMA)) {
        s.maxArr[i] = RWMA + band;
        s.rwmaValArr[i] = RWMA;
        s.minArr[i] = RWMA - band;
      } else {
        s.maxArr[i] = NaN;
        s.rwmaValArr[i] = NaN;
        s.minArr[i] = NaN;
      }
      const p = s.plots;
      if (showPlot && !isNaN(RWMA)) {
        p[0][i] = { time, value: RWMA };
        p[1][i] = { time, value: RWMA };
        p[2][i] = { time, value: RWMA };
        p[3][i] = { time, value: RWMA };
        const maxVal = RWMA + band;
        const minVal = RWMA - band;
        p[4][i] = { time, value: maxVal };
        p[5][i] = { time, value: minVal };
        if (i > 0 && pos && !s.posArr[i - 1]) {
          s.labels.push({
            time,
            price: minVal - band / 2,
            text: "",
            color: "#4CAF50",
            textColor: "#FFFFFF",
            style: "label_up",
            size: "small"
          });
        }
        if (i > 0 && neg && !s.negArr[i - 1]) {
          s.labels.push({
            time,
            price: maxVal + band / 2,
            text: "",
            color: "#FF0000",
            textColor: "#FFFFFF",
            style: "label_down",
            size: "small"
          });
        }
      } else {
        for (let k = 0; k < 6; k++)
          p[k][i] = { time, value: NaN };
      }
      if (pos || neg) {
        const col = pos ? "#4CAF50" : "#FF0000";
        s.barColors.push({ time, color: col });
        s.candles.push({
          time,
          open: b.open,
          high: b.high,
          low: b.low,
          close: b.close,
          color: col,
          borderColor: col,
          wickColor: col
        });
      }
      const buy = pos && !(i > 0 && s.posArr[i - 1]);
      const sell = neg && !(i > 0 && s.negArr[i - 1]);
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      if (buy)
        s.times[0].push(time);
      if (sell)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      const alpha = new Array(n).fill("#00000000");
      const colour75 = s.colour75.slice();
      const maxArr = s.maxArr.slice();
      const rwmaValArr = s.rwmaValArr.slice();
      const minArr = s.minArr.slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice(), plot5: p[5].slice() },
        // Pine: fill(top, center, top_value = max, bottom_value = RWMA, bottom_color = color.new(colour, 75), top_color = alpha)
        // Pine: fill(center, bottom, top_value = RWMA, bottom_value = min, bottom_color = alpha, top_color = color.new(colour, 75))
        fills: [
          {
            plot1: "plot4",
            plot2: "plot0",
            gradient: { topValue: maxArr, bottomValue: rwmaValArr, topColor: alpha, bottomColor: colour75 }
          },
          {
            plot1: "plot0",
            plot2: "plot5",
            gradient: { topValue: rwmaValArr, bottomValue: minArr, topColor: colour75, bottomColor: alpha }
          }
        ],
        barColors: s.barColors.slice(),
        plotCandles: { candle0: s.candles.slice() },
        labels: s.labels.slice(),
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
var alertConditions = [
  { id: "alert0", title: "BUY", message: "Alert Fired!" },
  { id: "alert1", title: "SELL", message: "Alert Fired!" }
];
var RMITrendSniper = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  RMITrendSniper,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
