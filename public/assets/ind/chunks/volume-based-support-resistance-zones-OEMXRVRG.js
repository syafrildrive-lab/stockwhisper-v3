import {
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";
import {
  tickerOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";

// src/community/volume-based-support-resistance-zones.ts
import {
  ta,
  Series,
  color,
  timeframe,
  barInterval,
  barTime,
  line,
  linefill,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  extendLines1: true,
  extActive: true,
  showLabel: true,
  labelLoc: "Right",
  labelOffset: 15,
  showHL: true,
  showClose: true,
  lineStyleHL: "Solid",
  lineWidthHL: 1,
  lineStyleClose: "Solid",
  lineWidthClose: 1,
  tf1Menu: "S/R Zones",
  tf1Input: "Chart",
  tf1VolMA: 6,
  tf1NumZones: 30,
  tf1ExtRight: false,
  tf1ResLinesColor: "rgba(255, 82, 82, 0.8)",
  tf1ResZoneColor: "rgba(255, 82, 82, 0.1)",
  tf1SupLinesColor: "rgba(0, 230, 118, 0.8)",
  tf1SupZoneColor: "rgba(0, 230, 118, 0.1)",
  tf1Alerts: "None",
  tf2Menu: "S/R Zones",
  tf2Input: "4h",
  tf2VolMA: 6,
  tf2NumZones: 30,
  tf2ExtRight: false,
  tf2ResLinesColor: "rgba(224, 64, 251, 0.8)",
  tf2ResZoneColor: "rgba(224, 64, 251, 0.1)",
  tf2SupLinesColor: "rgba(76, 175, 80, 0.8)",
  tf2SupZoneColor: "rgba(76, 175, 80, 0.1)",
  tf2Alerts: "None",
  tf3Menu: "S/R Zones",
  tf3Input: "D",
  tf3VolMA: 6,
  tf3NumZones: 30,
  tf3ExtRight: false,
  tf3ResLinesColor: "rgba(255, 152, 0, 0.8)",
  tf3ResZoneColor: "rgba(255, 152, 0, 0.1)",
  tf3SupLinesColor: "rgba(41, 98, 255, 0.8)",
  tf3SupZoneColor: "rgba(41, 98, 255, 0.1)",
  tf3Alerts: "None",
  tf4Menu: "S/R Zones",
  tf4Input: "W",
  tf4VolMA: 6,
  tf4NumZones: 30,
  tf4ExtRight: false,
  tf4ResLinesColor: "rgba(136, 14, 79, 0.8)",
  tf4ResZoneColor: "rgba(136, 14, 79, 0.1)",
  tf4SupLinesColor: "rgba(0, 137, 123, 0.8)",
  tf4SupZoneColor: "rgba(0, 137, 123, 0.1)",
  tf4Alerts: "None"
};
var GENERAL = "*** General Settings ***";
var MENU_OPTIONS = ["S/R", "S/R Zones", "Disable"];
var STYLE_OPTIONS = ["Solid", "Dotted", "Dashed"];
var TF_OPTIONS = ["1m", "3m", "5m", "15m", "30m", "45m", "1h", "2h", "3h", "4h", "6h", "8h", "12h", "D", "3D", "W", "2W", "1M", "12M"];
var ALERT_OPTIONS = [
  "None",
  "Price Enters Resistance Zone",
  "Price Enters Support Zone",
  "Price Enters Either S/R Zone",
  "Price Breaks Up Resistance",
  "Price Breaks Down Support",
  "Price Breaks Either S/R",
  "New S/R Zone Found",
  "All Alerts On"
];
var ALERT_TOOLTIP = "Select the type of alert you would like, then save settings. On chart, right click on SR indicator and click 'Add Alert' then save. If you would like to change the alert, delete existing alert, change alert settings on indicator, then create new alert";
function timeFrameInputs(k) {
  const group = `*** Time Frame ${k} ***`;
  const d = defaultInputs;
  const id = (name) => `tf${k}${name}`;
  return [
    { id: id("Menu"), type: "string", title: "Display Lines Only, With Zones, or Disable     ", defval: d[id("Menu")], options: MENU_OPTIONS, group },
    { id: id("Input"), type: "string", title: `Time Frame ${k}`, defval: d[id("Input")], options: k === 1 ? ["Chart", ...TF_OPTIONS] : TF_OPTIONS, group },
    { id: id("VolMA"), type: "int", title: "Volume MA - Threshold", defval: 6, group },
    {
      id: id("NumZones"),
      type: "int",
      title: "Number of Zones Back",
      defval: 30,
      min: 1,
      max: 100,
      group,
      tooltip: `Change how many zones back you would like on the chart for time frame ${k} (this number applies to both # of support zones and # of resistance zones back). Be mindful of setting too high with other zones, as the maximum total lines allowed on the chart is 500.`
    },
    { id: id("ExtRight"), type: "bool", title: "Extend S/R Zones to Right", defval: false, group },
    { id: id("ResLinesColor"), type: "color", title: "Resistance Lines Color", defval: d[id("ResLinesColor")], inline: "1", group },
    { id: id("ResZoneColor"), type: "color", title: "Resistance Zone Color", defval: d[id("ResZoneColor")], inline: "2", group },
    { id: id("SupLinesColor"), type: "color", title: "        Support Lines Color", defval: d[id("SupLinesColor")], inline: "1", group },
    { id: id("SupZoneColor"), type: "color", title: "         Support Zone Color", defval: d[id("SupZoneColor")], inline: "2", group },
    { id: id("Alerts"), type: "string", title: "Alerts", defval: "None", options: ALERT_OPTIONS, tooltip: ALERT_TOOLTIP, group }
  ];
}
var inputConfig = [
  { id: "extendLines1", type: "bool", title: "Extend all S/R Zones to Next Zone", defval: true, inline: "extline", group: GENERAL },
  { id: "extActive", type: "bool", title: "Extend active S/R Zones to Right", defval: true, inline: "extline", group: GENERAL },
  { id: "showLabel", type: "bool", title: "Show Time Frame Label?", defval: true, group: GENERAL },
  { id: "labelLoc", type: "string", title: "Label Location", defval: "Right", options: ["Left", "Right"], inline: "1", group: GENERAL },
  {
    id: "labelOffset",
    type: "int",
    title: "  Right Label Offset",
    defval: 15,
    inline: "1",
    group: GENERAL,
    tooltip: "Adjust how far to the right you'd like the time frame label to appear."
  },
  { id: "showHL", type: "bool", title: "Show High/Low Line     ", defval: true, inline: "1b", group: GENERAL },
  { id: "showClose", type: "bool", title: "Show Open/Close Line", defval: true, inline: "1b", group: GENERAL },
  { id: "lineStyleHL", type: "string", title: "Line Style (H/L)", defval: "Solid", options: STYLE_OPTIONS, inline: "2", group: GENERAL },
  { id: "lineWidthHL", type: "int", title: "  Line Width (H/L)", defval: 1, inline: "2", group: GENERAL },
  { id: "lineStyleClose", type: "string", title: "Line Style (O/C)", defval: "Solid", options: STYLE_OPTIONS, inline: "3", group: GENERAL },
  { id: "lineWidthClose", type: "int", title: "  Line Width (O/C)", defval: 1, inline: "3", group: GENERAL },
  ...timeFrameInputs(1),
  ...timeFrameInputs(2),
  ...timeFrameInputs(3),
  ...timeFrameInputs(4)
];
var plotConfig = [];
var metadata = {
  title: "Volume-based Support & Resistance Zones V2",
  shortTitle: "Vol S/R Zones V2",
  overlay: true
};
var MAX_LINES = 500;
var MAX_BARS_BACK = 4999;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var neq = (a, b) => Number.isNaN(a) || Number.isNaN(b) ? null : Math.abs(a - b) > EPS;
var TF_STRING = {
  "1m": "1",
  "3m": "3",
  "5m": "5",
  "15m": "15",
  "30m": "30",
  "45m": "45",
  "1h": "60",
  "2h": "120",
  "3h": "180",
  "4h": "240",
  "6h": "360",
  "8h": "480",
  "12h": "720",
  D: "D",
  "3D": "3D",
  W: "W",
  "2W": "2W",
  "1M": "1M",
  "12M": "12M"
};
function resInMinutes(tf) {
  const info = timeframe.info(tf);
  const unit = info.isseconds ? 1 / 60 : info.isminutes ? 1 : info.isdaily ? 60 * 24 : info.isweekly ? 60 * 24 * 7 : info.ismonthly ? 60 * 24 * 30.4375 : NaN;
  return info.multiplier * unit;
}
function fractals(tfBars, volLen) {
  const m = tfBars.length;
  const vol = tfBars.map((b) => b.volume ?? NaN);
  const volMA = ta.sma(Series.fromArray(tfBars, vol), volLen).toArray().map((v) => v ?? NaN);
  const H = (i) => i >= 0 ? tfBars[i].high : NaN;
  const L = (i) => i >= 0 ? tfBars[i].low : NaN;
  const fractalUp = [];
  const fractalDown = [];
  const upZone = [];
  const downZone = [];
  for (let i = 0; i < m; i++) {
    const volOk = i >= 3 && gt(vol[i - 3], volMA[i - 3]);
    const up = gt(H(i - 3), H(i - 4)) && gt(H(i - 4), H(i - 5)) && lt(H(i - 2), H(i - 3)) && lt(H(i - 1), H(i - 2)) && volOk;
    const down = lt(L(i - 3), L(i - 4)) && lt(L(i - 4), L(i - 5)) && gt(L(i - 2), L(i - 3)) && gt(L(i - 1), L(i - 2)) && volOk;
    const prev = (a) => i > 0 ? a[i - 1] : NaN;
    const o3 = i >= 3 ? tfBars[i - 3].open : NaN;
    const c3 = i >= 3 ? tfBars[i - 3].close : NaN;
    fractalUp.push(up ? H(i - 3) : prev(fractalUp));
    fractalDown.push(down ? L(i - 3) : prev(fractalDown));
    upZone.push(up && ge(c3, o3) ? c3 : up && lt(c3, o3) ? o3 : prev(upZone));
    downZone.push(down && ge(c3, o3) ? o3 : down && lt(c3, o3) ? c3 : prev(downZone));
  }
  return { fractalUp, fractalDown, upZone, downZone };
}
function higherTimeframe(bars, starts, tf) {
  const n = bars.length;
  const ms = n > 0 && bars[0].time >= 1e12;
  const everyDay = bars.some((b) => {
    const wd = new Date(ms ? b.time : b.time * 1e3).getUTCDay();
    return wd === 0 || wd === 6;
  });
  const interval = barInterval(bars);
  const closeStarts = everyDay ? periodStarts(bars.map((b) => ({ time: b.time + interval })), tf) : [];
  const tfBars = [];
  const latest = [];
  let done = -1;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    if (i === 0 || starts[i] !== starts[i - 1]) {
      done = tfBars.length - 1;
      tfBars.push({ time: starts[i], open: b.open, high: b.high, low: b.low, close: b.close, volume: b.volume ?? NaN });
    } else {
      const last = tfBars[tfBars.length - 1];
      last.high = Math.max(last.high, b.high);
      last.low = Math.min(last.low, b.low);
      last.close = b.close;
      last.volume = (last.volume ?? NaN) + (b.volume ?? NaN);
    }
    const ends = i === n - 1 || starts[i + 1] !== starts[i];
    const reaches = everyDay ? closeStarts[i] !== starts[i] : i < n - 1;
    if (ends && reaches)
      done = tfBars.length - 1;
    latest.push(done);
  }
  return { tfBars, latest };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const result = (lines2, labels2, linefills2, tables2, alertCalls2 = []) => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: lines2,
    labels: labels2,
    linefills: linefills2,
    tables: tables2,
    alertCalls: alertCalls2
  });
  const chartTf = chartTimeframe(bars, chart);
  if (n === 0 || chartTf === "")
    return result([], [], [], []);
  const styleOf = (s) => s === "Dotted" ? "dotted" : s === "Dashed" ? "dashed" : "solid";
  const styleHL = styleOf(cfg.lineStyleHL);
  const styleClose = styleOf(cfg.lineStyleClose);
  const left = cfg.labelLoc === "Left";
  const right = cfg.labelLoc === "Right";
  const noColor = String(color.new(color.white, 100));
  const info = timeframe.info(chartTf);
  const period = info.multiplier === 1 && (info.isdaily || info.isweekly || info.ismonthly) ? chartTf.slice(1) : chartTf;
  const currentMinutes = resInMinutes(chartTf);
  const raw = cfg;
  const tfs = [1, 2, 3, 4].map((k) => {
    const get = (name) => raw[`tf${k}${name}`];
    const input = get("Input");
    const menu = get("Menu");
    const numZones = get("NumZones");
    const tf = input === "Chart" ? period : TF_STRING[input];
    if (tf === void 0)
      throw new RangeError(`Unsupported time frame "${input}"`);
    const minutes = resInMinutes(tf);
    const base = {
      input,
      menuOn: menu === "S/R Zones" || menu === "S/R",
      zones: menu === "S/R Zones",
      numZones,
      extRight: get("ExtRight"),
      resLines: get("ResLinesColor"),
      resZone: get("ResZoneColor"),
      supLines: get("SupLinesColor"),
      supZone: get("SupZoneColor"),
      upperRes: new Array(numZones).fill(null),
      lowerRes: new Array(numZones).fill(null),
      upperSup: new Array(numZones).fill(null),
      lowerSup: new Array(numZones).fill(null),
      resLabel: null,
      supLabel: null,
      upChanged: false,
      downChanged: false,
      newBars: [],
      bb1: [],
      br: []
    };
    const na = () => new Array(n).fill(NaN);
    if (lt(minutes, currentMinutes)) {
      return { ...base, known: false, minutes: new Array(n).fill(minutes), fractalUp: na(), fractalDown: na(), resZoneAt: na(), supZoneAt: na(), starts: [] };
    }
    const volLen = get("VolMA");
    if (eq(minutes, currentMinutes)) {
      const f2 = fractals(bars, volLen);
      return {
        ...base,
        known: true,
        minutes: new Array(n).fill(minutes),
        fractalUp: f2.fractalUp,
        fractalDown: f2.fractalDown,
        resZoneAt: f2.upZone,
        supZoneAt: f2.downZone,
        starts: bars.map((b) => b.time)
      };
    }
    const exchange = securityBars(bars, tf, chart);
    const starts = exchange ? exchange.starts : periodStarts(bars, tf);
    const { tfBars, latest } = exchange ? { tfBars: exchange.htf, latest: exchange.latest } : higherTimeframe(bars, starts, tf);
    const f = fractals(tfBars, volLen);
    const map = (values) => latest.map((p) => p < 0 ? NaN : values[p]);
    return {
      ...base,
      known: true,
      minutes: latest.map((p) => p < 0 ? NaN : minutes),
      fractalUp: map(f.fractalUp),
      fractalDown: map(f.fractalDown),
      resZoneAt: map(f.upZone),
      supZoneAt: map(f.downZone),
      starts
    };
  });
  resetDrawings({ line: MAX_LINES });
  const filled = /* @__PURE__ */ new Map();
  const pushLine = (arr, tf, x1, y, i, col, style, width) => {
    const l = line.new(x1, y, i, y, "bar_index", "right", col, style, width);
    const prev = arr[tf.numZones - 1];
    if (prev) {
      line.set_extend(prev, tf.extRight ? "right" : "none");
      if (cfg.extendLines1)
        line.set_x2(prev, x1);
    }
    arr.push(l);
    const old = arr.shift();
    if (old)
      line.delete(old);
  };
  const zone = (tf, res, i, x1, labelX, text) => {
    const edge = res ? tf.fractalUp[i] : tf.fractalDown[i];
    const body = res ? tf.resZoneAt[i] : tf.supZoneAt[i];
    const col = res ? tf.resLines : tf.supLines;
    const upper = res ? tf.upperRes : tf.upperSup;
    const lower2 = res ? tf.lowerRes : tf.lowerSup;
    if (res) {
      if (cfg.showHL)
        pushLine(upper, tf, x1, edge, i, col, styleHL, cfg.lineWidthHL);
      if (cfg.showClose)
        pushLine(lower2, tf, x1, body, i, col, styleClose, cfg.lineWidthClose);
    } else {
      if (cfg.showClose)
        pushLine(upper, tf, x1, body, i, col, styleClose, cfg.lineWidthClose);
      if (cfg.showHL)
        pushLine(lower2, tf, x1, edge, i, col, styleHL, cfg.lineWidthHL);
    }
    if (cfg.showLabel && left) {
      const l = { x: labelX, y: edge, text: text + (res ? "(R)" : "(S)"), color: noColor, textColor: col, style: "label_right" };
      if (res)
        tf.resLabel = l;
      else
        tf.supLabel = l;
    }
  };
  for (const tf of tfs) {
    if (!tf.known)
      continue;
    for (let i = 0; i < n; i++) {
      if (i > 0 && tf.starts[i] !== tf.starts[i - 1])
        tf.newBars.push(i);
      const c = tf.newBars.length;
      const bi1 = c >= 2 ? tf.newBars[c - 2] : NaN;
      const bi5 = c >= 6 ? tf.newBars[c - 6] : NaN;
      tf.bb1.push(i - bi1);
      tf.br.push(i - bi5 - (i - bi1));
    }
  }
  const highSeries = Series.fromArray(bars, bars.map((b) => b.high));
  const lowSeries = Series.fromArray(bars, bars.map((b) => b.low));
  const extremeCache = /* @__PURE__ */ new Map();
  const extremeBars = (tf, j, lowest) => {
    let values = extremeCache.get(tf);
    if (!values) {
      const lengths = Series.fromArray(bars, tf.br.map((v) => Number.isNaN(v) || v > MAX_BARS_BACK ? 1 : v));
      const arr = (s) => s.toArray().map((v) => v ?? NaN);
      values = { high: arr(ta.highestbars(highSeries, lengths)), low: arr(ta.lowestbars(lowSeries, lengths)) };
      extremeCache.set(tf, values);
    }
    return (lowest ? values.low : values.high)[j];
  };
  const extremeBack = (tf, i, lowest) => {
    const bb1 = tf.bb1[i];
    const br = tf.br[i];
    if (bb1 > MAX_BARS_BACK || bb1 + br > MAX_BARS_BACK)
      return MAX_BARS_BACK;
    const j = Number.isNaN(bb1) ? i : i - bb1;
    if (j < 0)
      return NaN;
    return Math.abs(extremeBars(tf, j, lowest)) + bb1;
  };
  const back = (i, k) => Number.isNaN(k) ? i : i - k >= 0 ? i - k : NaN;
  const namesAt = (i) => {
    const m1 = tfs[0].minutes[i];
    const tf1String = tfs[0].input === "Chart" ? period : TF_STRING[tfs[0].input];
    const tf1Text = ge(m1, 60) && lt(m1, 1440) ? `${m1 / 60}h` : lt(m1, 60) ? `${tf1String}m` : tf1String;
    return [tf1Text, tfs[1].input, tfs[2].input, tfs[3].input];
  };
  const lower = (message) => {
    throw new Error(`${message} is below the chart timeframe "${chartTf}": the chart bars do not carry its data.`);
  };
  try {
    for (let i = 0; i < n; i++) {
      setDrawingBar(i, i === n - 1);
      const chartOnLower = (tf) => !Number.isNaN(tf.minutes[i]) && !gt(currentMinutes, tf.minutes[i]);
      const chartEqual = (tf) => eq(currentMinutes, tf.minutes[i]) && tf.menuOn;
      const names = namesAt(i);
      const tf1Free = !chartEqual(tfs[1]) && !chartEqual(tfs[2]) && !chartEqual(tfs[3]);
      tfs.forEach((tf, k) => {
        const on = chartOnLower(tf) && (k > 0 || tf1Free);
        for (const res of [true, false]) {
          const f = res ? tf.fractalUp : tf.fractalDown;
          const changed = neq(f[i], i > 0 ? f[i - 1] : NaN);
          if (changed === true) {
            if (res)
              tf.upChanged = true;
            else
              tf.downChanged = true;
          }
          const everChanged = res ? tf.upChanged : tf.downChanged;
          if (tf.menuOn && changed === true && on) {
            const x1 = tf.input !== "Chart" ? back(i, extremeBack(tf, i, !res)) : back(i, 3);
            zone(tf, res, i, x1, tf.input !== "Chart" ? x1 : back(i, 2), names[k]);
          } else if (tf.menuOn && changed === null && on && !everChanged) {
            zone(tf, res, i, back(i, 3), back(i, 3), names[k]);
          }
          if (tf.zones) {
            const a = (res ? tf.upperRes : tf.upperSup)[tf.numZones - 1];
            const b = (res ? tf.lowerRes : tf.lowerSup)[tf.numZones - 1];
            if (a && b && !filled.get(a)?.has(b)) {
              if (!filled.has(a))
                filled.set(a, /* @__PURE__ */ new Set());
              filled.get(a).add(b);
              const live = line.all();
              if (live.includes(a) && live.includes(b))
                linefill.new(a, b, res ? tf.resZone : tf.supZone);
            }
          }
          if (cfg.showLabel && tf.menuOn && on && right) {
            const l = { x: i + cfg.labelOffset, y: f[i], text: names[k] + (res ? "(R)" : "(S)"), textColor: res ? tf.resLines : tf.supLines, style: "none" };
            if (res)
              tf.resLabel = l;
            else
              tf.supLabel = l;
          }
        }
        if (!cfg.extActive && i === n - 1) {
          for (const arr of [tf.upperRes, tf.lowerRes, tf.upperSup, tf.lowerSup]) {
            const l = arr[tf.numZones - 1];
            if (l) {
              line.set_extend(l, "none");
              line.set_x2(l, i);
            }
          }
        }
      });
      for (const res of [true, false]) {
        const suffix = res ? "(R)" : "(S)";
        const labelOf = (tf) => res ? tf.resLabel : tf.supLabel;
        for (const [hi, lo] of [[3, 2], [3, 1], [3, 0], [2, 1], [2, 0], [1, 0]]) {
          const a = tfs[hi];
          const b = tfs[lo];
          const fa = res ? a.fractalUp : a.fractalDown;
          const fb = res ? b.fractalUp : b.fractalDown;
          const menus = a.menuOn && b.menuOn;
          if (!menus)
            continue;
          if (chartOnLower(b) && (lo > 0 || chartOnLower(a)) && !chartEqual(a)) {
            if (!a.known && (labelOf(a) || labelOf(b)))
              lower(`Time Frame ${hi + 1} ("${a.input}", compared with Time Frame ${lo + 1})`);
            if (eq(fa[i], fb[i])) {
              const lb = labelOf(b);
              const la = labelOf(a);
              if (lb)
                lb.textColor = noColor;
              if (la)
                la.text = `${names[lo]}/${names[hi]}${suffix}`;
            }
          }
          if (left) {
            const la = labelOf(a);
            if (!a.known || !b.known) {
              if (la)
                lower(`Time Frame ${(a.known ? lo : hi) + 1} ("${(a.known ? b : a).input}", needed by the labels on the left)`);
            } else if (i > 0 && eq(fa[i - 1], fb[i - 1]) && neq(fa[i], fb[i]) === true && la) {
              la.text = `${names[hi]}${suffix}`;
            }
          }
        }
      }
    }
  } finally {
    setDrawingBar(null);
  }
  const alertCalls = [];
  const ticker = tickerOf(chart);
  const closes = bars.map((b) => b.close);
  const tfAlerts = tfs.map((tf, k) => {
    const sel = raw[`tf${k + 1}Alerts`];
    const all = sel === "All Alerts On";
    const enterRes = sel === "Price Enters Resistance Zone" || sel === "Price Enters Either S/R Zone" || all;
    const enterSup = sel === "Price Enters Support Zone" || sel === "Price Enters Either S/R Zone" || all;
    const breakRes = sel === "Price Breaks Either S/R" || all;
    const breakSup = sel === "Price Breaks Either S/R" || all;
    const newZone = sel === "New S/R Zone Found" || all;
    const any = enterRes || enterSup || breakRes || breakSup || newZone;
    if (any && !tf.known)
      lower(`Time Frame ${k + 1} ("${tf.input}", needed by its alerts)`);
    return {
      enterRes,
      enterSup,
      breakRes,
      breakSup,
      newZone,
      crosses: any ? [
        crossedOver(closes, tf.resZoneAt),
        crossedUnder(closes, tf.fractalUp),
        crossedUnder(closes, tf.supZoneAt),
        crossedOver(closes, tf.fractalDown),
        crossedOver(closes, tf.fractalUp),
        crossedUnder(closes, tf.fractalDown)
      ] : []
    };
  });
  for (let i = 0; i < n; i++) {
    const names = namesAt(i);
    const t = bars[i].time;
    const push = (text) => alertCalls.push({ time: t, message: `${ticker} - ${text}`, freq: "once_per_bar" });
    tfs.forEach((tf, k) => {
      const a = tfAlerts[k];
      if (a.crosses.length === 0)
        return;
      const [entersRes, testResAsSup, entersSup, testSupAsRes, breaksRes, breaksSup] = a.crosses.map((c) => c[i]);
      const name = names[k];
      if (a.enterRes && entersRes)
        push(`Price enters ${name} Resistance Zone`);
      if (a.enterRes && testResAsSup)
        push(`Price is testing ${name} resistance as support`);
      if (a.enterSup && entersSup)
        push(`Price enters ${name} Support Zone`);
      if (a.enterSup && testSupAsRes)
        push(`Price is testing ${name} support as resistance`);
      if (a.breakRes && breaksRes)
        push(`Price is breaking out ${name} Resistance`);
      if (a.breakSup && breaksSup)
        push(`Price is breaking down ${name} Support`);
      if (a.newZone) {
        if (tf.menuOn && neq(tf.fractalUp[i], i > 0 ? tf.fractalUp[i - 1] : NaN) === true)
          push(`New ${name} Resistance Zone Found`);
        if (tf.menuOn && neq(tf.fractalDown[i], i > 0 ? tf.fractalDown[i - 1] : NaN) === true)
          push(`New ${name} Support Zone Found`);
      }
    });
  }
  const interval = barInterval(bars);
  const tOf = (x) => barTime(bars, x, interval);
  const drawn = (l) => !Number.isNaN(l.x1) && !Number.isNaN(l.x2) && !Number.isNaN(l.y1);
  const toLine = (l) => ({
    time1: tOf(l.x1),
    price1: l.y1,
    time2: tOf(l.x2),
    price2: l.y2,
    color: String(l.color),
    width: l.width ?? 1,
    ...l.style !== "solid" ? { style: l.style } : {},
    ...l.extend !== "none" ? { extend: l.extend } : {}
  });
  const lines = line.all().filter(drawn).map(toLine);
  const linefills = linefill.all().filter((f) => drawn(f.line1) && drawn(f.line2)).map((f) => ({ line1: toLine(f.line1), line2: toLine(f.line2), color: String(f.color) }));
  const labels = [];
  for (const tf of tfs) {
    for (const l of [tf.resLabel, tf.supLabel]) {
      if (!l || Number.isNaN(l.x) || Number.isNaN(l.y))
        continue;
      labels.push({
        time: tOf(l.x),
        price: l.y,
        text: l.text,
        textColor: l.textColor,
        style: l.style,
        size: "normal",
        ...l.color !== void 0 ? { color: l.color } : {}
      });
    }
  }
  const tables = [];
  const lastVolume = bars[n - 1].volume;
  if (lastVolume === void 0 || lastVolume === null || Number.isNaN(lastVolume) || n > 1 && bars[n - 2].volume === 0) {
    const tickerid = tickeridOf(chart);
    tables.push({
      position: "middle_right",
      columns: 1,
      rows: 1,
      frameColor: "#FF5252",
      frameWidth: 1,
      cells: [{
        column: 0,
        row: 0,
        textColor: "#FF5252",
        text: "There is no volume data for this symbol" + (tickerid === "" ? "" : ` (${tickerid})`) + "\n Please use a different symbol with volume data"
      }]
    });
  }
  return result(lines, labels, linefills, tables, alertCalls);
}
var hasAlertFunction = true;
var VolumeBasedSupportResistanceZones = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  VolumeBasedSupportResistanceZones,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
