import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tma-overlay.ts
import { taStep, time, color } from "oakscriptjs";
var defaultInputs = {
  show100: true,
  trendFill: true,
  showBearStrike: true,
  showBullStrike: true,
  showBearEngulfing: true,
  showBullEngulfing: true,
  showSession: true,
  timezone: "America/Chicago",
  label: "CME Open",
  startHour: 7,
  startMinute: 0,
  sessionStartHour: 8,
  sessionStartMinute: 30,
  sessionEndHour: 12,
  sessionEndMinute: 0,
  rangeColor: "#1976D21F",
  showMon: true,
  showTue: true,
  showWed: true,
  showThu: true,
  showFri: true,
  showSat: false,
  showSun: false
};
var MA_GROUP = "Smoothed MA Inputs";
var STRIKE_GROUP = "3 Line Strike";
var CANDLE_GROUP = "Big A$$ Candles";
var SESSION_GROUP = "Trade Session";
var inputConfig = [
  { id: "show100", type: "bool", title: "Show 100 Line", defval: true, group: MA_GROUP },
  { id: "trendFill", type: "bool", title: "Show Trend Fill", defval: true, group: MA_GROUP },
  { id: "showBearStrike", type: "bool", title: "Show Bearish 3 Line Strike", defval: true, group: STRIKE_GROUP },
  { id: "showBullStrike", type: "bool", title: "Show Bullish 3 Line Strike", defval: true, group: STRIKE_GROUP },
  { id: "showBearEngulfing", type: "bool", title: "Show Bearish Big A$$ Candles", defval: true, group: CANDLE_GROUP },
  { id: "showBullEngulfing", type: "bool", title: "Show Bullish Big A$$ Candles", defval: true, group: CANDLE_GROUP },
  { id: "showSession", type: "bool", title: "Show Trade Session", defval: true, group: SESSION_GROUP },
  {
    id: "timezone",
    type: "string",
    title: "Timezone",
    defval: "America/Chicago",
    group: SESSION_GROUP,
    options: ["Asia/Sydney", "Asia/Tokyo", "Europe/Frankfurt", "Europe/London", "UTC", "America/New_York", "America/Chicago"]
  },
  { id: "label", type: "string", title: "Label", defval: "CME Open", group: SESSION_GROUP, tooltip: "For easy identification" },
  { id: "startHour", type: "int", title: "analysis Start hour", defval: 7, min: 0, max: 23, group: SESSION_GROUP },
  { id: "startMinute", type: "int", title: "analysis Start minute", defval: 0, min: 0, max: 59, group: SESSION_GROUP },
  { id: "sessionStartHour", type: "int", title: "Session Start hour", defval: 8, min: 0, max: 23, group: SESSION_GROUP },
  { id: "sessionStartMinute", type: "int", title: "Session Start minute", defval: 30, min: 0, max: 59, group: SESSION_GROUP },
  { id: "sessionEndHour", type: "int", title: "Session End hour", defval: 12, min: 0, max: 23, group: SESSION_GROUP },
  { id: "sessionEndMinute", type: "int", title: "Session End minute", defval: 0, min: 0, max: 59, group: SESSION_GROUP },
  { id: "rangeColor", type: "color", title: "Color", defval: "#1976D21F", group: SESSION_GROUP },
  { id: "showMon", type: "bool", title: "Monday", defval: true, group: SESSION_GROUP },
  { id: "showTue", type: "bool", title: "Tuesday", defval: true, group: SESSION_GROUP },
  { id: "showWed", type: "bool", title: "Wednesday", defval: true, group: SESSION_GROUP },
  { id: "showThu", type: "bool", title: "Thursday", defval: true, group: SESSION_GROUP },
  { id: "showFri", type: "bool", title: "Friday", defval: true, group: SESSION_GROUP },
  { id: "showSat", type: "bool", title: "Saturday", defval: false, group: SESSION_GROUP },
  { id: "showSun", type: "bool", title: "Sunday", defval: false, group: SESSION_GROUP }
];
var GREEN = "#4CAF50";
var RED = "#FF5252";
var BLUE = "#2196F3";
var plotConfig = [
  { id: "plot0", title: "21 SMMA", color: "#FFFFFF", lineWidth: 2 },
  { id: "plot1", title: "50 SMMA", color: "#6AFF00", lineWidth: 2 },
  { id: "plot2", title: "100 SMMA", color: "#FFEB3B", lineWidth: 2 },
  { id: "plot3", title: "200 SMMA", color: "#FF0500", lineWidth: 2 },
  // plot(ema2, color = #2ecc71, transp = 100, editable = false): a fully transparent line, used by the fill
  { id: "plot4", title: "EMA(2)", color: String(color.new("#2ECC71", 100)), lineWidth: 1 }
];
var metadata = {
  title: "TMA Overlay",
  shortTitle: "TMA Overlay",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var SMMA_LENGTHS = [21, 50, 100, 200];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fillUp = String(color.new(GREEN, 85));
  const fillDown = String(color.new(RED, 85));
  const tz = cfg.timezone;
  const days = [cfg.showSun, cfg.showMon, cfg.showTue, cfg.showWed, cfg.showThu, cfg.showFri, cfg.showSat];
  return {
    init() {
      const smas = SMMA_LENGTHS.map(() => taStep.sma());
      const ema = taStep.ema(2);
      const s = {
        smas,
        ema,
        smma: [[], [], [], []],
        lines: [[], [], [], [], []],
        fillColors: [],
        markers: [],
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [...smas, ema],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [...s.smma, ...s.lines, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time0 = b.time;
      if (i === 0) {
        try {
          time.year(b.time * 1e3, tz);
        } catch {
          throw new Error(`Incorrect \`timezone\` value for the year() function: "${tz}". The value must be a string in either UTC/GMT notation (e.g. "UTC-5", "GMT+0530") or an IANA time zone database name (e.g. "America/New_York").`);
        }
      }
      for (let k = 0; k < 4; k++) {
        const len = SMMA_LENGTHS[k];
        const out = s.smma[k];
        const sma = s.smas[k].step(b.close, len);
        const prev = i > 0 ? out[i - 1] : NaN;
        out[i] = isNaN(prev) ? sma : (prev * (len - 1) + b.close) / len;
      }
      const ema2 = s.ema.step(b.close);
      const smma4 = s.smma[3][i];
      s.lines[0][i] = { time: time0, value: s.smma[0][i] };
      s.lines[1][i] = { time: time0, value: s.smma[1][i] };
      s.lines[2][i] = { time: time0, value: cfg.show100 ? s.smma[2][i] : NaN };
      s.lines[3][i] = { time: time0, value: smma4 };
      s.lines[4][i] = { time: time0, value: ema2 };
      s.fillColors[i] = cfg.trendFill && gt(ema2, smma4) ? fillUp : cfg.trendFill && lt(ema2, smma4) ? fillDown : "transparent";
      const O = (j) => j >= 0 ? bars[j].open : NaN;
      const C = (j) => j >= 0 ? bars[j].close : NaN;
      const bearSig = gt(C(i - 3), O(i - 3)) && gt(C(i - 2), O(i - 2)) && gt(C(i - 1), O(i - 1)) && lt(C(i), O(i - 1));
      const bullSig = lt(C(i - 3), O(i - 3)) && lt(C(i - 2), O(i - 2)) && lt(C(i - 1), O(i - 1)) && gt(C(i), O(i - 1));
      if (cfg.showBullStrike && bullSig) {
        s.markers.push({ time: time0, position: "belowBar", shape: "triangleUp", color: GREEN, size: "small", text: "3s-Bull", textColor: BLUE });
      }
      if (cfg.showBearStrike && bearSig) {
        s.markers.push({ time: time0, position: "aboveBar", shape: "triangleDown", color: RED, size: "small", text: "3s-Bear", textColor: BLUE });
      }
      const bullishEngulfing = le(O(i), C(i - 1)) && lt(O(i), O(i - 1)) && gt(C(i), O(i - 1));
      const bearishEngulfing = ge(O(i), C(i - 1)) && gt(O(i), O(i - 1)) && lt(C(i), O(i - 1));
      s.flags[0][i] = bullishEngulfing;
      s.flags[1][i] = bearishEngulfing;
      if (bullishEngulfing)
        s.times[0].push(time0);
      if (bearishEngulfing)
        s.times[1].push(time0);
      if (cfg.showBullEngulfing && bullishEngulfing) {
        s.markers.push({ time: time0, position: "belowBar", shape: "triangleUp", color: GREEN, size: "tiny" });
      }
      if (cfg.showBearEngulfing && bearishEngulfing) {
        s.markers.push({ time: time0, position: "aboveBar", shape: "triangleDown", color: RED, size: "tiny" });
      }
      if (!cfg.showSession)
        return;
      const ms = time0 * 1e3;
      const y = time.year(ms, tz);
      const mo = time.month(ms, tz);
      const d = time.dayofmonth(ms, tz);
      const dow = time.dayofweek(ms, tz);
      const dayOn = days[dow - 1];
      if (!dayOn)
        return;
      const endTime = time.timestamp(tz, y, mo, d, cfg.sessionEndHour, cfg.sessionEndMinute);
      const startTime = time.timestamp(tz, y, mo, d, cfg.startHour, cfg.startMinute);
      const startTime2 = time.timestamp(tz, y, mo, d, cfg.sessionStartHour, cfg.sessionStartMinute);
      if (startTime <= ms && ms <= endTime)
        s.bgColors.push({ id: "bgcolor0", time: time0, color: cfg.rangeColor });
      if (startTime2 <= ms && ms <= endTime)
        s.bgColors.push({ id: "bgcolor1", time: time0, color: cfg.rangeColor });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.lines[0].slice(),
          plot1: s.lines[1].slice(),
          plot2: s.lines[2].slice(),
          plot3: s.lines[3].slice(),
          plot4: s.lines[4].slice()
        },
        fills: [{ plot1: "plot4", plot2: "plot3", options: { title: "Trend Fill" }, colors: s.fillColors.slice() }],
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(bullishEngulfing, "Bullish Engulfing") / alertcondition(bearishEngulfing, "Bearish Engulfing")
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
  { id: "alert0", title: "Bullish Engulfing", message: "[CurrencyPair] [TimeFrame], Bullish candle engulfing previous candle" },
  { id: "alert1", title: "Bearish Engulfing", message: "[CurrencyPair] [TimeFrame], Bearish candle engulfing previous candle" }
];
var TmaOverlay = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TmaOverlay,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
