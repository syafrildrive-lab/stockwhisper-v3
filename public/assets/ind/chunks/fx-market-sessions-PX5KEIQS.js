import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  mintickOf,
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  sessionFlags
} from "./chunk-CWB3MYXU.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/fx-market-sessions.ts
import {
  color,
  str,
  array,
  callsite,
  timeframe,
  time as pineTime,
  line,
  box,
  label,
  linefill,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var hasAlertFunction = true;
var OPTION_YES = "Yes";
var OPTION_NO = "\xD7 No";
var BORDER_STYLE1 = "\u2500\u2500\u2500\u2500";
var BORDER_STYLE2 = "- - - - - -";
var BORDER_STYLE3 = "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022";
var OPTION_CHART_1 = "Bar color";
var OPTION_CHART_2 = "Candles";
var OPTION_CANDLE_COLOR1 = "Session color";
var OPTION_CANDLE_COLOR2 = "Red \u2022 Green";
var OPTION_CANDLE_BODY = "OC";
var OPTION_CANDLE_WICK = "OHLC";
var defaultInputs = {
  tz: "GMT+0",
  historyPeriod: 10,
  showSess1: true,
  sess1Label: "London",
  sess1Color: "#66D9EF",
  sess1BarColor1: "#66D9EF",
  sess1BarColor2: "#66D9EF",
  sess1: "0800-1700",
  sess1Extend: OPTION_NO,
  sess1Op: OPTION_NO,
  sess1Fib: OPTION_NO,
  sess1Chart: OPTION_NO,
  showSess2: true,
  sess2Label: "New York",
  sess2Color: "#FD971F",
  sess2BarColor1: "#FD971F",
  sess2BarColor2: "#FD971F",
  sess2: "1300-2200",
  sess2Extend: OPTION_NO,
  sess2Op: OPTION_NO,
  sess2Fib: OPTION_NO,
  sess2Chart: OPTION_NO,
  showSess3: true,
  sess3Label: "Tokyo",
  sess3Color: "#AE81FF",
  sess3BarColor1: "#AE81FF",
  sess3BarColor2: "#AE81FF",
  sess3: "0000-0900",
  sess3Extend: OPTION_NO,
  sess3Op: OPTION_NO,
  sess3Fib: OPTION_NO,
  sess3Chart: OPTION_NO,
  showSess4: false,
  sess4Label: "Sydney",
  sess4Color: "#FB71A3",
  sess4BarColor1: "#FB71A3",
  sess4BarColor2: "#FB71A3",
  sess4: "2000-0500",
  sess4Extend: OPTION_NO,
  sess4Op: OPTION_NO,
  sess4Fib: OPTION_NO,
  sess4Chart: OPTION_NO,
  boxStyle: "Box",
  borderStyle: BORDER_STYLE2,
  borderWidth: 1,
  boxBackground: true,
  boxDots: true,
  endOffset: true,
  labelShow: true,
  labelSize: "Small",
  labelPositionY: "Top",
  labelPositionS: "Outside",
  labelFormatName: true,
  labelFormatDay: false,
  labelFormatPrice: false,
  labelFormatPips: false,
  oMinutes: 15,
  oSize: "small",
  oColor: OPTION_CANDLE_COLOR2,
  oLabel1: "price",
  oLabel2: "price",
  oLabelColor: "white",
  oNowOnly: false,
  oBreakoutIcon: false,
  oTarget: false,
  oTargetBoxes: false,
  showOpTable: false,
  showCandle: false,
  candle: OPTION_CANDLE_WICK,
  candleBorderWidth: 1,
  candleColor: OPTION_CANDLE_COLOR1,
  candleColorG: "#A6E22E",
  candleColorR: "#F92672",
  fShow: true,
  fLineStyle: BORDER_STYLE1,
  fLineWidth: 1,
  showInfo: true,
  infoSize: "small",
  infoValueType: "Pips",
  infoPeriod: 50,
  alert1Show: false,
  alert2Show: false,
  alert3Show: false
};
var TIMEZONES = [
  "GMT-11",
  "GMT-10",
  "GMT-9",
  "GMT-8",
  "GMT-7",
  "GMT-6",
  "GMT-5",
  "GMT-4",
  "GMT-3",
  "GMT-2",
  "GMT-1",
  "GMT+0",
  "GMT+1",
  "GMT+2",
  "GMT+3",
  "GMT+330",
  "GMT+4",
  "GMT+430",
  "GMT+5",
  "GMT+530",
  "GMT+6",
  "GMT+7",
  "GMT+8",
  "GMT+9",
  "GMT+10",
  "GMT+11",
  "GMT+12"
];
var SIZES = ["auto", "tiny", "small", "normal", "large", "huge"];
var BORDER_STYLES = [BORDER_STYLE1, BORDER_STYLE2, BORDER_STYLE3];
var YES_NO = [OPTION_YES, OPTION_NO];
var G0 = "// GENERAL //";
var G4 = "// BOX //";
var G6 = "// LABELS //";
var G5 = "// OPENING RANGE //";
var G7 = "// FIBONACCI LEVELS //";
var G11 = "// CANDLE //";
var G10 = "// ALERTS VISUALISED //";
var G12 = "// INFORMATION //";
var SESSION_DEFAULTS = [
  [1, true, "London", "#66D9EF", "0800-1700"],
  [2, true, "New York", "#FD971F", "1300-2200"],
  [3, true, "Tokyo", "#AE81FF", "0000-0900"],
  [4, false, "Sydney", "#FB71A3", "2000-0500"]
];
var sessionInputs = ([k, show, name, col, hours]) => {
  const group = `// \u266F${k} SESSION //`;
  const inline = `session${k}_1`;
  return [
    { id: `showSess${k}`, type: "bool", title: `Session ${k} `, defval: show, group, inline },
    { id: `sess${k}Label`, type: "string", title: "", defval: name, group, inline },
    { id: `sess${k}Color`, type: "color", title: "", defval: col, group, inline },
    { id: `sess${k}BarColor1`, type: "color", title: "\u2022", defval: col, group, inline },
    { id: `sess${k}BarColor2`, type: "color", title: "", defval: col, group, inline },
    { id: `sess${k}`, type: "session", title: "Time", defval: hours, group },
    { id: `sess${k}Extend`, type: "string", title: "Extend", defval: OPTION_NO, options: YES_NO, group },
    { id: `sess${k}Op`, type: "string", title: "Opening range", defval: OPTION_NO, options: YES_NO, group },
    { id: `sess${k}Fib`, type: "string", title: "Fibonacci levels", defval: OPTION_NO, options: YES_NO, group },
    {
      id: `sess${k}Chart`,
      type: "string",
      title: "Bar",
      defval: OPTION_NO,
      options: [OPTION_CHART_1, OPTION_CHART_2, OPTION_NO],
      group
    }
  ];
};
var inputConfig = [
  { id: "tz", type: "string", title: "Timezone", defval: "GMT+0", options: TIMEZONES, group: G0 },
  { id: "historyPeriod", type: "int", title: "History", defval: 10, min: 1, group: G0 },
  ...SESSION_DEFAULTS.flatMap(sessionInputs),
  {
    id: "boxStyle",
    type: "string",
    title: "",
    defval: "Box",
    options: ["Box", "Background", "Hamburger", "Sandwich"],
    group: G4,
    inline: "box_style"
  },
  {
    id: "borderStyle",
    type: "string",
    title: "",
    defval: BORDER_STYLE2,
    options: BORDER_STYLES,
    group: G4,
    inline: "box_style"
  },
  { id: "borderWidth", type: "int", title: "", defval: 1, min: 0, group: G4, inline: "box_style" },
  { id: "boxBackground", type: "bool", title: "BG color", defval: true, group: G4, inline: "box_style_options" },
  { id: "boxDots", type: "bool", title: "Dots", defval: true, group: G4, inline: "box_style_options" },
  { id: "endOffset", type: "bool", title: "Include the latest bar in the Session end", defval: true, group: G4 },
  { id: "labelShow", type: "bool", title: "", defval: true, group: G6, inline: "label_show" },
  {
    id: "labelSize",
    type: "string",
    title: "",
    defval: "Small",
    options: ["Auto", "Tiny", "Small", "Normal", "Large", "Huge"],
    group: G6,
    inline: "label_show"
  },
  {
    id: "labelPositionY",
    type: "string",
    title: "",
    defval: "Top",
    options: ["Top", "Bottom"],
    group: G6,
    inline: "label_show"
  },
  {
    id: "labelPositionS",
    type: "string",
    title: "",
    defval: "Outside",
    options: ["Inside", "Outside"],
    group: G6,
    inline: "label_show"
  },
  { id: "labelFormatName", type: "bool", title: "Name", defval: true, group: G6, inline: "label_format" },
  { id: "labelFormatDay", type: "bool", title: "Day", defval: false, group: G6, inline: "label_format" },
  { id: "labelFormatPrice", type: "bool", title: "Price", defval: false, group: G6, inline: "label_format" },
  { id: "labelFormatPips", type: "bool", title: "Pips", defval: false, group: G6, inline: "label_format" },
  { id: "oMinutes", type: "int", title: "Periods mins", defval: 15, min: 1, step: 1, group: G5 },
  { id: "oSize", type: "string", title: "Label size", defval: "small", options: SIZES, group: G5 },
  {
    id: "oColor",
    type: "string",
    title: "Label color   ",
    defval: OPTION_CANDLE_COLOR2,
    options: [OPTION_CANDLE_COLOR1, OPTION_CANDLE_COLOR2],
    group: G5,
    inline: "op_label_color"
  },
  {
    id: "oLabel1",
    type: "string",
    title: "Label text    ",
    defval: "price",
    group: G5,
    inline: "op_label",
    tooltip: 'Type "price" to display the price'
  },
  { id: "oLabel2", type: "string", title: "", defval: "price", group: G5, inline: "op_label" },
  {
    id: "oLabelColor",
    type: "string",
    title: "",
    defval: "white",
    options: ["black", "white"],
    group: G5,
    inline: "op_label_color"
  },
  { id: "oNowOnly", type: "bool", title: "Current session only", defval: false, group: G5, inline: "op_options" },
  { id: "oBreakoutIcon", type: "bool", title: "Breakout flag", defval: false, group: G5, inline: "op_options" },
  { id: "oTarget", type: "bool", title: "Target lines", defval: false, group: G5, inline: "op_options" },
  { id: "oTargetBoxes", type: "bool", title: "Target boxes", defval: false, group: G5, inline: "op_options" },
  { id: "showOpTable", type: "bool", title: "Data table", defval: false, group: G5 },
  { id: "showCandle", type: "bool", title: "", defval: false, group: G11, inline: "candle_display" },
  {
    id: "candle",
    type: "string",
    title: "",
    defval: OPTION_CANDLE_WICK,
    options: [OPTION_CANDLE_WICK, OPTION_CANDLE_BODY],
    group: G11,
    inline: "candle_display"
  },
  { id: "candleBorderWidth", type: "int", title: "", defval: 1, min: 1, group: G11, inline: "candle_display" },
  {
    id: "candleColor",
    type: "string",
    title: "",
    defval: OPTION_CANDLE_COLOR1,
    options: [OPTION_CANDLE_COLOR1, OPTION_CANDLE_COLOR2],
    group: G11,
    inline: "candle_display"
  },
  { id: "candleColorG", type: "color", title: "", defval: "#A6E22E", group: G11, inline: "candle_display" },
  { id: "candleColorR", type: "color", title: "", defval: "#F92672", group: G11, inline: "candle_display" },
  { id: "fShow", type: "bool", title: "", defval: true, group: G7, inline: "fib_display" },
  {
    id: "fLineStyle",
    type: "string",
    title: "",
    defval: BORDER_STYLE1,
    options: BORDER_STYLES,
    group: G7,
    inline: "fib_display"
  },
  { id: "fLineWidth", type: "int", title: "", defval: 1, min: 1, group: G7, inline: "fib_display" },
  { id: "showInfo", type: "bool", title: "", defval: true, group: G12, inline: "info_display" },
  { id: "infoSize", type: "string", title: "", defval: "small", options: SIZES, group: G12, inline: "info_display" },
  {
    id: "infoValueType",
    type: "string",
    title: "",
    defval: "Pips",
    options: ["Price", "Pips"],
    group: G12,
    inline: "info_display"
  },
  { id: "infoPeriod", type: "int", title: "", defval: 50, group: G12, inline: "info_display" },
  { id: "alert1Show", type: "bool", title: "Alerts - Sessions stard/end", defval: false, group: G10 },
  { id: "alert2Show", type: "bool", title: "Alerts - Opening range breakouts", defval: false, group: G10 },
  {
    id: "alert3Show",
    type: "bool",
    title: "Alerts - Price crossed session's High/Low after session closed",
    defval: false,
    group: G10
  }
];
var plotConfig = [
  { id: "plot0", title: "sess1_high", color: "#66D9EF", lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "sess1_low", color: "#66D9EF", lineWidth: 2, style: "linebr" },
  { id: "plot2", title: "sess2_high", color: "#FD971F", lineWidth: 1, style: "linebr" },
  { id: "plot3", title: "sess2_low", color: "#FD971F", lineWidth: 2, style: "linebr" },
  { id: "plot4", title: "sess3_high", color: "#AE81FF", lineWidth: 1, style: "linebr" },
  { id: "plot5", title: "sess3_low", color: "#AE81FF", lineWidth: 2, style: "linebr" },
  { id: "plot6", title: "sess4_high", color: "#FB71A3", lineWidth: 1, style: "linebr" },
  { id: "plot7", title: "sess4_low", color: "#FB71A3", lineWidth: 2, style: "linebr" }
];
var metadata = {
  title: "FX Market Sessions",
  shortTitle: "Sessions",
  overlay: true
};
var MAX_OBJECTS = 200;
var MAX_BARS = 500;
var ICON_SEPARATOR = " \u2022 ";
var WHITE = "#FFFFFF";
var TRANSPARENT = String(color.new(color.black, 100));
var TABLE_TEXT = "#e1e2e4";
var TABLE_BG = "#1a1c20";
var TABLE_FRAME = "#25272c";
var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var AC_BLUE = "#2962ff";
var AC_RED = "#f23645";
var AC_GREEN = "#22ab94";
var AC_YELLOW = "#FFCA3B";
var AC_GRAY = "#5d606b";
var PANDA = { black: "#292A2B", white: "#f3f3f3" };
var MONOKAI_GREEN = "#A6E22E";
var MONOKAI_ORANGE = "#FD971F";
var MONOKAI_RED = "#F92472";
var MONOKAI_GRAY = "#74756F";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => a - b >= -EPS;
var Pool = class {
  constructor(create, destroy, live) {
    this.create = create;
    this.destroy = destroy;
    this.live = live;
  }
  data = /* @__PURE__ */ new Map();
  refs = /* @__PURE__ */ new Map();
  vars = /* @__PURE__ */ new Map();
  add(o) {
    const r = this.create(o);
    this.data.set(r, o);
    this.refs.set(o, r);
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
  /** line.delete() / box.delete() / label.delete(); na is left alone */
  remove(o) {
    if (o)
      this.destroy(this.refs.get(o));
  }
  /** The registry object of `o` */
  ref(o) {
    return this.refs.get(o);
  }
  /** The live objects, in creation order */
  get items() {
    return this.live().map((r) => this.data.get(r));
  }
};
var borderStyle = (s) => s === BORDER_STYLE1 ? "solid" : s === BORDER_STYLE2 ? "dashed" : "dotted";
function clear(arr, min, remove) {
  if (arr.length > Math.max(0, min)) {
    for (let i = min; i <= arr.length; i++) {
      if (arr.length === 0)
        throw new Error("FX Market Sessions: array.shift() on an empty array (runtime error of the original)");
      remove(arr.shift());
    }
  }
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const inMs = n > 0 && bars[0].time >= 1e12;
  const tz = cfg.tz;
  const MINTICK = mintickOf(chart);
  const toPips = (v) => v / (MINTICK * 10);
  const hist = Math.trunc(cfg.historyPeriod);
  const tf = chartTimeframe(bars, chart);
  const isMarket = n > 0 ? sessionFlags(bars, chart)?.ismarket[n - 1] ?? true : true;
  const multiplier = tf === "" ? 1 : timeframe.info(tf).multiplier;
  const barMs = tf !== "" && timeframe.info(tf).isintraday ? timeframe.in_seconds(tf) * 1e3 : void 0;
  const boxStyle = cfg.boxStyle;
  const sessBorderStyle = borderStyle(cfg.borderStyle);
  const sessBorderWidth = boxStyle === "Background" ? 0 : Math.trunc(cfg.borderWidth);
  const bgOpacity = cfg.boxBackground ? 94 : 100;
  const bgOpacity2 = cfg.showCandle ? 100 : Math.min(bgOpacity - 4, 100);
  const endOffset = cfg.endOffset ? 0 : 1;
  const labelSize = cfg.labelSize.toLowerCase();
  const labelY = cfg.labelPositionY.toLowerCase();
  const labelSide = cfg.labelPositionS.toLowerCase();
  const labelPosition = labelY === "top" ? labelSide === "outside" ? "label_lower_left" : "label_upper_left" : labelSide === "outside" ? "label_upper_left" : "label_lower_left";
  const oMinutes = Math.max(Math.trunc(cfg.oMinutes), multiplier + 1);
  const O_TRANSP = 50;
  const showCandleWick = cfg.showCandle && cfg.candle === OPTION_CANDLE_WICK;
  const candleBorderWidth = Math.trunc(cfg.candleBorderWidth);
  const fLineStyle = borderStyle(cfg.fLineStyle);
  const fLineWidth = Math.trunc(cfg.fLineWidth);
  const infoPeriod = Math.trunc(cfg.infoPeriod);
  resetDrawings({ line: MAX_OBJECTS, box: MAX_OBJECTS, label: MAX_OBJECTS });
  const lines = new Pool((o) => line.new(o.x1, o.y1, o.x2, o.y2), (r) => line.delete(r), () => line.all());
  const boxes = new Pool((o) => box.new(o.left, o.top, o.right, o.bottom), (r) => box.delete(r), () => box.all());
  const labels = new Pool((o) => label.new(o.x, o.y), (r) => label.delete(r), () => label.all());
  const fillData = /* @__PURE__ */ new Map();
  const newFill = (f) => {
    fillData.set(linefill.new(lines.ref(f.line1), lines.ref(f.line2)), f);
    return f;
  };
  const newLine = (x1, y1, x2, y2, col, width = 1, style = "solid", extend = "none") => lines.add({ x1, y1, x2, y2, color: col, width, style, extend });
  const newBox = (left, top, right, bottom, borderColor, borderWidth, style, bgColor) => boxes.add({ left, top, right, bottom, borderColor, borderWidth, borderStyle: style, bgColor, extend: "none" });
  const removeLine = (o) => lines.remove(o);
  const removeBox = (o) => boxes.remove(o);
  const removeLabel = (o) => labels.remove(o);
  const differs = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && a !== b;
  const c = cfg;
  const sessions = [1, 2, 3, 4].map((k) => {
    const extendStyle = c[`sess${k}Extend`];
    return {
      show: c[`showSess${k}`],
      sess: c[`sess${k}`],
      name: c[`sess${k}Label`],
      colour: c[`sess${k}Color`],
      barColor1: c[`sess${k}BarColor1`],
      barColor2: c[`sess${k}BarColor2`],
      chart: c[`sess${k}Chart`],
      showOp: c[`sess${k}Op`] !== OPTION_NO,
      showFib: cfg.fShow && c[`sess${k}Fib`] !== OPTION_NO,
      // State.is_extended()
      extended: extendStyle !== OPTION_NO,
      // type Session
      priceRanges: [],
      priceRangeAvg: NaN,
      boxes: [],
      lines: [],
      labels: [],
      oclines: [],
      ocLabels: [],
      oprBoxes: [],
      oprLines: [],
      oprLinefills: [],
      oprLabels: [],
      fib: [],
      candleBody: [],
      candleWick: [],
      inSession: false,
      ohlc: { open: NaN, high: NaN, low: NaN, hl: NaN },
      op: { total: 0, reached: 0, reachedR1: 0, reachedR2: 0, reachedS1: 0, reachedS2: 0 },
      startBar: 0,
      // history of the session value and of top / bottom (the previous bar)
      prevIn: false,
      prevTop: NaN,
      prevBottom: NaN,
      // draw(): ta.highest(high, max) / ta.lowest(low, max)
      highest: callsite.highest(),
      lowest: callsite.lowest(),
      // f_render_main(): var x1, x2 and the two ta.valuewhen() calls
      x1: 0,
      x2: 0,
      prevStart: NaN,
      lastStart: NaN,
      lastEnd: NaN,
      // f_render_session()
      myBox: null,
      // f_render_dots()
      dotOpen: NaN,
      ocLineU: null,
      ocLineL: null,
      // f_render_sessionrange()
      aboveLine: null,
      belowLine: null,
      // f_render_candle()
      body: null,
      wick1: null,
      wick2: null,
      // f_render_label()
      myLabel: null,
      labelStartTime: NaN,
      // f_render_oprange()
      opStartTime: NaN,
      opLabel1: null,
      opLabel2: null,
      isOpened: false,
      R1: NaN,
      R2: NaN,
      S1: NaN,
      S2: NaN,
      reachedR1: false,
      reachedR2: false,
      reachedS1: false,
      reachedS2: false,
      savedTop: NaN,
      opHighest: callsite.highest(),
      opLowest: callsite.lowest(),
      crossR1: callsite.crossover(),
      crossR2: callsite.crossover(),
      crossS1: callsite.crossunder(),
      crossS2: callsite.crossunder(),
      // f_render_current_line()
      currentLine: null,
      // f_render_fibonacci(), three call sites
      fibLines: [null, null, null],
      // plotshape(): ta.crossover(close, high) / ta.crossunder(close, low) on the bars outside the session
      crossHigh: callsite.crossover(),
      crossLow: callsite.crossunder(),
      // alertcondition((not is_sess) and ta.crossover(close, ohlc.high)) / crossunder(close, ohlc.low): own call
      // sites, run on the bars outside the session
      alertCrossHigh: callsite.crossover(),
      alertCrossLow: callsite.crossunder()
    };
  });
  const addRange = (s, range) => {
    s.priceRanges.unshift(range);
    if (s.priceRanges.length > infoPeriod)
      s.priceRanges.pop();
    s.priceRangeAvg = array.avg(s.priceRanges);
  };
  const plots = {};
  for (let k = 0; k < 8; k++)
    plots[`plot${k}`] = [];
  const markers = [];
  const alertCalls = [];
  const alertFlags = Array.from({ length: 16 }, () => new Array(n).fill(false));
  const barColors = [];
  const candles = [];
  const infoCells = /* @__PURE__ */ new Map();
  const infoMerges = [];
  const opCells = /* @__PURE__ */ new Map();
  const opMerges = [];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const bar = bars[i];
    const { time, open, high, low, close } = bar;
    const tMs = inMs ? time : time * 1e3;
    const prevClose = i > 0 ? bars[i - 1].close : NaN;
    const isSess = [];
    sessions.forEach((s, k) => {
      const inS = pineTime.inSession(tMs, s.sess, tz, barMs);
      const started = inS && !s.prevIn;
      const ended = !inS && s.prevIn;
      if (started)
        s.startBar = i;
      const max = i - s.startBar + 1;
      const top = s.highest(high, max);
      const bottom = s.lowest(low, max);
      const col = s.colour;
      const show = s.show;
      const site = (name) => `${k}:${name}`;
      if (started) {
        s.prevStart = s.lastStart;
        s.lastStart = i;
      }
      if (ended)
        s.lastEnd = i;
      const x0d = Math.min(Math.abs(s.lastEnd - s.prevStart), MAX_BARS);
      if (show) {
        if (started) {
          s.x1 = i;
          s.x2 = i + x0d;
          s.ohlc.open = open;
          s.ohlc.high = top;
          s.ohlc.low = bottom;
          s.ohlc.hl = top - bottom;
          s.inSession = true;
        } else if (inS) {
          const trueX2 = s.x1 + x0d;
          s.x2 = Math.min(trueX2, i + MAX_BARS);
          s.ohlc.high = top;
          s.ohlc.low = bottom;
          s.ohlc.hl = top - bottom;
        } else if (ended) {
          s.inSession = false;
          s.ohlc.open = NaN;
        }
      }
      const { x1, x2 } = s;
      if (boxStyle === "Box" || boxStyle === "Background") {
        if (show) {
          if (started) {
            clear(s.boxes, s.extended ? 0 : hist - 1, removeBox);
            s.myBox = newBox(x1, top, x2, bottom, col, sessBorderWidth, sessBorderStyle, String(color.new(col, bgOpacity)));
            boxes.hold(site("box"), s.myBox);
            s.boxes.push(s.myBox);
            if (s.extended)
              s.myBox.extend = "right";
          } else if (inS) {
            if (s.myBox) {
              s.myBox.top = top;
              s.myBox.bottom = bottom;
              if (differs(s.myBox.right, x2))
                s.myBox.right = x2;
            }
          } else if (ended) {
            if (s.myBox)
              s.myBox.right = x2 - endOffset;
            addRange(s, s.prevTop - s.prevBottom);
          }
        }
        if (show && cfg.boxDots) {
          if (started) {
            clear(s.oclines, s.extended ? 0 : hist * 2 - 2, removeLine);
            clear(s.ocLabels, s.extended ? 0 : Math.max(0, hist * 2 - 2), removeLabel);
            const dotColor = String(color.new(col, 70));
            s.ocLineU = newLine(x1, open, x2, open, dotColor, 1, "dotted");
            s.ocLineL = newLine(x1, close, x2, close, dotColor, 1, "dotted");
            lines.hold(site("ocU"), s.ocLineU);
            lines.hold(site("ocL"), s.ocLineL);
            newFill({ line1: s.ocLineU, line2: s.ocLineL, color: String(color.new(col, bgOpacity2)) });
            s.oclines.push(s.ocLineU, s.ocLineL);
            s.dotOpen = open;
          } else if (inS) {
            if (s.ocLineU)
              s.ocLineU.x2 = x2;
            if (s.ocLineL) {
              s.ocLineL.x2 = x2;
              s.ocLineL.y1 = close;
              s.ocLineL.y2 = close;
            }
          } else if (ended) {
            const dot = (x, y, text) => labels.add({
              x,
              y,
              text,
              style: "label_center",
              color: TRANSPARENT,
              textColor: col,
              size: "small",
              yloc: "price"
            });
            s.ocLabels.push(dot(x1, s.dotOpen, "\u25CF"));
            s.ocLabels.push(dot(x2 - endOffset, prevClose, "\u25C9"));
            if (s.ocLineU)
              s.ocLineU.x2 = x2 - endOffset;
            if (s.ocLineL) {
              s.ocLineL.x2 = x2 - endOffset;
              s.ocLineL.y1 = prevClose;
              s.ocLineL.y2 = prevClose;
            }
            s.dotOpen = NaN;
          }
        }
      } else if (boxStyle === "Hamburger" || boxStyle === "Sandwich") {
        const vertical = boxStyle === "Sandwich";
        if (show) {
          if (started) {
            clear(s.lines, s.extended ? 0 : hist * 2 - 2, removeLine);
            if (vertical) {
              s.aboveLine = newLine(x1, top, x1, bottom, col, sessBorderWidth, sessBorderStyle);
              s.belowLine = newLine(x2, top, x2, bottom, col, sessBorderWidth, sessBorderStyle);
            } else {
              s.aboveLine = newLine(x1, top, x2, top, col, sessBorderWidth, sessBorderStyle);
              s.belowLine = newLine(x1, bottom, x2, bottom, col, sessBorderWidth, sessBorderStyle);
            }
            lines.hold(site("above"), s.aboveLine);
            lines.hold(site("below"), s.belowLine);
            newFill({ line1: s.aboveLine, line2: s.belowLine, color: String(color.new(col, bgOpacity)) });
            s.lines.push(s.aboveLine, s.belowLine);
            if (s.extended) {
              s.aboveLine.extend = vertical ? "both" : "right";
              s.belowLine.extend = vertical ? "both" : "right";
            }
          } else if (inS) {
            if (s.aboveLine && s.belowLine) {
              if (vertical) {
                s.aboveLine.y1 = bottom;
                s.aboveLine.y2 = top;
                s.belowLine.y1 = bottom;
                s.belowLine.y2 = top;
              } else {
                s.aboveLine.y1 = top;
                s.aboveLine.y2 = top;
                s.aboveLine.x2 = x2;
                s.belowLine.y1 = bottom;
                s.belowLine.y2 = bottom;
                s.belowLine.x2 = x2;
              }
            }
          } else if (ended) {
            if (vertical) {
              if (s.belowLine) {
                s.belowLine.x1 = x2 - endOffset;
                s.belowLine.x2 = x2 - endOffset;
              }
            } else {
              if (s.aboveLine)
                s.aboveLine.x2 = x2 - endOffset;
              if (s.belowLine)
                s.belowLine.x2 = x2 - endOffset;
            }
            addRange(s, s.prevTop - s.prevBottom);
          }
        }
      }
      if (cfg.showCandle) {
        const sessOpen = s.ohlc.open;
        const cx = Math.round((x2 + x1) / 2) - Math.round(candleBorderWidth / 2);
        const baseColor = cfg.candleColor === OPTION_CANDLE_COLOR2 ? gt(close, sessOpen) ? cfg.candleColorG : cfg.candleColorR : col;
        const bodyColor = String(color.new(baseColor, 30));
        if (show) {
          if (started) {
            s.body = newBox(x1, top, x2, bottom, bodyColor, candleBorderWidth, "solid", TRANSPARENT);
            s.wick1 = showCandleWick ? newLine(cx, top, cx, top, bodyColor, candleBorderWidth) : null;
            s.wick2 = showCandleWick ? newLine(cx, bottom, cx, bottom, bodyColor, candleBorderWidth) : null;
            boxes.hold(site("body"), s.body);
            lines.hold(site("wick1"), s.wick1);
            lines.hold(site("wick2"), s.wick2);
            s.candleBody.push(s.body);
            s.candleWick.push(s.wick1, s.wick2);
            clear(s.candleBody, hist, removeBox);
            clear(s.candleWick, hist * 2, removeLine);
          } else if (inS) {
            const bodyTop = Math.max(sessOpen, close);
            const bodyBottom = Math.min(sessOpen, close);
            if (s.body) {
              s.body.top = bodyTop;
              s.body.bottom = bodyBottom;
              s.body.right = x2;
              s.body.borderColor = bodyColor;
            }
            if (s.wick1) {
              s.wick1.y1 = top;
              s.wick1.y2 = bodyTop;
              if (differs(s.wick1.x1, cx))
                s.wick1.x1 = cx;
              if (differs(s.wick1.x2, cx))
                s.wick1.x2 = cx;
              s.wick1.color = bodyColor;
            }
            if (s.wick2) {
              s.wick2.y1 = bottom;
              s.wick2.y2 = bodyBottom;
              if (differs(s.wick2.x1, cx))
                s.wick2.x1 = cx;
              if (differs(s.wick2.x2, cx))
                s.wick2.x2 = cx;
              s.wick2.color = bodyColor;
            }
          } else if (ended) {
            if (s.body)
              s.body.right = i - endOffset;
          }
        }
      }
      if (cfg.labelShow) {
        const y = labelY === "top" ? top : bottom;
        const chg = top - bottom;
        if (started)
          s.labelStartTime = tMs;
        const parts = [];
        if (cfg.labelFormatName)
          parts.push(s.name);
        if (cfg.labelFormatDay) {
          parts.push(Number.isNaN(s.labelStartTime) ? "" : DAYS[pineTime.dayofweek(s.labelStartTime, tz) - 1]);
        }
        if (cfg.labelFormatPrice)
          parts.push(str.format("{0,number,#.#####}", chg));
        if (cfg.labelFormatPips)
          parts.push(str.format("{0,number,#.#}", toPips(chg)));
        const text = parts.join(ICON_SEPARATOR);
        if (show) {
          if (started) {
            clear(s.labels, s.extended ? 0 : hist - 1, removeLabel);
            s.myLabel = labels.add({
              x: i,
              y,
              text,
              textColor: col,
              color: TRANSPARENT,
              size: labelSize,
              style: labelPosition,
              yloc: "price",
              tooltip: "Pips"
            });
            labels.hold(site("label"), s.myLabel);
            s.labels.push(s.myLabel);
          } else if (inS && s.myLabel) {
            s.myLabel.y = y;
            s.myLabel.text = text;
          }
        }
      }
      if (s.showOp) {
        const opTop = s.opHighest(high, max);
        const opBtm = s.opLowest(low, max);
        if (show) {
          if (started) {
            const keep = s.extended ? 0 : Math.max(0, (hist - 1) * 2);
            clear(s.oprBoxes, keep, removeBox);
            clear(s.oprLines, keep, removeLine);
            clear(s.oprLabels, keep, removeLabel);
            s.opStartTime = tMs;
            s.isOpened = true;
          } else if (inS) {
            const timeOp = s.opStartTime + oMinutes * 60 * 1e3;
            const timeOpDelay = timeOp - multiplier * 60 * 1e3;
            if (tMs <= timeOp && tMs > timeOpDelay) {
              const redGreen = cfg.oColor === OPTION_CANDLE_COLOR2;
              const topColor = redGreen ? AC_BLUE : col;
              const btmColor = redGreen ? AC_RED : col;
              const labelText = PANDA[cfg.oLabelColor];
              const topTextColor = String(color.from_gradient(85, 0, 100, topColor, labelText));
              const botTextColor = String(color.from_gradient(85, 0, 100, btmColor, labelText));
              const extend = s.extended ? "right" : "none";
              const mdl = (opTop + opBtm) / 2;
              const avg1 = s.priceRangeAvg * 0.786 * 0.5;
              const avg2 = s.priceRangeAvg * 1.272 * 0.5;
              s.savedTop = opTop;
              s.R1 = (opBtm + mdl) / 2 + avg1;
              s.R2 = (opBtm + mdl) / 2 + avg2;
              s.S1 = (opTop + mdl) / 2 - avg1;
              s.S2 = (opTop + mdl) / 2 - avg2;
              s.oprBoxes.push(newBox(x1, opTop, i, opBtm, "#2962FF", 0, "solid", String(color.new(AC_YELLOW, O_TRANSP))));
              s.oprLines.push(newLine(x1, opTop, x2, opTop, topColor, 1, "dotted", extend));
              s.oprLines.push(newLine(x1, opBtm, x2, opBtm, btmColor, 1, "dotted", extend));
              const topTarget = cfg.oTarget ? String(color.new(topColor, 40)) : TRANSPARENT;
              const btmTarget = cfg.oTarget ? String(color.new(btmColor, 40)) : TRANSPARENT;
              s.oprLines.push(newLine(x1, s.R2, x2, s.R2, topTarget, 1, "solid", extend));
              s.oprLines.push(newLine(x1, s.S2, x2, s.S2, btmTarget, 1, "solid", extend));
              s.oprLines.push(newLine(x1, s.R1, x2, s.R1, topTarget, 1, "solid", extend));
              s.oprLines.push(newLine(x1, s.S1, x2, s.S1, btmTarget, 1, "solid", extend));
              s.oprBoxes.push(newBox(
                x1,
                s.R1,
                x1 + 1,
                s.R2,
                "#2962FF",
                0,
                "solid",
                cfg.oTargetBoxes ? String(color.new(topColor, O_TRANSP)) : TRANSPARENT
              ));
              s.oprBoxes.push(newBox(
                x1,
                s.S1,
                x1 + 1,
                s.S2,
                "#2962FF",
                0,
                "solid",
                cfg.oTargetBoxes ? String(color.new(btmColor, O_TRANSP)) : TRANSPARENT
              ));
              if (cfg.oTarget) {
                const m = s.oprLines.length;
                const fillS = { line1: s.oprLines[m - 1], line2: s.oprLines[m - 3], color: String(color.new(btmColor, 96)) };
                const fillR = { line1: s.oprLines[m - 2], line2: s.oprLines[m - 4], color: String(color.new(topColor, 96)) };
                newFill(fillS);
                newFill(fillR);
                s.oprLinefills.unshift(fillS);
                s.oprLinefills.unshift(fillR);
              }
              const topPrice = str.tostring(opTop, "mintick", MINTICK);
              const btmPrice = str.tostring(opBtm, "mintick", MINTICK);
              const t1 = cfg.oLabel1 === "price" ? topPrice : cfg.oLabel1;
              const t2 = cfg.oLabel2 === "price" ? btmPrice : cfg.oLabel2;
              s.opLabel1 = labels.add({
                x: x1 - 1,
                y: opTop,
                text: t1,
                yloc: "price",
                style: "label_right",
                color: topColor,
                textColor: topTextColor,
                size: cfg.oSize,
                tooltip: topPrice
              });
              s.opLabel2 = labels.add({
                x: x1 - 1,
                y: opBtm,
                text: t2,
                yloc: "price",
                style: "label_right",
                color: btmColor,
                textColor: botTextColor,
                size: cfg.oSize,
                tooltip: btmPrice
              });
              labels.hold(site("op1"), s.opLabel1);
              labels.hold(site("op2"), s.opLabel2);
              s.oprLabels.push(s.opLabel1, s.opLabel2);
              alertCalls.push({ time, message: "Opening range is fixed.", freq: "once_per_bar" });
            } else if (s.isOpened) {
              const flag = (y, textColor) => {
                if (cfg.oBreakoutIcon) {
                  labels.add({ x: i, y, text: "\xD7", yloc: "price", style: "label_center", color: TRANSPARENT, textColor, size: "large" });
                }
              };
              if (s.crossR1(high, s.R1) && !s.reachedR1) {
                s.reachedR1 = true;
                flag(high, AC_BLUE);
              }
              if (s.crossR2(high, s.R2) && !s.reachedR2) {
                s.reachedR2 = true;
                flag(high, AC_BLUE);
              }
              if (s.crossS1(low, s.S1) && !s.reachedS1) {
                s.reachedS1 = true;
                flag(low, AC_RED);
              }
              if (s.crossS2(low, s.S2) && !s.reachedS2) {
                s.reachedS2 = true;
                flag(low, AC_RED);
              }
            }
          } else if (ended) {
            if (cfg.oNowOnly) {
              clear(s.oprLines, -1, removeLine);
              clear(s.oprLabels, -1, removeLabel);
              clear(s.oprBoxes, -1, removeBox);
            } else if (s.oprLines.length > 0) {
              for (let j = 0; j <= 5; j++) {
                const k2 = s.oprLines.length - (j + 1);
                if (k2 < -s.oprLines.length)
                  throw new Error(`In 'array.get()' function. Index ${k2} is out of bounds, array size is ${s.oprLines.length}.`);
                s.oprLines[(k2 + s.oprLines.length) % s.oprLines.length].x2 = x2 - endOffset;
              }
              for (let j = 0; j <= 1; j++) {
                const m = s.oprLabels.length;
                const k2 = m - (j + 1);
                if (m === 0 || k2 < -m)
                  throw new Error(`In 'array.get()' function. Index ${k2} is out of bounds, array size is ${m}.`);
                const l = s.oprLabels[(k2 + m) % m];
                l.text = "";
                l.style = "label_center";
                l.textColor = cfg.oColor === OPTION_CANDLE_COLOR2 ? ge(l.y, s.savedTop) ? AC_BLUE : AC_RED : col;
                l.color = TRANSPARENT;
                l.size = "tiny";
                l.x = x1;
              }
            }
            const any = s.reachedR1 || s.reachedR2 || s.reachedS1 || s.reachedS2;
            s.op.total += 1;
            if (any)
              s.op.reached += 1;
            if (s.reachedR1)
              s.op.reachedR1 += endOffset;
            if (s.reachedR2)
              s.op.reachedR2 += endOffset;
            if (s.reachedS1)
              s.op.reachedS1 += endOffset;
            if (s.reachedS2)
              s.op.reachedS2 += endOffset;
            s.R1 = NaN;
            s.R2 = NaN;
            s.S1 = NaN;
            s.S2 = NaN;
            s.reachedR1 = false;
            s.reachedR2 = false;
            s.reachedS1 = false;
            s.reachedS2 = false;
            s.isOpened = false;
            s.savedTop = NaN;
          }
        }
        if (show) {
          if (started) {
            s.currentLine = newLine(x1, close, x1 + 2, close, col, 3);
            lines.hold(site("current"), s.currentLine);
          } else if (inS) {
            if (s.currentLine) {
              s.currentLine.y1 = close;
              s.currentLine.y2 = close;
            }
          } else if (ended) {
            removeLine(s.currentLine);
          }
        }
      }
      if (s.showFib) {
        if (started)
          clear(s.fib, s.extended ? -1 : hist * 3 - 4, removeLine);
        const levels = [[0.5, 2, "solid"], [0.628, fLineWidth, fLineStyle], [0.382, fLineWidth, fLineStyle]];
        levels.forEach(([level, width, style], f) => {
          if (!show)
            return;
          const y = (top - bottom) * level + bottom;
          const line2 = s.fibLines[f];
          if (started) {
            const created = newLine(x1, y, x2, y, String(color.new(col, 30)), width, style);
            s.fibLines[f] = created;
            lines.hold(site(`fib${f}`), created);
            s.fib.push(created);
            if (s.extended)
              created.extend = "right";
          } else if (inS) {
            if (line2) {
              line2.y1 = y;
              line2.y2 = y;
              if (differs(line2.x2, x2))
                line2.x2 = x2;
            }
          } else if (ended) {
            if (line2 && differs(line2.x2, x2 - endOffset))
              line2.x2 = x2 - endOffset;
          }
        });
      }
      s.prevTop = top;
      s.prevBottom = bottom;
      isSess.push(inS);
    });
    const positive = gt(close, open);
    let barColor = null;
    let candleColor = null;
    sessions.forEach((s, k) => {
      if (s.chart !== OPTION_NO && isSess[k]) {
        const sessColor = positive ? s.barColor1 : s.barColor2;
        barColor = s.chart === OPTION_CHART_1 ? sessColor : null;
        candleColor = s.chart === OPTION_CHART_2 ? sessColor : null;
      }
    });
    if (barColor !== null)
      barColors.push({ time, color: barColor });
    const lineColor = candleColor ?? "transparent";
    candles.push({ time, open, high, low, close, color: positive ? TRANSPARENT : lineColor, borderColor: lineColor, wickColor: lineColor });
    sessions.forEach((s, k) => {
      if (cfg.alert1Show && s.show) {
        const alertLabel = (x, text) => labels.add({
          x,
          y: close,
          text,
          yloc: "abovebar",
          color: s.colour,
          textColor: WHITE,
          size: "small",
          style: "label_down"
        });
        if (isSess[k] && !s.prevIn)
          alertLabel(i, "Start");
        if (!isSess[k] && s.prevIn)
          alertLabel(i - endOffset, "End");
      }
    });
    sessions.forEach((s, k) => {
      plots[`plot${2 * k}`].push({ time, value: cfg.alert3Show ? s.ohlc.high : NaN, color: s.colour });
      plots[`plot${2 * k + 1}`].push({ time, value: cfg.alert3Show ? s.ohlc.low : NaN, color: s.colour });
    });
    sessions.forEach((s, k) => {
      alertFlags[2 * k][i] = isSess[k] && !s.prevIn;
      alertFlags[2 * k + 1][i] = !isSess[k] && s.prevIn;
      if (!isSess[k]) {
        alertFlags[8 + 2 * k][i] = s.alertCrossHigh(close, s.ohlc.high);
        alertFlags[9 + 2 * k][i] = s.alertCrossLow(close, s.ohlc.low);
      }
    });
    sessions.forEach((s, k) => {
      if (!cfg.alert3Show || isSess[k])
        return;
      if (s.crossHigh(close, s.ohlc.high)) {
        markers.push({
          time,
          position: "atPriceMiddle",
          price: s.ohlc.high,
          shape: "triangleUp",
          color: s.colour,
          size: "tiny",
          id: `shape${2 * k}`
        });
      }
      if (s.crossLow(close, s.ohlc.low)) {
        markers.push({
          time,
          position: "atPriceMiddle",
          price: s.ohlc.low,
          shape: "triangleDown",
          color: s.colour,
          size: "tiny",
          id: `shape${2 * k + 1}`
        });
      }
    });
    if (cfg.showInfo && i === n - 1) {
      const data = sessions.filter((s) => s.priceRanges.length > 0);
      const header = String(color.new(TABLE_TEXT, 60));
      const put = (cell) => infoCells.set(`${cell.column}:${cell.row}`, cell);
      put({ column: 0, row: 0, text: "Session", textColor: header, textSize: cfg.infoSize, textHAlign: "center" });
      put({ column: 1, row: 0, text: "", textColor: header, textSize: cfg.infoSize });
      put({ column: 2, row: 0, text: "Cur", textColor: header, textSize: cfg.infoSize });
      put({ column: 3, row: 0, text: `Avg(${str.tostring(infoPeriod)})`, textColor: header, textSize: cfg.infoSize });
      put({ column: 4, row: 0, text: "%", textColor: header, textSize: cfg.infoSize });
      infoMerges.push({ startColumn: 0, startRow: 0, endColumn: 1, endRow: 0 });
      data.forEach((s, r) => {
        const inSession = s.inSession && isMarket;
        const p = s.ohlc.hl / s.priceRangeAvg;
        const curBase = gt(0.75, p) ? MONOKAI_GREEN : gt(1.25, p) ? MONOKAI_ORANGE : MONOKAI_RED;
        const price = cfg.infoValueType === "Price";
        const v1 = price ? str.tostring(s.ohlc.hl, "mintick", MINTICK) : str.tostring(toPips(s.ohlc.hl), "#.#");
        const v2 = price ? str.tostring(s.priceRangeAvg, "mintick", MINTICK) : str.tostring(toPips(s.priceRangeAvg), "#.#");
        const nameColor = inSession ? TABLE_TEXT : String(color.new(MONOKAI_GRAY, 30));
        const indColor = inSession ? AC_GREEN : String(color.new(AC_GRAY, 30));
        const curColor = inSession ? curBase : String(color.new(curBase, 60));
        const row = r + 1;
        put({ column: 0, row, text: s.name, textColor: nameColor, textSize: cfg.infoSize, textHAlign: "left" });
        put({ column: 1, row, text: inSession ? "\u25C9" : "\u25CF", textColor: indColor, textSize: "tiny", textHAlign: "center", textVAlign: "center" });
        put({ column: 2, row, text: v1, textColor: curColor, textSize: cfg.infoSize, textHAlign: "right", fontFamily: "monospace" });
        put({ column: 3, row, text: v2, textColor: nameColor, textSize: cfg.infoSize, textHAlign: "right", fontFamily: "monospace" });
        put({ column: 4, row, text: str.format("{0,number,percent}", p), textColor: curColor, textSize: cfg.infoSize, textHAlign: "right", fontFamily: "monospace" });
      });
    }
    if (cfg.showOpTable) {
      const data = sessions.filter((s) => s.op.reached > 0).reverse();
      const put = (cell) => {
        if (cell.row > 4)
          throw new Error(`Row ${cell.row} is out of table bounds, number of rows is 5.`);
        opCells.set(`${cell.column}:${cell.row}`, cell);
      };
      put({ column: 0, row: 0, text: `Opening range(${tickerOf(chart)})${data.length === 0 ? " (No data)" : ""}`, textSize: cfg.infoSize });
      if (!opMerges.length)
        opMerges.push({ startColumn: 0, startRow: 0, endColumn: 6, endRow: 0 });
      if (data.length > 0) {
        ["Session", "Sum", "R1", "S1", "R2", "S2", "Total"].forEach((text, column) => {
          put({ column, row: 1, text, textSize: cfg.infoSize });
        });
        let row = 2;
        data.forEach((s, r) => {
          row += r;
          const pct = (count) => str.format("{0,number,percent}", count / s.op.total);
          const mono = (column, text) => put({
            column,
            row,
            text,
            fontFamily: "monospace",
            textHAlign: "right",
            textColor: TABLE_TEXT,
            textSize: cfg.infoSize
          });
          put({ column: 0, row, text: s.name, textSize: cfg.infoSize, textColor: TABLE_TEXT, textHAlign: "left" });
          mono(1, pct(s.op.reached));
          mono(2, pct(s.op.reachedR1));
          mono(3, pct(s.op.reachedS1));
          mono(4, pct(s.op.reachedR2));
          mono(5, pct(s.op.reachedS2));
          mono(6, str.tostring(s.op.total));
        });
      }
    }
    sessions.forEach((s, k) => {
      s.prevIn = isSess[k];
    });
  }
  setDrawingBar(null);
  const at = (x) => x >= 0 && x < n ? bars[x].time : barTime(bars, x);
  const drawn = (...xs) => xs.every((x) => !Number.isNaN(at(x)));
  const lineOut = /* @__PURE__ */ new Map();
  for (const l of lines.items) {
    if (!drawn(l.x1, l.x2))
      continue;
    lineOut.set(l, {
      time1: at(l.x1),
      price1: l.y1,
      time2: at(l.x2),
      price2: l.y2,
      color: l.color,
      width: l.width,
      style: l.style,
      ...l.extend !== "none" ? { extend: l.extend } : {}
    });
  }
  const boxOut = boxes.items.filter((b) => drawn(b.left, b.right)).map((b) => ({
    time1: at(b.left),
    price1: b.top,
    time2: at(b.right),
    price2: b.bottom,
    bgColor: b.bgColor,
    borderColor: b.borderColor,
    borderWidth: b.borderWidth,
    borderStyle: b.borderStyle,
    ...b.extend !== "none" ? { extend: b.extend } : {}
  }));
  const labelOut = labels.items.filter((l) => drawn(l.x)).map((l) => ({
    time: at(l.x),
    price: l.y,
    text: l.text,
    color: l.color,
    textColor: l.textColor,
    style: l.style,
    size: l.size,
    ...l.yloc !== "price" ? { yloc: l.yloc } : {},
    ...l.tooltip !== void 0 ? { tooltip: l.tooltip } : {}
  }));
  const linefills = [];
  for (const f of linefill.all().map((r) => fillData.get(r))) {
    const a = lineOut.get(f.line1);
    const b = lineOut.get(f.line2);
    if (a && b)
      linefills.push({ line1: a, line2: b, color: f.color });
  }
  const tables = [];
  if (n > 0) {
    const tableStyle = { bgColor: TABLE_BG, frameColor: TABLE_FRAME, frameWidth: 2, borderColor: TABLE_FRAME, borderWidth: 1 };
    tables.push({
      position: "bottom_right",
      columns: 7,
      rows: 5,
      cells: [...opCells.values()],
      ...opMerges.length > 0 ? { merges: opMerges } : {},
      ...tableStyle
    });
    if (cfg.showInfo) {
      tables.push({ position: "top_right", columns: 5, rows: 5, cells: [...infoCells.values()], merges: infoMerges, ...tableStyle });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    markers,
    barColors,
    plotCandles: { plotcandle0: candles },
    lines: [...lineOut.values()],
    boxes: boxOut,
    labels: labelOut,
    linefills,
    tables,
    alerts: alertStates(alertConditions, bars, alertFlags),
    alertCalls
  };
}
var alertConditions = [
  ...[1, 2, 3, 4].flatMap((k) => [
    { id: `alert${2 * k - 2}`, title: `Session #${k} started`, message: "Alert Fired!" },
    { id: `alert${2 * k - 1}`, title: `Session #${k} ended`, message: "Alert Fired!" }
  ]),
  ...[1, 2, 3, 4].flatMap((k) => [
    { id: `alert${2 * k + 6}`, title: `Session #${k} High crossed (after session closed)`, message: "Alert Fired!" },
    { id: `alert${2 * k + 7}`, title: `Session #${k} Low crossed (after session closed)`, message: "Alert Fired!" }
  ])
];
var FxMarketSessions = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  hasAlertFunction
};
export {
  FxMarketSessions,
  alertConditions,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
