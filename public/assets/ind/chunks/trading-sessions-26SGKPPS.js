import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/standard/trading-sessions.ts
import {
  box,
  label,
  line,
  linefill,
  str,
  color,
  time as scriptTime,
  timeframe as scriptTimeframe,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  showSessionNames: true,
  showSessionOC: true,
  showSessionTickRange: true,
  showSessionAverage: true,
  showFirst: true,
  firstSessionName: "Tokyo",
  firstSessionTime: "0900-1500",
  firstSessionTZ: "Asia/Tokyo",
  firstSessionColor: "rgba(41, 98, 255, 0.15)",
  showSecond: true,
  secondSessionName: "London",
  secondSessionTime: "0830-1630",
  secondSessionTZ: "Europe/London",
  secondSessionColor: "rgba(255, 152, 0, 0.15)",
  showThird: true,
  thirdSessionName: "New York",
  thirdSessionTime: "0930-1600",
  thirdSessionTZ: "America/New_York",
  thirdSessionColor: "rgba(8, 153, 129, 0.15)"
};
var TZ_TOOLTIP_TEXT = "The session's time zone, specified in either GMT notation (e.g., 'GMT-5') or as an IANA time zone database name (e.g., 'America/New_York'). We recommend the latter since it includes other time-related changes, such as daylight savings.";
var sessionInputs = (k, show, group) => [
  { id: show, type: "bool", title: "Show session", defval: defaultInputs[show], group, display: "none" },
  { id: `${k}SessionName`, type: "string", title: "Displayed name", defval: defaultInputs[`${k}SessionName`], group, display: "none", active: show },
  { id: `${k}SessionTime`, type: "session", title: "Session time", defval: defaultInputs[`${k}SessionTime`], group, display: "none", active: show },
  { id: `${k}SessionTZ`, type: "string", title: "Session timezone", defval: defaultInputs[`${k}SessionTZ`], group, display: "none", tooltip: TZ_TOOLTIP_TEXT, active: show },
  { id: `${k}SessionColor`, type: "color", title: "Session color", defval: defaultInputs[`${k}SessionColor`], group, active: show }
];
var inputConfig = [
  { id: "showSessionNames", type: "bool", title: "Show session names", defval: true, display: "none" },
  { id: "showSessionOC", type: "bool", title: "Draw session open and close lines", defval: true, display: "none" },
  { id: "showSessionTickRange", type: "bool", title: "Show tick range for each session", defval: true, display: "none" },
  { id: "showSessionAverage", type: "bool", title: "Show average price per session", defval: true, display: "none" },
  ...sessionInputs("first", "showFirst", "First Session"),
  ...sessionInputs("second", "showSecond", "Second session"),
  ...sessionInputs("third", "showThird", "Third session")
];
var plotConfig = [];
var metadata = {
  title: "Trading Sessions",
  shortTitle: "Trading Sessions",
  overlay: true
};
var MAX_OBJECTS = 500;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const result = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {}
  };
  if (n === 0)
    return result;
  const tf = chartTimeframe(bars, chart);
  if (tf !== "" && scriptTimeframe.info(tf).isdwm) {
    throw new Error("This indicator can only be used on intraday timeframes.");
  }
  const unit = bars[0].time >= 1e12 ? 1 : 1e3;
  const barMs = tf !== "" ? scriptTimeframe.in_seconds(tf) * 1e3 : void 0;
  const mintick = mintickOf(chart);
  const isChange = periodChanges(bars, "1D", chart);
  const sessionInfos = [];
  if (cfg.showFirst)
    sessionInfos.push({ color: cfg.firstSessionColor, name: cfg.firstSessionName, session: cfg.firstSessionTime, timezone: cfg.firstSessionTZ, active: null });
  if (cfg.showSecond)
    sessionInfos.push({ color: cfg.secondSessionColor, name: cfg.secondSessionName, session: cfg.secondSessionTime, timezone: cfg.secondSessionTZ, active: null });
  if (cfg.showThird)
    sessionInfos.push({ color: cfg.thirdSessionColor, name: cfg.thirdSessionName, session: cfg.thirdSessionTime, timezone: cfg.thirdSessionTZ, active: null });
  resetDrawings({ line: MAX_OBJECTS, box: MAX_OBJECTS, label: MAX_OBJECTS });
  const setName = (dis, name) => {
    const boxText = [];
    if (cfg.showSessionTickRange) {
      boxText.push("Range: " + str.tostring((box.get_top(dis.sessionBox) - box.get_bottom(dis.sessionBox)) / mintick, "mintick", mintick));
    }
    if (cfg.showSessionAverage)
      boxText.push("Avg: " + str.tostring(dis.sumClose / dis.numOfBars, "mintick", mintick));
    if (cfg.showSessionNames)
      boxText.push(name);
    label.set_y(dis.sessionLabel, box.get_bottom(dis.sessionBox));
    label.set_text(dis.sessionLabel, boxText.join("\n"));
  };
  const createSessionDisplay = (info, i) => {
    const b = bars[i];
    const boxColor = info.color;
    const opaqueColor = String(color.new(boxColor, 0));
    const sessionBox = box.new(i, b.high, i, b.low, "transparent", void 0, void 0, void 0, void 0, boxColor);
    const sessionLabel = label.new(i, b.low, "", "bar_index", "price", "transparent", "label_upper_left", opaqueColor, void 0, "left");
    const openLine = cfg.showSessionOC ? line.new(i, b.open, i, b.open, "bar_index", void 0, opaqueColor, "dashed", 1) : null;
    const closeLine = cfg.showSessionOC ? line.new(i, b.close, i, b.close, "bar_index", void 0, opaqueColor, "dashed", 1) : null;
    const avgLine = cfg.showSessionAverage ? line.new(i, b.close, i, b.close, "bar_index", void 0, opaqueColor, "dotted", 2) : null;
    const dis = { sessionBox, sessionLabel, openLine, avgLine, closeLine, sumClose: b.close, numOfBars: 1 };
    if (openLine && closeLine)
      linefill.new(openLine, closeLine, boxColor);
    setName(dis, info.name);
    info.active = dis;
  };
  const updateSessionDisplay = (info, i) => {
    const b = bars[i];
    const dis = info.active;
    dis.sumClose += b.close;
    dis.numOfBars += 1;
    box.set_top(dis.sessionBox, Math.max(box.get_top(dis.sessionBox), b.high));
    box.set_bottom(dis.sessionBox, Math.min(box.get_bottom(dis.sessionBox), b.low));
    box.set_right(dis.sessionBox, i);
    setName(dis, info.name);
    if (cfg.showSessionOC && dis.openLine && dis.closeLine) {
      line.set_x2(dis.openLine, i);
      line.set_x2(dis.closeLine, i);
      line.set_y1(dis.closeLine, b.close);
      line.set_y2(dis.closeLine, b.close);
    }
    if (cfg.showSessionAverage && dis.avgLine) {
      line.set_x2(dis.avgLine, i);
      const avg = dis.sumClose / dis.numOfBars;
      line.set_y1(dis.avgLine, avg);
      line.set_y2(dis.avgLine, avg);
    }
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const t = bars[i].time * unit;
    for (const info of sessionInfos) {
      if (scriptTime.inSession(t, info.session, info.timezone, barMs)) {
        if (info.active === null || isChange[i])
          createSessionDisplay(info, i);
        else
          updateSessionDisplay(info, i);
      } else if (info.active !== null) {
        info.active = null;
      }
    }
  }
  setDrawingBar(null);
  return { ...result, ...drawingOutputs(bars, unit === 1 ? "ms" : "s") };
}
var TradingSessions = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TradingSessions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
