import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  mintickOf,
  nowOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/market-sessions-by-leviathan.ts
import {
  box,
  label,
  line,
  color,
  str,
  timeframe,
  time as pineTime,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  periodTime
} from "oakscriptjs";
var defaultInputs = {
  showTokyo: true,
  stringTokyo: "Tokyo",
  tokyoTime: "0000-0900",
  // input.color(color.rgb(r, g, b, 90)) is stored with an alpha of 2 decimals (0.1)
  tokyoCol: "rgba(255, 153, 0, 0.1)",
  showLondon: true,
  stringLondon: "London",
  londonTime: "0700-1600",
  londonCol: "rgba(76, 175, 79, 0.1)",
  showNewYork: true,
  stringNewYork: "New York",
  newYorkTime: "1300-2200",
  newYorkCol: "rgba(33, 149, 243, 0.1)",
  showSydney: false,
  stringSydney: "Sydney",
  sydneyTime: "2100-0600",
  sydneyCol: "rgba(164, 97, 187, 0.1)",
  pipChange: false,
  percentChange: false,
  merge: false,
  hideWeekends: true,
  sessionOC: true,
  halfline: false,
  colorcandles: false,
  showScreener: false,
  displayType: "Boxes",
  daysBack: 150,
  changeType: "Session High/Low",
  sessionZone: "UTC",
  borderWidth: 1,
  borderStyle: "Dashed",
  levelsStyle: "Dashed",
  labelSize: "Normal",
  showLabels: true,
  colorBoxes: true
};
var TIME_TOOLTIP = "If you want to change the start/end time of the session, just make sure they are in UTC. There is no need to change the timezone of your chart or to change the Timezone input below, because the sessions will be plotted correctly as long as the start/end time is set in UTC.";
var TOOLS = "Additional Tools and Settings";
var STYLE_OPTIONS = ["Solid", "Dashed", "Dotted"];
var inputConfig = [
  { id: "showTokyo", type: "bool", title: "", defval: true, inline: "Tokyo", group: "Sessions" },
  { id: "stringTokyo", type: "string", title: "", defval: "Tokyo", inline: "Tokyo", group: "Sessions" },
  { id: "tokyoTime", type: "session", title: "     ", defval: "0000-0900", inline: "Tokyo2", group: "Sessions", tooltip: TIME_TOOLTIP },
  { id: "tokyoCol", type: "color", title: "", defval: "rgba(255, 153, 0, 0.1)", inline: "Tokyo", group: "Sessions" },
  { id: "showLondon", type: "bool", title: "", defval: true, inline: "London", group: "Sessions" },
  { id: "stringLondon", type: "string", title: "", defval: "London", inline: "London", group: "Sessions" },
  { id: "londonTime", type: "session", title: "     ", defval: "0700-1600", inline: "London2", group: "Sessions", tooltip: TIME_TOOLTIP },
  { id: "londonCol", type: "color", title: "", defval: "rgba(76, 175, 79, 0.1)", inline: "London", group: "Sessions" },
  { id: "showNewYork", type: "bool", title: "", defval: true, inline: "New York", group: "Sessions" },
  { id: "stringNewYork", type: "string", title: "", defval: "New York", inline: "New York", group: "Sessions" },
  { id: "newYorkTime", type: "session", title: "     ", defval: "1300-2200", inline: "New York2", group: "Sessions", tooltip: TIME_TOOLTIP },
  { id: "newYorkCol", type: "color", title: "", defval: "rgba(33, 149, 243, 0.1)", inline: "New York", group: "Sessions" },
  { id: "showSydney", type: "bool", title: "", defval: false, inline: "Sydney", group: "Sessions" },
  { id: "stringSydney", type: "string", title: "", defval: "Sydney", inline: "Sydney", group: "Sessions" },
  { id: "sydneyTime", type: "session", title: "     ", defval: "2100-0600", inline: "Sydney2", group: "Sessions", tooltip: TIME_TOOLTIP },
  { id: "sydneyCol", type: "color", title: "", defval: "rgba(164, 97, 187, 0.1)", inline: "Sydney", group: "Sessions" },
  { id: "pipChange", type: "bool", title: "Change (Pips) ", defval: false, inline: "0", group: TOOLS },
  { id: "percentChange", type: "bool", title: "Change (%)", defval: false, inline: "0", group: TOOLS },
  { id: "merge", type: "bool", title: "Merge Overlaps", defval: false, inline: "2", group: TOOLS },
  { id: "hideWeekends", type: "bool", title: "Hide Weekends", defval: true, inline: "2", group: TOOLS },
  { id: "sessionOC", type: "bool", title: "Open/Close Line", defval: true, inline: "3", group: TOOLS },
  { id: "halfline", type: "bool", title: "Session 0.5 Level", defval: false, inline: "3", group: TOOLS },
  { id: "colorcandles", type: "bool", title: "Color Candles  ", defval: false, inline: "4", group: TOOLS },
  { id: "showScreener", type: "bool", title: "Screener (Soon)", defval: false, inline: "4", group: TOOLS },
  {
    id: "displayType",
    type: "string",
    title: "Display Type",
    defval: "Boxes",
    options: ["Boxes", "Zones", "Timeline", "Candles"],
    group: TOOLS,
    tooltip: "Choose whether the scripts should plot session in the for of boxes or colored background zones."
  },
  {
    id: "daysBack",
    type: "float",
    title: "Lookback (Days)",
    defval: 150,
    group: TOOLS,
    tooltip: "This inputs defines the lookback period for plotting sessions. Eg. If it is set to 1, only the sessions of the past day will appear"
  },
  {
    id: "changeType",
    type: "string",
    title: "Change (%/Pips) Source",
    defval: "Session High/Low",
    options: ["Session High/Low", "Session Open/Close"],
    group: TOOLS,
    tooltip: "Choose whether the Change (%) and Change (Pips) should measure the distance between Session High and Session Low or the distance between Session Open and Session Close."
  },
  {
    id: "sessionZone",
    type: "string",
    title: "Input Timezone",
    defval: "UTC",
    group: TOOLS,
    tooltip: "This input is defining the timezone for the session times selected above. It has nothing to do with the timezone of your chart, because the sessions will be plotted correctly even if your chart is not set to UTC."
  },
  { id: "borderWidth", type: "int", title: "Box Border", defval: 1, inline: "border", group: "Appearance" },
  {
    id: "borderStyle",
    type: "string",
    title: "",
    defval: "Dashed",
    options: STYLE_OPTIONS,
    inline: "border",
    group: "Appearance",
    tooltip: "Select the width and style of session box borders"
  },
  {
    id: "levelsStyle",
    type: "string",
    title: "Line Style",
    defval: "Dashed",
    options: STYLE_OPTIONS,
    group: "Appearance",
    tooltip: "Select the style of 0.5 and Open/Close lines."
  },
  {
    id: "labelSize",
    type: "string",
    title: "Label Size",
    defval: "Normal",
    options: ["Auto", "Tiny", "Small", "Normal"],
    group: "Appearance",
    tooltip: "Select the size of text labels."
  },
  { id: "showLabels", type: "bool", title: "Session Labels ", defval: true, inline: "00", group: "Appearance" },
  { id: "colorBoxes", type: "bool", title: "Box Background", defval: true, inline: "00", group: "Appearance" }
];
var plotConfig = [];
var metadata = {
  title: "Market Sessions - By Leviathan",
  shortTitle: "Market Sessions - By Leviathan",
  overlay: true
};
var MAX_OBJECTS = 500;
var MSPD = 24 * 60 * 60 * 1e3;
var NO_COLOR = "rgba(0, 0, 0, 0)";
var Live = class {
  constructor(make, live) {
    this.make = make;
    this.live = live;
  }
  data = /* @__PURE__ */ new Map();
  refs = /* @__PURE__ */ new WeakMap();
  vars = /* @__PURE__ */ new Map();
  add(o) {
    const ref = this.make(o);
    this.data.set(ref, o);
    this.refs.set(o, ref);
    return o;
  }
  /** The `var` variable `name` now refers to `o` (the object it referred to before can be deleted) */
  hold(name, o) {
    let v = this.vars.get(name);
    if (!v) {
      v = varDrawing();
      this.vars.set(name, v);
    }
    v.value = o ? this.refs.get(o) : void 0;
    return o;
  }
  /** The objects alive, in creation order */
  get items() {
    return this.live().map((ref) => this.data.get(ref));
  }
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const MINTICK = mintickOf(chart);
  const exchangeZone = timezoneOf(chart);
  const n = bars.length;
  const inMs = n > 0 && bars[0].time >= 1e12;
  const chartTf = chartTimeframe(bars, chart);
  const isIntraday = chartTf !== "" && timeframe.info(chartTf).isintraday;
  const days = cfg.hideWeekends ? ":123456" : ":1234567";
  const lineStyle = (x) => x.toLowerCase();
  const borderStyle = lineStyle(cfg.borderStyle);
  const levelsStyle = lineStyle(cfg.levelsStyle);
  const labelSize = cfg.labelSize.toLowerCase();
  const borderWidth = Math.trunc(cfg.borderWidth);
  const candles = cfg.colorcandles || cfg.displayType === "Candles";
  const zones = cfg.displayType === "Zones";
  const timeline = cfg.displayType === "Timeline";
  const now = Math.floor(nowOf(chart) / 1e3) * 1e3;
  const sessions = [
    { show: cfg.showTokyo, name: cfg.stringTokyo, hours: cfg.tokyoTime, col: cfg.tokyoCol },
    { show: cfg.showLondon, name: cfg.stringLondon, hours: cfg.londonTime, col: cfg.londonCol },
    { show: cfg.showNewYork, name: cfg.stringNewYork, hours: cfg.newYorkTime, col: cfg.newYorkCol },
    { show: cfg.showSydney, name: cfg.stringSydney, hours: cfg.sydneyTime, col: cfg.sydneyCol }
  ].map((s) => ({
    ...s,
    session: s.hours + days,
    lineCol: String(color.new(s.col, 40)),
    high: 0,
    low: 0,
    open: 0,
    highM: 0,
    lowM: 0,
    box: null,
    line: null,
    label: null,
    oc: null,
    active: false,
    prev: false,
    start: false
  }));
  const barMs = isIntraday ? timeframe.in_seconds(chartTf) * 1e3 : void 0;
  const tf = chartTf || "1D";
  const sessionTimes = /* @__PURE__ */ new Map();
  const sessionTime = (session) => {
    let fn = sessionTimes.get(session);
    if (!fn) {
      const ctx = { timeframe: tf, timezone: exchangeZone, session, timeUnit: "ms" };
      fn = (tMs) => periodTime(tMs, tf, ctx, session);
      sessionTimes.set(session, fn);
    }
    return fn;
  };
  resetDrawings({ box: MAX_OBJECTS, line: MAX_OBJECTS, label: MAX_OBJECTS });
  const boxes = new Live((b) => box.new(b.left, b.top, b.right, b.bottom), box.all);
  const lines = new Live((l) => line.new(l.x1, l.y1, l.x2, l.y2), line.all);
  const labels = new Live((l) => label.new(l.x, l.y, l.text), label.all);
  const markers = [];
  const barColors = [];
  const bgColors = [];
  const flags = Array.from({ length: 12 }, () => []);
  for (let i = 0; i < n; i++) {
    const bar = bars[i];
    const t = bar.time;
    const tMs = inMs ? t : t * 1e3;
    const { open, high, low, close } = bar;
    const inRange = Math.abs(Math.floor((now - tMs) / MSPD)) < cfg.daysBack;
    setDrawingBar(i, i === n - 1);
    for (const s of sessions) {
      s.active = isIntraday && pineTime.inSession(tMs, s.session, cfg.sessionZone, barMs);
      s.start = s.active && !s.prev;
    }
    const [tokyo, london, newYork, sydney] = sessions;
    for (const s of sessions) {
      if (s.start) {
        s.high = high;
        s.low = low;
        s.open = open;
      }
    }
    if (!sydney.start) {
      const first = sessions.find((s) => s.active);
      if (first) {
        first.high = Math.max(first.high, high);
        first.low = Math.min(first.low, low);
      }
    }
    sessions.forEach((s, k) => {
      if (!(s.start && s.show && inRange))
        return;
      s.box = boxes.hold(`box${k}`, cfg.displayType === "Boxes" ? boxes.add({ left: i, right: NaN, top: NaN, bottom: NaN, k }) : null);
      s.line = lines.hold(`line${k}`, cfg.halfline ? lines.add({ x1: i, y1: NaN, x2: NaN, y2: NaN, k, style: levelsStyle }) : null);
      s.label = labels.hold(`label${k}`, cfg.showLabels ? labels.add({ x: NaN, y: NaN, text: s.name, k }) : null);
      s.oc = lines.hold(`oc${k}`, cfg.sessionOC ? lines.add({ x1: i, y1: s.open, x2: NaN, y2: NaN, k, style: levelsStyle }) : null);
    });
    sessions.forEach((s, k) => {
      if (!(s.active && inRange))
        return;
      const next = sessions[(k + 1) % 4];
      s.high = Math.max(s.high, high);
      s.low = Math.min(s.low, low);
      const { box: box2, line: line2, label: label2, oc } = s;
      const middle = () => box2 ? Math.trunc((box2.left + box2.right) / 2) : NaN;
      if (box2) {
        box2.top = s.high;
        box2.bottom = s.low;
        box2.right = i + 1;
      }
      if (label2) {
        label2.x = middle();
        label2.y = s.high;
      }
      if (cfg.sessionOC && oc) {
        oc.x2 = i;
        oc.y2 = close;
      }
      if (cfg.halfline && line2) {
        line2.y1 = (s.high + s.low) / 2;
        line2.y2 = (s.high + s.low) / 2;
        line2.x2 = i + 1;
      }
      if (cfg.merge && !next.active && next.show) {
        s.highM = s.high;
        s.lowM = s.low;
      }
      if (cfg.merge && next.active && next.show) {
        const nextLeft = next.box ? next.box.left : NaN;
        if (box2) {
          box2.top = s.highM;
          box2.bottom = s.lowM;
          box2.right = nextLeft;
        }
        if (line2)
          line2.x2 = nextLeft;
        if (label2) {
          label2.y = s.highM;
          label2.x = middle();
        }
        if (oc) {
          oc.x2 = nextLeft;
          oc.y2 = next.open;
        }
        if (line2) {
          line2.y1 = (s.highM + s.lowM) / 2;
          line2.y2 = (s.highM + s.lowM) / 2;
        }
      }
      const pips = cfg.changeType === "Session High/Low" ? (s.high - s.low) / MINTICK / 10 : (close - s.open) / MINTICK / 10;
      const chg = cfg.changeType === "Session Open/Close" ? 100 * (close - s.open) / s.open : (s.high - s.low) / s.low * 100;
      if (label2) {
        if (cfg.percentChange && !cfg.pipChange)
          label2.text = `${s.name}  (${str.tostring(chg, "percent")})`;
        if (cfg.pipChange && !cfg.percentChange)
          label2.text = `${s.name}  (${str.tostring(pips)})`;
        if (cfg.percentChange && cfg.pipChange)
          label2.text = `${s.name}  (${str.tostring(chg, "percent")} \u2022 ${str.tostring(pips)})`;
      }
    });
    if (candles && inRange) {
      let c = null;
      let id = "";
      if (!cfg.merge) {
        if (tokyo.show && tokyo.active) {
          c = tokyo.lineCol;
          id = "barcolor0";
        }
        if (london.show && london.active) {
          c = london.lineCol;
          id = "barcolor1";
        }
        if (newYork.show && newYork.active) {
          c = newYork.lineCol;
          id = "barcolor2";
        }
        if (sydney.show && newYork.active) {
          c = sydney.lineCol;
          id = "barcolor3";
        }
      } else {
        sessions.forEach((s, k) => {
          const next = sessions[(k + 1) % 4];
          if (s.show && s.active && (next.show ? !next.active : true)) {
            c = s.lineCol;
            id = `barcolor${4 + k}`;
          }
        });
      }
      if (c !== null)
        barColors.push({ time: t, id, color: c });
    }
    if (zones && inRange) {
      sessions.forEach((s, k) => {
        const next = sessions[(k + 1) % 4];
        if (!s.show || cfg.merge && next.active)
          return;
        if (sessionTime(s.session)(tMs) === tMs)
          bgColors.push({ time: t, id: `bgcolor${(cfg.merge ? 4 : 0) + k}`, color: s.col });
      });
    }
    if (timeline) {
      sessions.forEach((s, k) => {
        const next = sessions[(k + 1) % 4];
        const on = cfg.merge && next.show ? s.show && s.active && !next.active : s.show && s.active;
        if (on)
          markers.push({ time: t, id: `shape${k}`, position: "bottom", shape: "square", color: s.col, size: "auto" });
      });
    }
    sessions.forEach((s, k) => {
      flags[k].push(s.start);
      flags[4 + k].push(s.active && high > s.high);
      flags[8 + k].push(s.active && low > s.low);
    });
    for (const s of sessions)
      s.prev = s.active;
  }
  setDrawingBar(null);
  const ok = (...v) => v.every((x) => !Number.isNaN(x));
  const at = (index) => barTime(bars, index);
  const outBoxes = boxes.items.filter((b) => ok(b.left, b.right, b.top, b.bottom)).map((b) => ({
    time1: at(b.left),
    price1: b.top,
    time2: at(b.right),
    price2: b.bottom,
    bgColor: cfg.colorBoxes ? sessions[b.k].col : "transparent",
    borderColor: sessions[b.k].lineCol,
    borderWidth,
    borderStyle
  }));
  const outLines = lines.items.filter((l) => ok(l.x1, l.y1, l.x2, l.y2)).map((l) => ({
    time1: at(l.x1),
    price1: l.y1,
    time2: at(l.x2),
    price2: l.y2,
    color: sessions[l.k].lineCol,
    style: l.style
  }));
  const outLabels = labels.items.filter((l) => ok(l.x, l.y)).map((l) => ({
    time: at(l.x),
    price: l.y,
    text: l.text,
    textColor: sessions[l.k].lineCol,
    color: NO_COLOR,
    size: labelSize
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    barColors,
    bgColors,
    lines: outLines,
    boxes: outBoxes,
    labels: outLabels,
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var alertConditions = [
  { id: "alert0", title: "Tokyo Open", message: "The Tokyo Session has started" },
  { id: "alert1", title: "London Open", message: "The London Session has started" },
  { id: "alert2", title: "New York Open", message: "The New York Session has started" },
  { id: "alert3", title: "Sydney Open", message: "The Sydney Session has started" },
  { id: "alert4", title: "Tokyo Session - New High", message: "New High in Tokyo Session" },
  { id: "alert5", title: "London Session - New High", message: "New High in London Session" },
  { id: "alert6", title: "New York Session - New High", message: "New High in New York Session" },
  { id: "alert7", title: "Sydney Session - New High", message: "New High in Sydney Session" },
  { id: "alert8", title: "Tokyo Session - New Low", message: "New Low in Tokyo Session" },
  { id: "alert9", title: "London Session - New Low", message: "New Low in London Session" },
  { id: "alert10", title: "New York Session - New Low", message: "New Low In New York Session" },
  { id: "alert11", title: "Sydney Session - New Low", message: "New Low In Sydney Session" }
];
var MarketSessionsByLeviathan = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MarketSessionsByLeviathan,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
