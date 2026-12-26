import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/ict-liquidity-sweep-swing-fail-pattern-v-1.ts
import {
  ta,
  str,
  Series,
  time as pineTime,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  prd: 10,
  maxActiveLines: 5,
  tzManual: "UTC-4",
  activeWidth: 2,
  asiaSess: "2000-0000",
  colAsia: "#FFEB3B",
  londonSess: "0200-0500",
  colLondon: "#00897B",
  nyAmSess: "0830-1100",
  colNyAm: "#FF9800",
  nyPmSess: "1330-1600",
  colNyPm: "#E040FB",
  colOther: "#787B86",
  labelSize: "Large",
  lblOffset: 30,
  flipText: false,
  showPrice: true,
  showX: true,
  colLineX: "#787B86",
  colTxtX: "#363A45",
  styleX: "Dotted",
  showSfp: true,
  colLineSfp: "#FF5252",
  colTxtSfp: "#363A45",
  styleSfp: "Dashed",
  showMss: true,
  colLineMss: "#363A45",
  colTxtMss: "#363A45",
  styleMss: "Solid"
};
var G_MAIN = "Main Logic";
var G_SESS = "Active Session Lines";
var G_VIS = "Display & Size Settings";
var G_X = "Style: X (Sweep)";
var G_SFP = "Style: SFP (Fakeout)";
var G_MSS = "Style: MSS (Breakout)";
var STYLES = ["Solid", "Dashed", "Dotted"];
var inputConfig = [
  { id: "prd", type: "int", title: "Pivot Period", defval: 10, min: 2, group: G_MAIN },
  { id: "maxActiveLines", type: "int", title: "Max Active Lines", defval: 5, min: 1, group: G_MAIN },
  {
    id: "tzManual",
    type: "string",
    title: "Timezone",
    defval: "UTC-4",
    options: ["UTC-5", "UTC-4", "America/New_York", "Asia/Bangkok"],
    group: G_MAIN
  },
  { id: "activeWidth", type: "int", title: "Active Line Width", defval: 2, min: 1, group: G_SESS },
  { id: "asiaSess", type: "session", title: "Asian Session", defval: "2000-0000", group: G_SESS },
  { id: "colAsia", type: "color", title: "Asian Color", defval: "#FFEB3B", group: G_SESS },
  { id: "londonSess", type: "session", title: "London Session", defval: "0200-0500", group: G_SESS },
  { id: "colLondon", type: "color", title: "London Color", defval: "#00897B", group: G_SESS },
  { id: "nyAmSess", type: "session", title: "NY AM Session", defval: "0830-1100", group: G_SESS },
  { id: "colNyAm", type: "color", title: "NY AM Color", defval: "#FF9800", group: G_SESS },
  { id: "nyPmSess", type: "session", title: "NY PM Session", defval: "1330-1600", group: G_SESS },
  { id: "colNyPm", type: "color", title: "NY PM Color", defval: "#E040FB", group: G_SESS },
  { id: "colOther", type: "color", title: "Outside Session Color", defval: "#787B86", group: G_SESS },
  {
    id: "labelSize",
    type: "string",
    title: "Text Size",
    defval: "Large",
    options: ["Tiny", "Small", "Normal", "Large", "Huge"],
    group: G_VIS
  },
  {
    id: "lblOffset",
    type: "float",
    title: "Text Distance (Ticks)",
    defval: 30,
    min: 0,
    group: G_VIS,
    tooltip: "\u0E1B\u0E23\u0E31\u0E1A\u0E40\u0E25\u0E02\u0E19\u0E35\u0E49: \u0E19\u0E49\u0E2D\u0E22 = \u0E43\u0E01\u0E25\u0E49, \u0E21\u0E32\u0E01 = \u0E44\u0E01\u0E25"
  },
  {
    id: "flipText",
    type: "bool",
    title: "Flip Text Position (\u0E2A\u0E25\u0E31\u0E1A\u0E1A\u0E19/\u0E25\u0E48\u0E32\u0E07)",
    defval: false,
    group: G_VIS,
    tooltip: "\u0E40\u0E1C\u0E37\u0E48\u0E2D\u0E2D\u0E22\u0E32\u0E01\u0E2A\u0E25\u0E31\u0E1A\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21"
  },
  { id: "showPrice", type: "bool", title: "Show Price Labels (Active)", defval: true, group: G_VIS },
  { id: "showX", type: "bool", title: "Show X", defval: true, group: G_X },
  { id: "colLineX", type: "color", title: "Line Color", defval: "#787B86", group: G_X },
  { id: "colTxtX", type: "color", title: "Text Color", defval: "#363A45", group: G_X },
  { id: "styleX", type: "string", title: "Line Style", defval: "Dotted", options: STYLES, group: G_X },
  { id: "showSfp", type: "bool", title: "Show SFP", defval: true, group: G_SFP },
  { id: "colLineSfp", type: "color", title: "Line Color", defval: "#FF5252", group: G_SFP },
  { id: "colTxtSfp", type: "color", title: "Text Color", defval: "#363A45", group: G_SFP },
  { id: "styleSfp", type: "string", title: "Line Style", defval: "Dashed", options: STYLES, group: G_SFP },
  { id: "showMss", type: "bool", title: "Show MSS", defval: true, group: G_MSS },
  { id: "colLineMss", type: "color", title: "Line Color", defval: "#363A45", group: G_MSS },
  { id: "colTxtMss", type: "color", title: "Text Color", defval: "#363A45", group: G_MSS },
  { id: "styleMss", type: "string", title: "Line Style", defval: "Solid", options: STYLES, group: G_MSS }
];
var plotConfig = [];
var metadata = {
  title: "SMC Target Liquidity V.35 (Manual Distance Control)",
  shortTitle: "SMC Target Liquidity V.35 (Manual Distance Control)",
  overlay: true
};
var MAX_COUNT = 500;
var LINE_EXTENSION = 15;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => a - b <= EPS;
var ge = (a, b) => b - a <= EPS;
function styleOf(s) {
  return s === "Dotted" ? "dotted" : s === "Dashed" ? "dashed" : "solid";
}
function sizeOf(s) {
  switch (s) {
    case "Tiny":
      return "tiny";
    case "Small":
      return "small";
    case "Large":
      return "large";
    case "Huge":
      return "huge";
    default:
      return "normal";
  }
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const prd = cfg.prd;
  const mintick = mintickOf(chart);
  const inMs = n > 0 && bars[0].time >= 1e12;
  const styleX = styleOf(cfg.styleX);
  const styleSfp = styleOf(cfg.styleSfp);
  const styleMss = styleOf(cfg.styleMss);
  const finalSize = sizeOf(cfg.labelSize);
  const sessionColors = [cfg.colNyPm, cfg.colNyAm, cfg.colLondon, cfg.colAsia];
  const sessionInputs = [cfg.nyPmSess, cfg.nyAmSess, cfg.londonSess, cfg.asiaSess];
  const phArr = ta.pivothigh(new Series(bars, (b) => b.high), prd, prd).toArray();
  const plArr = ta.pivotlow(new Series(bars, (b) => b.low), prd, prd).toArray();
  resetDrawings({ line: MAX_COUNT, label: MAX_COUNT });
  const C = (i) => i >= 0 ? bars[i].close : NaN;
  const interval = barInterval(bars);
  const barMs = inMs ? interval : interval * 1e3;
  const sessionsOf = (i) => {
    const t = inMs ? bars[i].time : bars[i].time * 1e3;
    return sessionInputs.map((s) => pineTime.inSession(t, `${s}:1234567`, cfg.tzManual, barMs));
  };
  const sides = [
    // Buy lines (pivot lows)
    // (var label newlabel = na: one variable per side)
    { buy: true, pivots: plArr, active: [], newLabel: varDrawing(), kept: null },
    // Sell lines (pivot highs)
    { buy: false, pivots: phArr, active: [], newLabel: varDrawing(), kept: null }
  ];
  const offsetVal = cfg.lblOffset * mintick;
  const multHigh = cfg.flipText ? -1 : 1;
  const multLow = cfg.flipText ? 1 : -1;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const { high, low, close } = bars[i];
    for (const side of sides) {
      const pv = side.pivots[i];
      if (pv === null || pv === void 0 || Number.isNaN(pv))
        continue;
      let isBroken = false;
      for (let k = 0; k <= prd - 1; k++) {
        if (side.buy ? lt(bars[i - k].low, pv) : gt(bars[i - k].high, pv)) {
          isBroken = true;
          break;
        }
      }
      if (isBroken)
        continue;
      const was = side.kept;
      side.kept = sessionsOf(i);
      let lineCol = cfg.colOther;
      if (was) {
        const k = was.indexOf(true);
        if (k >= 0)
          lineCol = sessionColors[k];
      }
      const newLine = line.new(i - prd, pv, i + LINE_EXTENSION, pv, "bar_index", "none", lineCol, "solid", cfg.activeWidth);
      if (cfg.showPrice) {
        side.newLabel.value = label.new(
          i + LINE_EXTENSION,
          pv,
          str.tostring(pv, "mintick", mintick),
          "bar_index",
          "price",
          lineCol,
          "label_left",
          "#FFFFFF",
          "small"
        );
      }
      side.active.push({ line: newLine, label: side.newLabel.value ?? null, price: pv });
      if (side.active.length > cfg.maxActiveLines) {
        const old = side.active.shift();
        line.delete(old.line);
        if (old.label)
          label.delete(old.label);
      }
    }
    for (const side of sides) {
      const mult = side.buy ? multLow : multHigh;
      for (let k = side.active.length - 1; k >= 0; k--) {
        const { line: l, label: lb, price: lvl } = side.active[k];
        const prev = C(i - 1);
        let event = null;
        const sfp = side.buy ? gt(close, lvl) && lt(prev, lvl) : lt(close, lvl) && gt(prev, lvl);
        const mss = side.buy ? lt(close, lvl) && lt(prev, lvl) && lt(close, prev) : gt(close, lvl) && gt(prev, lvl) && gt(close, prev);
        const x = side.buy ? le(low, lvl) && gt(close, lvl) : ge(high, lvl) && lt(close, lvl);
        if (sfp) {
          event = { text: "SFP", show: cfg.showSfp, lineCol: cfg.colLineSfp, txtCol: cfg.colTxtSfp, style: styleSfp };
        } else if (mss) {
          event = { text: "MSS", show: cfg.showMss, lineCol: cfg.colLineMss, txtCol: cfg.colTxtMss, style: styleMss };
        } else if (x) {
          event = { text: "X", show: cfg.showX, lineCol: cfg.colLineX, txtCol: cfg.colTxtX, style: styleX };
        }
        if (event) {
          line.set_x2(l, i);
          line.set_color(l, event.lineCol);
          line.set_style(l, event.style);
          if (lb)
            label.delete(lb);
          if (event.show) {
            const midX = Math.round((line.get_x1(l) + i) / 2);
            label.new(midX, lvl + offsetVal * mult, event.text, "bar_index", "price", "rgba(255, 255, 255, 0)", "none", event.txtCol, finalSize);
          }
          side.active.splice(k, 1);
        } else {
          line.set_x2(l, i + LINE_EXTENSION);
          if (lb)
            label.set_x(lb, i + LINE_EXTENSION);
        }
      }
    }
  }
  setDrawingBar(null);
  const timeOf = (x) => barTime(bars, x, interval);
  const outLines = line.all().map((l) => ({
    time1: timeOf(l.x1),
    price1: l.y1,
    time2: timeOf(l.x2),
    price2: l.y2,
    color: String(l.color),
    width: cfg.activeWidth,
    ...l.style !== "solid" ? { style: l.style } : {}
  }));
  const outLabels = label.all().filter((l) => !Number.isNaN(l.x)).map((l) => ({
    time: timeOf(l.x),
    price: l.y,
    text: l.text ?? "",
    color: String(l.color),
    textColor: String(l.textcolor),
    style: l.style,
    size: l.size
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: outLines,
    labels: outLabels
  };
}
var IctLiquiditySweepSwingFailPatternV1 = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  IctLiquiditySweepSwingFailPatternV1,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
