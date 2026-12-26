import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/setup-9-1-ema-50.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  typeMa1: "EMA",
  len: 9,
  showMa2: true,
  typeMa2: "EMA",
  len2: 50
};
var inputConfig = [
  { id: "typeMa1", type: "string", title: "MA 1 Type", defval: "EMA", options: ["EMA", "SMA"] },
  { id: "len", type: "int", title: "MA 1 Length", defval: 9, min: 1 },
  { id: "showMa2", type: "bool", title: "Show MA 2", defval: true },
  { id: "typeMa2", type: "string", title: "MA 2 Type", defval: "EMA", options: ["EMA", "SMA"] },
  { id: "len2", type: "int", title: "MA 2 Length", defval: 50, min: 1 }
];
var GREEN = String(color.new("#1cff78", 0));
var GREEN_60 = String(color.new("#1cff78", 60));
var RED = String(color.new("#FF0000", 0));
var RED_60 = String(color.new("#FF0000", 60));
var YELLOW = String(color.new("#ffeb3b", 0));
var PURPLE = String(color.new("#9C27B0", 0));
var plotConfig = [
  { id: "plot0", title: "Moving Average 1 (9.1)", color: GREEN, lineWidth: 2 },
  { id: "plot1", title: "Moving Average 2", color: PURPLE, lineWidth: 2 },
  { id: "plot2", title: "Buy Entry Level", color: GREEN, lineWidth: 1, style: "linebr" },
  { id: "plot3", title: "Buy Stop Level", color: GREEN_60, lineWidth: 1, style: "linebr" },
  { id: "plot4", title: "Sell Entry Level", color: RED, lineWidth: 1, style: "linebr" },
  { id: "plot5", title: "Sell Stop Level", color: RED_60, lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Setup 9.1 (Larry Williams) + EMA 50",
  shortTitle: "Setup 9.1 (Larry Williams) + EMA 50",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const getMa = (type, length) => type === "EMA" ? taStep.ema(length) : new WindowSma(length);
  return {
    init() {
      const ma1 = getMa(cfg.typeMa1, cfg.len);
      const ma2 = getMa(cfg.typeMa2, cfg.len2);
      const s = {
        ma1,
        ma2,
        ma1Arr: [],
        plots: [[], [], [], [], [], []],
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [ma1, ma2],
        vars: { buyTrigger: NaN, buyStop: NaN, sellTrigger: NaN, sellStop: NaN, prevUp: false, prevDown: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [s.ma1Arr, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const ma1 = s.ma1.step(b.close);
      const ma2 = s.ma2.step(b.close);
      s.ma1Arr[i] = ma1;
      const prevMa = i > 0 ? s.ma1Arr[i - 1] : NaN;
      const ma1up = gt(ma1, prevMa);
      const ma1down = lt(ma1, prevMa);
      const maColor = ma1up ? GREEN : ma1down ? RED : YELLOW;
      const buySignal = ma1up && !v.prevUp;
      const sellSignal = ma1down && !v.prevDown;
      v.prevUp = ma1up;
      v.prevDown = ma1down;
      s.flags[0][i] = buySignal;
      s.flags[1][i] = sellSignal;
      if (buySignal)
        s.times[0].push(b.time);
      if (sellSignal)
        s.times[1].push(b.time);
      if (buySignal) {
        v.buyTrigger = b.high;
        v.buyStop = b.low;
      } else if (!ma1up) {
        v.buyTrigger = NaN;
        v.buyStop = NaN;
      }
      if (sellSignal) {
        v.sellTrigger = b.low;
        v.sellStop = b.high;
      } else if (!ma1down) {
        v.sellTrigger = NaN;
        v.sellStop = NaN;
      }
      if (sellSignal && lt(b.close, b.open))
        s.barColors.push({ time: b.time, color: RED });
      else if (buySignal && gt(b.close, b.open))
        s.barColors.push({ time: b.time, color: GREEN });
      if (buySignal) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "arrowUp",
          color: GREEN,
          size: "small",
          text: "BUY 9.1",
          textColor: GREEN
        });
      }
      if (sellSignal) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "arrowDown",
          color: RED,
          size: "small",
          text: "SELL 9.1",
          textColor: RED
        });
      }
      const p = s.plots;
      p[0][i] = { time: b.time, value: ma1, color: maColor };
      p[1][i] = { time: b.time, value: cfg.showMa2 ? ma2 : NaN, color: PURPLE };
      p[2][i] = { time: b.time, value: v.buyTrigger, color: GREEN };
      p[3][i] = { time: b.time, value: v.buyStop, color: GREEN_60 };
      p[4][i] = { time: b.time, value: v.sellTrigger, color: RED };
      p[5][i] = { time: b.time, value: v.sellStop, color: RED_60 };
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice()
        },
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(buySignal, "9.1 Buy Alert") / alertcondition(sellSignal, "9.1 Sell Alert")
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
  { id: "alert0", title: "9.1 Buy Alert", message: "9.1 Setup - BUY Signal" },
  { id: "alert1", title: "9.1 Sell Alert", message: "9.1 Setup - SELL Signal" }
];
var Setup91Ema50 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  Setup91Ema50,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
