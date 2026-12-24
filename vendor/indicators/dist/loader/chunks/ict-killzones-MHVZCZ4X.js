// src/community/ict-killzones.ts
import {
  color,
  line,
  label,
  time as pineTime,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs,
  barInterval
} from "oakscriptjs";
var defaultInputs = {
  showNy: true,
  nyCss: "rgba(255, 93, 0, 0.2)",
  showLdno: true,
  ldnoCss: "rgba(0, 188, 212, 0.2)",
  showLdnc: true,
  ldncCss: "rgba(33, 87, 243, 0.2)",
  showAsia: true,
  asiaCss: "rgba(233, 30, 99, 0.2)",
  showFibs: true,
  extend: true,
  reverse: false,
  fib0: true,
  fib0Value: 0,
  fib0Css: "#787B86",
  fib236: true,
  fib236Value: 0.236,
  fib236Css: "#FFEB3B",
  fib382: true,
  fib382Value: 0.382,
  fib382Css: "#E040FB",
  fib5: true,
  fib5Value: 0.5,
  fib5Css: "#FF9800",
  fib618: true,
  fib618Value: 0.618,
  fib618Css: "#2962FF",
  fib782: true,
  fib782Value: 0.782,
  fib782Css: "#4CAF50",
  fib1: true,
  fib1Value: 1,
  fib1Css: "#787B86"
};
var KZ = "Killzones";
var RET = "Killzones Retracements";
var inputConfig = [
  { id: "showNy", type: "bool", title: "New York", defval: true, inline: "ny", group: KZ },
  { id: "nyCss", type: "color", title: "", defval: defaultInputs.nyCss, inline: "ny", group: KZ },
  { id: "showLdno", type: "bool", title: "London Open", defval: true, inline: "ldno", group: KZ },
  { id: "ldnoCss", type: "color", title: "", defval: defaultInputs.ldnoCss, inline: "ldno", group: KZ },
  { id: "showLdnc", type: "bool", title: "London Close", defval: true, inline: "ldnc", group: KZ },
  { id: "ldncCss", type: "color", title: "", defval: defaultInputs.ldncCss, inline: "ldnc", group: KZ },
  { id: "showAsia", type: "bool", title: "Asian", defval: true, inline: "asia", group: KZ },
  { id: "asiaCss", type: "color", title: "", defval: defaultInputs.asiaCss, inline: "asia", group: KZ },
  { id: "showFibs", type: "bool", title: "Show Retracements", defval: true, group: RET },
  { id: "extend", type: "bool", title: "Extend", defval: true, group: RET },
  { id: "reverse", type: "bool", title: "Reverse", defval: false, group: RET },
  { id: "fib0", type: "bool", title: "", defval: true, inline: "0", group: RET },
  { id: "fib0Value", type: "float", title: "", defval: 0, inline: "0", group: RET },
  { id: "fib0Css", type: "color", title: "", defval: "#787B86", inline: "0", group: RET },
  { id: "fib236", type: "bool", title: "", defval: true, inline: "0", group: RET },
  { id: "fib236Value", type: "float", title: "", defval: 0.236, inline: "0", group: RET },
  { id: "fib236Css", type: "color", title: "", defval: "#FFEB3B", inline: "0", group: RET },
  { id: "fib382", type: "bool", title: "", defval: true, inline: "382", group: RET },
  { id: "fib382Value", type: "float", title: "", defval: 0.382, inline: "382", group: RET },
  { id: "fib382Css", type: "color", title: "", defval: "#E040FB", inline: "382", group: RET },
  { id: "fib5", type: "bool", title: "", defval: true, inline: "382", group: RET },
  { id: "fib5Value", type: "float", title: "", defval: 0.5, inline: "382", group: RET },
  { id: "fib5Css", type: "color", title: "", defval: "#FF9800", inline: "382", group: RET },
  { id: "fib618", type: "bool", title: "", defval: true, inline: "618", group: RET },
  { id: "fib618Value", type: "float", title: "", defval: 0.618, inline: "618", group: RET },
  { id: "fib618Css", type: "color", title: "", defval: "#2962FF", inline: "618", group: RET },
  { id: "fib782", type: "bool", title: "", defval: true, inline: "618", group: RET },
  { id: "fib782Value", type: "float", title: "", defval: 0.782, inline: "618", group: RET },
  { id: "fib782Css", type: "color", title: "", defval: "#4CAF50", inline: "618", group: RET },
  { id: "fib1", type: "bool", title: "", defval: true, inline: "1", group: RET },
  { id: "fib1Value", type: "float", title: "", defval: 1, inline: "1", group: RET },
  { id: "fib1Css", type: "color", title: "", defval: "#787B86", inline: "1", group: RET }
];
var plotConfig = [];
var metadata = {
  title: "ICT Killzones [LuxAlgo]",
  shortTitle: "ICT Killzones [LuxAlgo]",
  overlay: true
};
var MAX_OBJECTS = 500;
var TZ = "UTC-5";
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const ms = n > 0 && bars[0].time >= 1e12;
  const tMs = bars.map((b) => ms ? b.time : b.time * 1e3);
  const barMs = n > 1 ? barInterval(bars) * (ms ? 1 : 1e3) : void 0;
  const inKz = (i, session) => pineTime.inSession(tMs[i], session, TZ, barMs);
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const fibs = [
    cfg.fib0 ? cfg.fib0Value : NaN,
    cfg.fib236 ? cfg.fib236Value : NaN,
    cfg.fib382 ? cfg.fib382Value : NaN,
    cfg.fib5 ? cfg.fib5Value : NaN,
    cfg.fib618 ? cfg.fib618Value : NaN,
    cfg.fib782 ? cfg.fib782Value : NaN,
    cfg.fib1 ? cfg.fib1Value : NaN
  ];
  const fibCss = [cfg.fib0Css, cfg.fib236Css, cfg.fib382Css, cfg.fib5Css, cfg.fib618Css, cfg.fib782Css, cfg.fib1Css];
  const avg = (val, max, min) => cfg.reverse ? val * min + (1 - val) * max : val * max + (1 - val) * min;
  let lines = [];
  let rMax = NaN;
  let rMin = NaN;
  let rPrev = false;
  const displayRetracements = (i, session) => {
    const b = bars[i];
    if (session && !rPrev) {
      rMax = b.high;
      rMin = b.low;
      lines = fibCss.map((c) => line.new(i, NaN, NaN, NaN, "bar_index", "none", c));
    }
    if (session || cfg.extend) {
      if (session) {
        rMax = Math.max(b.high, rMax);
        rMin = Math.min(b.low, rMin);
      }
      lines.forEach((lvl, k) => {
        const y = avg(fibs[k], rMax, rMin);
        line.set_y1(lvl, y);
        line.set_xy2(lvl, i, y);
      });
    }
    rPrev = session;
  };
  const labels = (css, txt) => {
    const lbl = varDrawing();
    let max = NaN;
    let anchor = NaN;
    let prev = false;
    const c = color.rgb(color.r(css), color.g(css), color.b(css));
    return (i, session) => {
      const b = bars[i];
      if (session && !prev) {
        max = b.high;
        anchor = tMs[i];
        lbl.value = label.new(anchor, max, txt, "bar_time", "price", "#FFFFFF00", "label_down", c, "small");
      }
      if (session && lbl.value) {
        max = Math.max(b.high, max);
        label.set_x(lbl.value, Math.trunc((tMs[i] + anchor) / 2));
        label.set_y(lbl.value, max);
      }
      prev = session;
    };
  };
  const nyLabel = labels(cfg.nyCss, "New York");
  const ldnoLabel = labels(cfg.ldnoCss, "London Open");
  const ldncLabel = labels(cfg.ldncCss, "London Close");
  const asiaLabel = labels(cfg.asiaCss, "Asian");
  const bgColors = [];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const ny = cfg.showNy && inKz(i, "0700-0900");
    const ldnOpen = cfg.showLdno && inKz(i, "0200-0500");
    const ldnClose = cfg.showLdnc && inKz(i, "1000-1200");
    const asian = cfg.showAsia && inKz(i, "2000-0000");
    if (cfg.showFibs)
      displayRetracements(i, ldnOpen || ldnClose || ny || asian);
    nyLabel(i, ny);
    ldnoLabel(i, ldnOpen);
    ldncLabel(i, ldnClose);
    asiaLabel(i, asian);
    const t = bars[i].time;
    if (ny)
      bgColors.push({ time: t, color: cfg.nyCss, id: "bgcolor0" });
    if (ldnOpen)
      bgColors.push({ time: t, color: cfg.ldnoCss, id: "bgcolor1" });
    if (ldnClose)
      bgColors.push({ time: t, color: cfg.ldncCss, id: "bgcolor2" });
    if (asian)
      bgColors.push({ time: t, color: cfg.asiaCss, id: "bgcolor3" });
  }
  setDrawingBar(null);
  const out = drawingOutputs(bars, ms ? "ms" : "s");
  const atOrAfter = (time) => {
    let lo = 0;
    let hi = n - 1;
    if (n === 0 || time > bars[n - 1].time)
      return time;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if (bars[mid].time >= time)
        hi = mid;
      else
        lo = mid + 1;
    }
    return bars[lo].time;
  };
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    bgColors,
    lines: out.lines ?? [],
    labels: (out.labels ?? []).map((l) => ({ ...l, time: atOrAfter(l.time) }))
  };
}
var IctKillzones = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  IctKillzones,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
