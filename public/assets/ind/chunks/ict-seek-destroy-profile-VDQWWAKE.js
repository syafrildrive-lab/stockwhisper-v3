import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/ict-seek-destroy-profile.ts
import {
  timeframe,
  time as pineTime,
  box,
  label,
  table,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  as_am: "2000-0300",
  askz_color: "rgba(41, 98, 255, 0.2)",
  lo_am: "0300-0830",
  ldkz_color: "rgba(255, 235, 59, 0.2)",
  ny_am: "0830-1600",
  nykz_color: "rgba(76, 175, 80, 0.2)",
  crt_inside_day: true,
  crt_outside_day: true,
  crt_close_in_lo: true,
  crt_sd_limit: true,
  sd_limit: 1,
  show_snd_pre: true,
  snd_pre_color: "#F23645",
  show_snd_day: true,
  snd_day_color: "#089981",
  show_wrn_table: true,
  wrn_msg: "Potential S&D Day",
  wrn_text: "#FFFFFF",
  wrn_bg: "#F23645",
  show_stat_table: true,
  table_position: "Top Right",
  table_size: "Auto",
  table_text: "#363A45",
  table_bg: "#FFFFFF",
  table_frame: "#363A45",
  table_border: "#363A45",
  table_border_width: 1,
  table_frame_width: 2
};
var G_KZS = "Killzones";
var G_CRT = "Success Criteria";
var G_SND = "Labels";
var G_WRN = "Warning";
var G_STY = "Statistics";
var inputConfig = [
  { id: "as_am", type: "session", title: "Asia", defval: "2000-0300", inline: "ASKZ", group: G_KZS },
  { id: "askz_color", type: "color", title: "", defval: "rgba(41, 98, 255, 0.2)", inline: "ASKZ", group: G_KZS },
  { id: "lo_am", type: "session", title: "London", defval: "0300-0830", inline: "LOKZ", group: G_KZS },
  { id: "ldkz_color", type: "color", title: "", defval: "rgba(255, 235, 59, 0.2)", inline: "LOKZ", group: G_KZS },
  { id: "ny_am", type: "session", title: "New York", defval: "0830-1600", inline: "NYKZ", group: G_KZS },
  { id: "nykz_color", type: "color", title: "", defval: "rgba(76, 175, 80, 0.2)", inline: "NYKZ", group: G_KZS },
  { id: "crt_inside_day", type: "bool", title: "NY Stays Within London Range", defval: true, group: G_CRT, tooltip: "The New York range is contained within the London range" },
  { id: "crt_outside_day", type: "bool", title: "NY Exceeds London High & Low", defval: true, group: G_CRT, tooltip: "The New York range exceeds both the high and low of the London range" },
  { id: "crt_close_in_lo", type: "bool", title: "NY Closes Within London Range", defval: true, group: G_CRT, tooltip: "The New York range closes within the London range" },
  { id: "crt_sd_limit", type: "bool", title: "NY Range Too Small", defval: true, inline: "SD", group: G_CRT, tooltip: "The New York range will be compared to the standard deviation of its historical ranges, multiplied by this factor" },
  { id: "sd_limit", type: "float", title: "", defval: 1, inline: "SD", group: G_CRT },
  { id: "show_snd_pre", type: "bool", title: "Potential S&D Day", defval: true, inline: "PRE", group: G_SND, tooltip: "If London took both sides of the Asian range, this label will be generated" },
  { id: "snd_pre_color", type: "color", title: "", defval: "#F23645", inline: "PRE", group: G_SND },
  { id: "show_snd_day", type: "bool", title: "Successful S&D Day", defval: true, inline: "POST", group: G_SND, tooltip: "If New York met any of the selected success criteria, this label will populate" },
  { id: "snd_day_color", type: "color", title: "", defval: "#089981", inline: "POST", group: G_SND },
  { id: "show_wrn_table", type: "bool", title: "Show Warning", defval: true, group: G_WRN, tooltip: "Display the custom warning message when it is a potential S&D day (for the duration of the NY session)" },
  { id: "wrn_msg", type: "string", title: "Warning Message", defval: "Potential S&D Day", group: G_WRN },
  { id: "wrn_text", type: "color", title: "Text Color", defval: "#FFFFFF", group: G_WRN },
  { id: "wrn_bg", type: "color", title: "Table Background", defval: "#F23645", group: G_WRN },
  { id: "show_stat_table", type: "bool", title: "Show Statistics Table", defval: true, group: G_STY },
  {
    id: "table_position",
    type: "string",
    title: "Table Position",
    defval: "Top Right",
    group: G_STY,
    options: ["Bottom Center", "Bottom Left", "Bottom Right", "Middle Center", "Middle Left", "Middle Right", "Top Center", "Top Left", "Top Right"]
  },
  { id: "table_size", type: "string", title: "Text Size", defval: "Auto", options: ["Auto", "Tiny", "Small", "Normal", "Large", "Huge"], group: G_STY },
  { id: "table_text", type: "color", title: "Text", defval: "#363A45", group: G_STY },
  { id: "table_bg", type: "color", title: "Table Background", defval: "#FFFFFF", group: G_STY },
  { id: "table_frame", type: "color", title: "Table Frame", defval: "#363A45", group: G_STY },
  { id: "table_border", type: "color", title: "Table Border", defval: "#363A45", group: G_STY },
  { id: "table_border_width", type: "int", title: "Table Border Width", defval: 1, group: G_STY },
  { id: "table_frame_width", type: "int", title: "Table Frame Width", defval: 2, group: G_STY }
];
var plotConfig = [];
var metadata = {
  title: "ICT Seek & Destroy Profile [TFO]",
  shortTitle: "S&D Profile [TFO]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => b - a <= EPS;
var le = (a, b) => a - b <= EPS;
var SESSION_TZ = "America/New_York";
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const tf = chartTimeframe(bars, chart);
  const barMs = tf === "" ? void 0 : timeframe.in_seconds(tf) * 1e3;
  const msOf = (t) => t < 1e12 ? t * 1e3 : t;
  const inSession = (t, session) => pineTime.inSession(msOf(t), session, SESSION_TZ, barMs);
  resetDrawings({ box: 500, label: 500 });
  let sessions = 0;
  let lastSndPre = 0;
  let lastSndDay = 0;
  let totalSndWrn = 0;
  let totalSndDay = 0;
  const nykzBox = varDrawing();
  const lokzBox = varDrawing();
  const askzBox = varDrawing();
  let lastNewNy = NaN;
  let lastNyHigh = NaN;
  let lastNyLow = NaN;
  let lastNyClose = NaN;
  let lastNewLo = NaN;
  let lastLoHigh = NaN;
  let lastLoLow = NaN;
  let lastNewAs = NaN;
  let lastAsHigh = NaN;
  let lastAsLow = NaN;
  const nyRange = [];
  const manualStdev = () => {
    const size = nyRange.length;
    const mean = size > 0 ? nyRange.reduce((a, b) => a + b, 0) / size : NaN;
    let accum = 0;
    for (const r of nyRange)
      accum += Math.pow(r - mean, 2);
    return Math.sqrt(accum / size);
  };
  const runSession = (inside, wasInside, holder, name, css, i) => {
    if (!inside)
      return false;
    const b = bars[i];
    if (!wasInside) {
      holder.value = box.new(
        i,
        b.high,
        i,
        b.low,
        css,
        void 0,
        void 0,
        void 0,
        void 0,
        css,
        name,
        void 0,
        css
      );
      return true;
    }
    const bx = holder.value;
    let top = box.get_top(bx);
    let bot = box.get_bottom(bx);
    if (gt(b.high, top))
      top = b.high;
    if (lt(b.low, bot))
      bot = b.low;
    box.set_rightbottom(bx, i, bot);
    box.set_top(bx, top);
    return false;
  };
  let prevNy = false;
  let prevLo = false;
  let prevAs = false;
  let prevNyBox;
  let prevLoBox;
  let prevAsBox;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const t = bars[i].time;
    const nykz = inSession(t, cfg.ny_am);
    const lokz = inSession(t, cfg.lo_am);
    const askz = inSession(t, cfg.as_am);
    if (runSession(nykz, prevNy, nykzBox, "New York", cfg.nykz_color, i))
      sessions += 1;
    runSession(lokz, prevLo, lokzBox, "London", cfg.ldkz_color, i);
    runSession(askz, prevAs, askzBox, "Asia", cfg.askz_color, i);
    const close1 = i >= 1 ? bars[i - 1].close : NaN;
    if (!nykz && prevNy) {
      lastNyHigh = prevNyBox ? box.get_top(prevNyBox) : NaN;
      lastNyLow = prevNyBox ? box.get_bottom(prevNyBox) : NaN;
      lastNyClose = close1;
      lastNewNy = i;
      nyRange.push(lastNyHigh - lastNyLow);
    }
    if (!lokz && prevLo) {
      lastLoHigh = prevLoBox ? box.get_top(prevLoBox) : NaN;
      lastLoLow = prevLoBox ? box.get_bottom(prevLoBox) : NaN;
      lastNewLo = i;
    }
    if (!askz && prevAs) {
      lastAsHigh = prevAsBox ? box.get_top(prevAsBox) : NaN;
      lastAsLow = prevAsBox ? box.get_bottom(prevAsBox) : NaN;
      lastNewAs = i;
    }
    let sndDayWrn = false;
    if (lastNewLo > lastNewAs && gt(lastLoHigh, lastAsHigh) && lt(lastLoLow, lastAsLow) && lastSndPre < lastNewLo) {
      sndDayWrn = true;
      lastSndPre = i;
      totalSndWrn += 1;
    }
    let sndDayValid = false;
    if (lastNewNy > lastNewLo && lastSndPre > lastNewAs && lastSndDay < lastNewNy) {
      const outsideDay = cfg.crt_outside_day ? ge(lastNyHigh, lastLoHigh) && le(lastNyLow, lastLoLow) : false;
      const insideDay = cfg.crt_inside_day ? lt(lastNyHigh, lastLoHigh) && gt(lastNyLow, lastLoLow) : false;
      const closeInsideLo = cfg.crt_close_in_lo ? lt(lastNyClose, lastLoHigh) && gt(lastNyClose, lastLoLow) : false;
      const stdev = cfg.crt_sd_limit ? le(lastNyHigh - lastNyLow, manualStdev() * cfg.sd_limit) : false;
      if (outsideDay || insideDay || closeInsideLo || stdev) {
        sndDayValid = true;
        lastSndDay = i;
        totalSndDay += 1;
      }
    }
    if (cfg.show_snd_pre && sndDayWrn) {
      label.new(i, lastLoHigh, "Potential S&D Day", "bar_index", "price", cfg.snd_pre_color, void 0, cfg.wrn_text);
    }
    if (cfg.show_snd_day && sndDayValid) {
      label.new(i, lastNyHigh, "Valid S&D Day", "bar_index", "price", cfg.snd_day_color, void 0, cfg.wrn_text);
    }
    prevNy = nykz;
    prevLo = lokz;
    prevAs = askz;
    prevNyBox = nykzBox.value;
    prevLoBox = lokzBox.value;
    prevAsBox = askzBox.value;
  }
  if (n > 0) {
    const position = cfg.table_position.toLowerCase().replace(" ", "_");
    const stats = table.new(
      position,
      10,
      10,
      cfg.table_bg,
      cfg.table_frame,
      cfg.table_frame_width,
      cfg.table_border,
      cfg.table_border_width
    );
    const size = cfg.table_size.toLowerCase();
    const cell = (column, row, text, textColor, bg) => table.cell(stats, column, row, text, void 0, void 0, textColor, void 0, void 0, size, bg);
    if (cfg.show_stat_table) {
      cell(0, 1, "Seek & Destroy Profile", cfg.table_text);
      cell(0, 2, "Total Sessions", cfg.table_text);
      cell(1, 2, String(sessions), cfg.table_text);
      cell(0, 3, "Warnings Given", cfg.table_text);
      cell(1, 3, String(totalSndWrn), cfg.table_text);
      cell(0, 4, "Warning Success", cfg.table_text);
      cell(1, 4, String(totalSndDay), cfg.table_text);
      cell(0, 5, "Warning Success Rate", cfg.table_text);
      const rate = Math.round(totalSndDay / totalSndWrn * 100);
      cell(1, 5, (Number.isFinite(rate) ? String(rate) : "NaN") + "%", cfg.table_text);
    }
    if (cfg.show_wrn_table && lastSndPre > lastNewNy) {
      cell(0, 1, cfg.wrn_msg, cfg.wrn_text, cfg.wrn_bg);
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars)
  };
}
var IctSeekDestroyProfile = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  IctSeekDestroyProfile,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
