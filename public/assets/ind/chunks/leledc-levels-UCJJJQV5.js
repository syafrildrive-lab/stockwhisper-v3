import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/leledc-levels.ts
var defaultInputs = {
  length: 40,
  bars: 10
};
var inputConfig = [
  { id: "length", type: "int", title: "Swing Length", defval: 40, min: 1 },
  { id: "bars", type: "int", title: "Exhaustion Bar Count", defval: 10, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Close", color: "transparent", lineWidth: 0, display: "none" },
  { id: "plot1", title: "Resistance Level", color: "#FF0000", lineWidth: 2 },
  { id: "plot2", title: "Support Level", color: "#138484", lineWidth: 2 }
];
var metadata = {
  title: "Leledc Levels",
  shortTitle: "Leledc",
  overlay: true
};
function study(inputs) {
  const { length, bars: barCount } = { ...defaultInputs, ...inputs };
  const lookback = 4;
  return {
    init() {
      const highest = new WindowExtreme(false, length);
      const lowest = new WindowExtreme(true, length);
      const s = {
        highest,
        lowest,
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [highest, lowest],
        vars: { bindex: 0, sindex: 0, resistance: NaN, support: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const hh = s.highest.step(b.high);
      const ll = s.lowest.step(b.low);
      s.plot0[i] = { time, value: NaN };
      s.flags[0][i] = false;
      s.flags[1][i] = false;
      if (i < lookback) {
        s.plot1[i] = { time, value: NaN };
        s.plot2[i] = { time, value: NaN };
        return;
      }
      const close = b.close;
      const open = b.open;
      const high = b.high;
      const low = b.low;
      const closePrev = bars[i - lookback].close;
      if (close > closePrev)
        v.bindex++;
      if (close < closePrev)
        v.sindex++;
      let lelex = 0;
      if (v.bindex > barCount && close < open && high >= hh) {
        v.bindex = 0;
        lelex = -1;
      }
      if (v.sindex > barCount && close > open && low <= ll) {
        v.sindex = 0;
        lelex = 1;
      }
      const up = lelex === 1 && !isNaN(low) && low !== 0;
      const down = lelex === -1 && !isNaN(high) && high !== 0;
      s.flags[0][i] = up;
      s.flags[1][i] = down;
      if (up)
        s.times[0].push(time);
      if (down)
        s.times[1].push(time);
      if (lelex === -1) {
        s.markers.push({ time, position: "aboveBar", shape: "triangleDown", color: "#EF5350", text: "Top" });
        s.barColors.push({ time, color: "#EF5350" });
      } else if (lelex === 1) {
        s.markers.push({ time, position: "belowBar", shape: "triangleUp", color: "#26A69A", text: "Bot" });
        s.barColors.push({ time, color: "#26A69A" });
      } else {
        const bullish = close > closePrev;
        s.barColors.push({ time, color: bullish ? "rgba(38,166,154,0.3)" : "rgba(239,83,80,0.3)" });
      }
      if (close < open && lelex !== 0) {
        v.resistance = high;
      }
      if (close > open && lelex !== 0) {
        v.support = low;
      }
      s.plot1[i] = { time, value: isNaN(v.resistance) ? NaN : v.resistance };
      s.plot2[i] = { time, value: isNaN(v.support) ? NaN : v.support };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() },
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "Up", message: "Alert Fired!" },
  { id: "alert1", title: "Down", message: "Alert Fired!" }
];
var LeledcLevels = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  LeledcLevels,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
