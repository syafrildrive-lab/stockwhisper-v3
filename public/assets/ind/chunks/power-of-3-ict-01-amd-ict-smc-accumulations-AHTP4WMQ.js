import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/power-of-3-ict-01-amd-ict-smc-accumulations.ts
import {
  box,
  label,
  color,
  time as pineTime,
  timeframe,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  showAccumulation: true,
  accumulationSes: "1900-0100",
  accumulationColor: "#8bbcfc",
  showManipulation: true,
  manipulationSes: "0100-0700",
  manipulationColor: "#F0B884",
  showDistribution: true,
  distributionSes: "0700-1300",
  distributionColor: "#0CC1C0"
};
var inputConfig = [
  { id: "showAccumulation", type: "bool", title: "Accumulation ", defval: true, group: "Accumulation " },
  { id: "accumulationSes", type: "session", title: "", defval: "1900-0100", inline: "Accumulation", group: "Accumulation " },
  { id: "accumulationColor", type: "color", title: "Color", defval: "#8bbcfc", inline: "Accumulation", group: "Accumulation " },
  { id: "showManipulation", type: "bool", title: "Manipulation ", defval: true, group: "Manipulation " },
  { id: "manipulationSes", type: "session", title: "", defval: "0100-0700", inline: "Manipulation", group: "Manipulation " },
  { id: "manipulationColor", type: "color", title: "Color", defval: "#F0B884", inline: "Manipulation", group: "Manipulation " },
  { id: "showDistribution", type: "bool", title: "Distribution ", defval: true, group: "Distribution " },
  { id: "distributionSes", type: "session", title: "", defval: "0700-1300", inline: "Distribution", group: "Distribution " },
  { id: "distributionColor", type: "color", title: "Color", defval: "#0CC1C0", inline: "Distribution", group: "Distribution " }
];
var plotConfig = [];
var metadata = {
  title: "Power Of 3 ICT 01 [TradingFinder] AMD ICT & SMC Accumulations",
  shortTitle: "TFlab AMD",
  overlay: true
};
var MAX_OBJECTS = 500;
var TIMEZONE = "America/New_York";
var BLUE = String(color.rgb(34, 101, 155));
var NO_BACKGROUND = String(color.rgb(255, 255, 255, 100));
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const period = chartTimeframe(bars, chart);
  const drawn = /^\d+$/.test(period) && Number(period) <= 60;
  const unit = n > 0 && bars[0].time >= 1e12 ? 1 : 1e3;
  const barMs = period !== "" && timeframe.info(period).isintraday ? timeframe.in_seconds(period) * 1e3 : void 0;
  resetDrawings({ box: MAX_OBJECTS, label: MAX_OBJECTS });
  const detector = (session, css, text) => {
    const bg = String(color.new(css, 85));
    let bar = 0;
    let high = 0;
    let low = 0;
    const sessionBox = varDrawing();
    const sessionLabel = varDrawing();
    let prevOn = NaN;
    return (i) => {
      const on = pineTime.inSession(bars[i].time * unit, session, TIMEZONE, barMs) ? 1 : 0;
      const b = bars[i];
      if (prevOn === 0 && on === 1) {
        bar = i;
        high = b.high;
        low = b.low;
      } else if (prevOn === 1 || on === 1) {
        high = Math.max(b.high, high);
        low = Math.min(b.low, low);
      }
      if (on > prevOn && drawn) {
        sessionBox.value = box.new(i, high, i, low, BLUE, void 0, "dotted", void 0, "bar_index", bg);
        sessionLabel.value = label.new(Math.trunc((bar + i) / 2), high, text, "bar_index");
      }
      if (prevOn === 1 || on === 1) {
        if (sessionBox.value) {
          box.set_top(sessionBox.value, high);
          box.set_bottom(sessionBox.value, low);
          box.set_right(sessionBox.value, i);
        }
        if (sessionLabel.value) {
          label.set_x(sessionLabel.value, Math.floor((bar + i) / 2 + 0.5));
          label.set_y(sessionLabel.value, high);
        }
      }
      prevOn = on;
    };
  };
  const steps = [];
  if (cfg.showAccumulation)
    steps.push(detector(cfg.accumulationSes, cfg.accumulationColor, "Accumulation"));
  if (cfg.showManipulation)
    steps.push(detector(cfg.manipulationSes, cfg.manipulationColor, "Manipulation"));
  if (cfg.showDistribution)
    steps.push(detector(cfg.distributionSes, cfg.distributionColor, "Distribution"));
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    for (const step of steps)
      step(i);
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes: box.all().map((b) => ({
      time1: bars[b.left].time,
      price1: b.top,
      time2: bars[b.right].time,
      price2: b.bottom,
      bgColor: String(b.bgcolor),
      borderColor: BLUE,
      borderStyle: "dotted"
    })),
    labels: label.all().map((l) => ({
      time: bars[l.x].time,
      price: l.y,
      text: l.text ?? "",
      color: NO_BACKGROUND,
      textColor: BLUE,
      style: "label_down",
      size: "normal"
    }))
  };
}
var PowerOf3Ict01AmdIctSmcAccumulations = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PowerOf3Ict01AmdIctSmcAccumulations,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
