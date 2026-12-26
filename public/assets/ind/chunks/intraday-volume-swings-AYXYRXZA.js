import {
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/community/intraday-volume-swings.ts
import { ta, Series } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  markSwings: true,
  markNewDay: true,
  markGreaterSwings: true,
  plotCurrent: false,
  regionMustClose: true
};
var inputConfig = [
  { id: "markSwings", type: "bool", title: "Mark all volume swings?", defval: true },
  { id: "markNewDay", type: "bool", title: "Mark first bar of a new day?", defval: true },
  { id: "markGreaterSwings", type: "bool", title: "Mark daily lower/higher swings?", defval: true },
  { id: "plotCurrent", type: "bool", title: "Display levels as they form?", defval: false },
  { id: "regionMustClose", type: "bool", title: "Must close in region to trigger alert?", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Current Swing Low Top", color: "#800000", lineWidth: 1 },
  { id: "plot1", title: "Current Swing Low Bottom", color: "#800000", lineWidth: 1 },
  { id: "plot2", title: "Current Swing High Top", color: "#008000", lineWidth: 1 },
  { id: "plot3", title: "Current Swing High Bottom", color: "#008000", lineWidth: 1 },
  { id: "plot4", title: "Swing Low Upper", color: "transparent", lineWidth: 1 },
  { id: "plot5", title: "Swing Low Lower", color: "transparent", lineWidth: 1 },
  { id: "plot6", title: "Swing High Upper", color: "transparent", lineWidth: 1 },
  { id: "plot7", title: "Swing High Lower", color: "transparent", lineWidth: 1 }
];
var metadata = {
  title: "Intraday Volume Swings",
  shortTitle: "IVS",
  overlay: true
};
function calculate(bars, inputs = {}, chart) {
  const { markSwings, markNewDay, markGreaterSwings, plotCurrent, regionMustClose } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const highSeries = new Series(bars, (b) => b.high);
  const lowSeries = new Series(bars, (b) => b.low);
  const hh3Arr = ta.highest(highSeries, 3).toArray();
  const ll3Arr = ta.lowest(lowSeries, 3).toArray();
  const newDay = periodChanges(bars, "1D", chart);
  const incVol = new Array(n).fill(false);
  const lowerLow = new Array(n).fill(false);
  const higherHigh = new Array(n).fill(false);
  const highBar = new Array(n).fill(false);
  const lowBar = new Array(n).fill(false);
  const swingLow = new Array(n).fill(false);
  const swingHigh = new Array(n).fill(false);
  const confirmedSwingLow = new Array(n).fill(false);
  const confirmedSwingHigh = new Array(n).fill(false);
  for (let i = 0; i < n; i++) {
    incVol[i] = i > 0 && (bars[i].volume ?? 0) > (bars[i - 1].volume ?? 0);
    lowerLow[i] = i > 0 && bars[i].low < bars[i - 1].low;
    higherHigh[i] = i > 0 && bars[i].high > bars[i - 1].high;
    highBar[i] = incVol[i] && higherHigh[i];
    lowBar[i] = incVol[i] && lowerLow[i];
    swingLow[i] = lowBar[i] && (i >= 1 && lowBar[i - 1]) && (i >= 2 && lowBar[i - 2]);
    swingHigh[i] = highBar[i] && (i >= 1 && highBar[i - 1]) && (i >= 2 && highBar[i - 2]);
    confirmedSwingLow[i] = !swingLow[i] && (i > 0 && swingLow[i - 1]);
    confirmedSwingHigh[i] = !swingHigh[i] && (i > 0 && swingHigh[i - 1]);
  }
  const swingLowTop = new Array(n).fill(NaN);
  const swingLowBot = new Array(n).fill(NaN);
  const swingHighTop = new Array(n).fill(NaN);
  const swingHighBot = new Array(n).fill(NaN);
  for (let i = 0; i < n; i++) {
    if (swingLow[i] && (i === 0 || !swingLow[i - 1])) {
      swingLowTop[i] = hh3Arr[i] ?? bars[i].high;
      swingLowBot[i] = ll3Arr[i] ?? bars[i].low;
    } else if (swingLow[i] && swingLow[i - 1]) {
      swingLowTop[i] = Math.max(swingLowTop[i - 1] || -Infinity, bars[i].high);
      swingLowBot[i] = Math.min(swingLowBot[i - 1] || Infinity, bars[i].low);
    }
    if (swingHigh[i] && (i === 0 || !swingHigh[i - 1])) {
      swingHighTop[i] = hh3Arr[i] ?? bars[i].high;
      swingHighBot[i] = ll3Arr[i] ?? bars[i].low;
    } else if (swingHigh[i] && swingHigh[i - 1]) {
      swingHighTop[i] = Math.max(swingHighTop[i - 1] || -Infinity, bars[i].high);
      swingHighBot[i] = Math.min(swingHighBot[i - 1] || Infinity, bars[i].low);
    }
  }
  const dailySwingLowTop = new Array(n).fill(NaN);
  const dailySwingLowBot = new Array(n).fill(NaN);
  const dailySwingHighTop = new Array(n).fill(NaN);
  const dailySwingHighBot = new Array(n).fill(NaN);
  for (let i = 0; i < n; i++) {
    if (i > 0) {
      dailySwingLowTop[i] = dailySwingLowTop[i - 1];
      dailySwingLowBot[i] = dailySwingLowBot[i - 1];
      dailySwingHighTop[i] = dailySwingHighTop[i - 1];
      dailySwingHighBot[i] = dailySwingHighBot[i - 1];
    }
    if (newDay[i] && !swingLow[i] && !confirmedSwingLow[i]) {
      dailySwingLowTop[i] = NaN;
      dailySwingLowBot[i] = NaN;
    }
    if (newDay[i] && swingLow[i]) {
      dailySwingLowTop[i] = swingLowTop[i];
      dailySwingLowBot[i] = swingLowBot[i];
    }
    if (newDay[i] && confirmedSwingLow[i]) {
      dailySwingLowTop[i] = swingLowTop[i - 1] ?? NaN;
      dailySwingLowBot[i] = swingLowBot[i - 1] ?? NaN;
    }
    if (!newDay[i] && confirmedSwingLow[i] && isNaN(dailySwingLowBot[i])) {
      dailySwingLowTop[i] = swingLowTop[i - 1] ?? NaN;
      dailySwingLowBot[i] = swingLowBot[i - 1] ?? NaN;
    }
    if (!newDay[i] && confirmedSwingLow[i] && !isNaN(dailySwingLowBot[i]) && !isNaN(swingLowBot[i - 1]) && (swingLowBot[i - 1] ?? Infinity) < dailySwingLowBot[i]) {
      dailySwingLowTop[i] = swingLowTop[i - 1] ?? NaN;
      dailySwingLowBot[i] = swingLowBot[i - 1] ?? NaN;
    }
    if (newDay[i] && !swingHigh[i] && !confirmedSwingHigh[i]) {
      dailySwingHighTop[i] = NaN;
      dailySwingHighBot[i] = NaN;
    }
    if (newDay[i] && swingHigh[i]) {
      dailySwingHighTop[i] = swingHighTop[i];
      dailySwingHighBot[i] = swingHighBot[i];
    }
    if (newDay[i] && confirmedSwingHigh[i]) {
      dailySwingHighTop[i] = swingHighTop[i - 1] ?? NaN;
      dailySwingHighBot[i] = swingHighBot[i - 1] ?? NaN;
    }
    if (!newDay[i] && confirmedSwingHigh[i] && isNaN(dailySwingHighBot[i])) {
      dailySwingHighTop[i] = swingHighTop[i - 1] ?? NaN;
      dailySwingHighBot[i] = swingHighBot[i - 1] ?? NaN;
    }
    if (!newDay[i] && confirmedSwingHigh[i] && !isNaN(dailySwingHighTop[i]) && !isNaN(swingHighTop[i - 1]) && (swingHighTop[i - 1] ?? -Infinity) > dailySwingHighTop[i]) {
      dailySwingHighTop[i] = swingHighTop[i - 1] ?? NaN;
      dailySwingHighBot[i] = swingHighBot[i - 1] ?? NaN;
    }
  }
  const prevSwingLowTop = new Array(n).fill(NaN);
  const prevSwingLowBot = new Array(n).fill(NaN);
  const prevSwingHighTop = new Array(n).fill(NaN);
  const prevSwingHighBot = new Array(n).fill(NaN);
  const prevSwingLowBot2 = new Array(n).fill(NaN);
  const prevSwingHighTop2 = new Array(n).fill(NaN);
  {
    let lastNewDayVal_slt = NaN;
    let lastNewDayVal_slb = NaN;
    let lastNewDayVal_sht = NaN;
    let lastNewDayVal_shb = NaN;
    let prevNewDayVal_slb = NaN;
    let prevNewDayVal_sht = NaN;
    for (let i = 0; i < n; i++) {
      if (newDay[i] && i > 0) {
        prevNewDayVal_slb = lastNewDayVal_slb;
        prevNewDayVal_sht = lastNewDayVal_sht;
        lastNewDayVal_slt = dailySwingLowTop[i - 1];
        lastNewDayVal_slb = dailySwingLowBot[i - 1];
        lastNewDayVal_sht = dailySwingHighTop[i - 1];
        lastNewDayVal_shb = dailySwingHighBot[i - 1];
      }
      prevSwingLowTop[i] = lastNewDayVal_slt;
      prevSwingLowBot[i] = lastNewDayVal_slb;
      prevSwingHighTop[i] = lastNewDayVal_sht;
      prevSwingHighBot[i] = lastNewDayVal_shb;
      prevSwingLowBot2[i] = prevNewDayVal_slb;
      prevSwingHighTop2[i] = prevNewDayVal_sht;
    }
  }
  const plot0Data = [];
  const plot1Data = [];
  const plot2Data = [];
  const plot3Data = [];
  const plot4Data = [];
  const plot5Data = [];
  const plot6Data = [];
  const plot7Data = [];
  const markers = [];
  const bgColors = [];
  const labels = [];
  const fillColors4_5 = [];
  const fillColors6_7 = [];
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    plot0Data.push({ time: t, value: plotCurrent ? dailySwingLowTop[i] : NaN });
    plot1Data.push({ time: t, value: plotCurrent ? dailySwingLowBot[i] : NaN });
    plot2Data.push({ time: t, value: plotCurrent ? dailySwingHighTop[i] : NaN });
    plot3Data.push({ time: t, value: plotCurrent ? dailySwingHighBot[i] : NaN });
    plot4Data.push({ time: t, value: prevSwingLowTop[i] });
    plot5Data.push({ time: t, value: prevSwingLowBot[i] });
    plot6Data.push({ time: t, value: prevSwingHighTop[i] });
    plot7Data.push({ time: t, value: prevSwingHighBot[i] });
    fillColors4_5.push(
      isNaN(prevSwingLowTop[i]) || isNaN(prevSwingLowBot[i]) ? "transparent" : "rgba(255,0,0,0.3)"
    );
    fillColors6_7.push(
      isNaN(prevSwingHighTop[i]) || isNaN(prevSwingHighBot[i]) ? "transparent" : "rgba(0,255,0,0.3)"
    );
    if (markSwings && confirmedSwingLow[i]) {
      markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: "#FF0000", text: "" });
    }
    if (markSwings && confirmedSwingHigh[i]) {
      markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: "#00FF00", text: "" });
    }
    if (markGreaterSwings) {
      const higherSwingHigh = !isNaN(prevSwingHighTop[i]) && !isNaN(prevSwingHighTop2[i]) && prevSwingHighTop[i] > prevSwingHighTop2[i];
      const lowerSwingLow = !isNaN(prevSwingLowBot[i]) && !isNaN(prevSwingLowBot2[i]) && prevSwingLowBot[i] < prevSwingLowBot2[i];
      if (higherSwingHigh && newDay[i]) {
        markers.push({
          time: t,
          position: "aboveBar",
          shape: "labelDown",
          color: "#008000",
          text: "HSH"
        });
        const hshMid = (prevSwingHighBot[i] + prevSwingHighTop[i]) / 2;
        if (!isNaN(hshMid)) {
          labels.push({
            time: t,
            price: hshMid,
            text: "Higher Swing High",
            color: "#008000",
            textColor: "#FFFFFF",
            style: "label_left",
            size: "small"
          });
        }
      }
      if (lowerSwingLow && newDay[i]) {
        markers.push({
          time: t,
          position: "belowBar",
          shape: "labelUp",
          color: "#FF0000",
          text: "LSL"
        });
        const lslMid = (prevSwingLowBot[i] + prevSwingLowTop[i]) / 2;
        if (!isNaN(lslMid)) {
          labels.push({
            time: t,
            price: lslMid,
            text: "Lower Swing Low",
            color: "#FF0000",
            textColor: "#FFFFFF",
            style: "label_left",
            size: "small"
          });
        }
      }
    }
    if (markNewDay && newDay[i]) {
      bgColors.push({ time: t, color: "rgba(255,255,0,0.2)" });
    }
  }
  const alertCalls = [];
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const p = i > 0 ? bars[i - 1] : void 0;
    const open1 = p ? p.open : NaN;
    const close1 = p ? p.close : NaN;
    const intoHigh = (bottom) => regionMustClose ? open1 < bottom && close1 >= bottom : b.open < bottom && b.high >= bottom;
    const intoLow = (top) => regionMustClose ? open1 > top && close1 <= top : b.open > top && b.low <= top;
    const call = (message) => alertCalls.push({ time: b.time, message, freq: "once_per_bar" });
    if (intoHigh(prevSwingHighBot[i]))
      call("Pushing up into yesterday's swing high region");
    if (intoLow(prevSwingLowTop[i]))
      call("Pushing down into yesterday's swing low region");
    if (intoHigh(dailySwingHighBot[i]))
      call("Pushing up into current swing high region");
    if (intoLow(dailySwingLowTop[i]))
      call("Pushing down into current swing low region");
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      "plot0": plot0Data,
      "plot1": plot1Data,
      "plot2": plot2Data,
      "plot3": plot3Data,
      "plot4": plot4Data,
      "plot5": plot5Data,
      "plot6": plot6Data,
      "plot7": plot7Data
    },
    fills: [
      { plot1: "plot4", plot2: "plot5", options: { color: "rgba(255,0,0,0.3)" }, colors: fillColors4_5 },
      { plot1: "plot6", plot2: "plot7", options: { color: "rgba(0,255,0,0.3)" }, colors: fillColors6_7 }
    ],
    markers,
    bgColors,
    labels,
    alertCalls
  };
}
var IntradayVolumeSwings = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  IntradayVolumeSwings,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
