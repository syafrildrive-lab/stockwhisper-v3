import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars,
  periodChanges
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/fibo-levels-with-volume-profile-and-targets.ts
import { ta, str, color, array, timeframe } from "oakscriptjs";
var defaultInputs = {
  time: "D",
  voldata: "All",
  levs: 12,
  showVolume: true,
  bull: "#42F07FA6",
  bear: "#F374514D",
  showlevels: true,
  bull1: "#49F1F126",
  bear1: "#FF525226",
  showTarget: true,
  bull2: "#00E676",
  bear2: "#E60000",
  showPoc: true
};
var CORE = "\u279E Main Core Settings \u{1F538}";
var VISUAL = "\u279E Visuals Settings\u{1F538}";
var inputConfig = [
  { id: "time", type: "timeframe", title: "Fibo Timeframe", defval: "D", options: ["120", "240", "480", "720", "D", "W", "M"], group: CORE, tooltip: "Choose a Higher Timeframe than Chart Timeframe" },
  { id: "voldata", type: "string", title: "Volume Type", defval: "All", options: ["Bear", "Bull", "All"], group: CORE, tooltip: "Choose Volume Type to Show in Boxes" },
  { id: "levs", type: "int", title: "Volume Levels", defval: 12, group: CORE, tooltip: "Number of the Volume levels to check" },
  { id: "showVolume", type: "bool", title: "Show Volume \u2753\u2005\u2004", defval: true, inline: "01", group: VISUAL },
  { id: "bull", type: "color", title: "", defval: "#42F07FA6", inline: "01", group: VISUAL },
  { id: "bear", type: "color", title: "", defval: "#F374514D", inline: "01", group: VISUAL },
  { id: "showlevels", type: "bool", title: "Show Levels \u2753\u2005\u2004\u2004\u2005", defval: true, inline: "02", group: VISUAL },
  { id: "bull1", type: "color", title: "", defval: "#49F1F126", inline: "02", group: VISUAL },
  { id: "bear1", type: "color", title: "", defval: "#FF525226", inline: "02", group: VISUAL },
  { id: "showTarget", type: "bool", title: "Show Target \u2753\u2005\u2004\u2004\u2005", defval: true, inline: "03", group: VISUAL },
  { id: "bull2", type: "color", title: "", defval: "#00E676", inline: "03", group: VISUAL },
  { id: "bear2", type: "color", title: "", defval: "#E60000", inline: "03", group: VISUAL },
  { id: "showPoc", type: "bool", title: "Show POC \u2753\u2005\u2004\u2004\u2005", defval: true, inline: "04", group: VISUAL }
];
var plotConfig = [];
var metadata = {
  title: "Fibo Levels with Volume Profile [ChartPrime]",
  shortTitle: "FIVP [ChartPrime]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, latest: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`Fibo Levels with Volume Profile: the timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  const { htf, latest } = higherTimeframeBars(bars, tf, context);
  return { htf, latest };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const boxes = [];
  const lines = [];
  const labels = [];
  const result = () => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes,
    lines,
    labels
  });
  if (n === 0)
    return result();
  const last = n - 1;
  const levs = cfg.levs;
  const ms = bars[0].time >= 1e12;
  const interval = barInterval(bars);
  const tf = chartTimeframe(bars, chart);
  const tfInfo = timeframe.info(tf);
  const atr = ta.atr(bars, 30).toArray();
  const band = last >= 20 ? Math.min((atr[last - 20] ?? NaN) * 0.3, bars[last - 20].close * (0.3 / 100)) / 2 : NaN;
  const { htf, latest } = timeframeBars(bars, cfg.time, chart);
  const k = latest[last] - 1;
  const FH = (k >= 0 ? htf[k].high : NaN) + band;
  const FL = (k >= 0 ? htf[k].low : NaN) - band;
  const FC = (k >= 0 ? htf[k].close : NaN) + band;
  const changes = periodChanges(bars, tfInfo.isdwm ? "M" : "W", chart);
  let newWeekBarIndex = NaN;
  for (let i = last; i >= 1; i--) {
    if (changes[i]) {
      newWeekBarIndex = i;
      break;
    }
  }
  const extSeconds = timeframe.in_seconds(tfInfo.multiplier < 60 ? "1D" : "3D");
  const EXTIME = ms ? extSeconds * 1e3 : extSeconds;
  const anchorTime = bars[last].time + EXTIME;
  const anchorBarsBack = last + extSeconds / timeframe.in_seconds(tf);
  let BAR1 = Math.floor(last - newWeekBarIndex);
  if (BAR1 > 5e3)
    BAR1 = 3500;
  const PP = (FH + FL + FC) / 3;
  const Fibo = [
    PP + 0.382 * (FH - FL),
    PP - 0.382 * (FH - FL),
    PP + 0.618 * (FH - FL),
    PP - 0.618 * (FH - FL),
    PP + (FH - FL),
    PP - (FH - FL)
  ];
  const FT = Fibo[4];
  const FB = Fibo[5];
  const step = (FT - FB) / levs;
  const VPlevels = [];
  for (let i = 0; i <= levs; i++)
    VPlevels.push(FB + step * i);
  const Points = new Array(levs).fill(0);
  const Volumes = new Array(levs).fill(0);
  const BUllV = new Array(levs).fill(0);
  const BEARV = new Array(levs).fill(0);
  const TotalVolume = [];
  const Greenvolume = [];
  const redvolume = [];
  const volumeBack = (back) => last - back >= 0 ? bars[last - back].volume ?? NaN : NaN;
  if (isNaN(BAR1))
    throw new Error("Fibo Levels with Volume Profile: the bars have no start of a week (month on daily and higher charts)");
  const SCR = [];
  for (let i = 0; i <= BAR1; i++)
    SCR.push(bars[last - i].close);
  const xTime = (index) => index <= last ? bars[Math.max(index, 0)].time : barTime(bars, index, interval);
  if (cfg.showlevels && !isNaN(newWeekBarIndex)) {
    for (let i = 0; i < Fibo.length; i++) {
      const upper = i === 0 || i === 2 || i === 4;
      const css = upper ? cfg.bear1 : cfg.bull1;
      const y1 = Fibo[i] + band / 2;
      const y2 = Fibo[i] - band / 2;
      if (isNaN(y1) || isNaN(y2))
        continue;
      boxes.push({
        time1: bars[newWeekBarIndex].time,
        price1: y1,
        time2: anchorTime,
        price2: y2,
        bgColor: css,
        borderColor: String(color.new(css, 60)),
        borderWidth: 1
      });
    }
  }
  for (let i = 0; i < SCR.length; i++) {
    const open = bars[last - i].open;
    for (let x = 0; x <= VPlevels.length - 2; x++) {
      if (gt(SCR[i], VPlevels[x]) && lt(SCR[i], VPlevels[x + 1])) {
        Points[x] += 1;
        Volumes[x] += volumeBack(x);
        if (gt(SCR[i], open))
          BUllV[x] += volumeBack(x);
        if (lt(SCR[i], open))
          BEARV[x] += volumeBack(x);
        break;
      }
    }
    if (gt(SCR[i], open))
      Greenvolume.push(volumeBack(i));
    if (lt(SCR[i], open))
      redvolume.push(volumeBack(i));
    TotalVolume.push(volumeBack(i));
  }
  const total = array.sum(TotalVolume);
  const GR = array.sum(Greenvolume) / total;
  const RR = array.sum(redvolume) / total;
  if (cfg.showVolume) {
    const maxPoints = array.max(Points);
    for (let i = 0; i < Points.length; i++) {
      const shown = cfg.voldata === "All" ? Volumes[i] : cfg.voldata === "Bear" ? BEARV[i] : BUllV[i];
      const css = String(color.from_gradient(Points[i], 0, maxPoints, cfg.bear, cfg.bull));
      const y1 = VPlevels[i + 1] + band / 2;
      const y2 = VPlevels[i] + band / 2;
      if (isNaN(y1) || isNaN(y2))
        continue;
      boxes.push({
        time1: xTime(Math.trunc(anchorBarsBack - Points[i])),
        price1: y1,
        time2: xTime(Math.trunc(anchorBarsBack)),
        price2: y2,
        borderColor: css,
        bgColor: css,
        text: str.tostring(shown, "volume"),
        textColor: "#FFFFFF"
      });
    }
  }
  if (cfg.showPoc && !isNaN(newWeekBarIndex)) {
    const MaxVID = array.indexof(Volumes, array.max(Volumes));
    if (MaxVID < 0)
      throw new Error(`Index ${MaxVID} is out of bounds, array size is ${VPlevels.length}`);
    const y1 = VPlevels[MaxVID] + band / 2;
    const y2 = VPlevels[MaxVID + 1] + band / 2;
    if (!isNaN(y1) && !isNaN(y2)) {
      boxes.push({
        time1: bars[newWeekBarIndex].time,
        price1: y1,
        time2: anchorTime,
        price2: y2,
        borderColor: "#E0F2E93A",
        borderStyle: "solid",
        bgColor: String(color.new("#586161", 75)),
        text: "POC",
        textColor: foregroundColorOf(chart),
        textHAlign: "center",
        textVAlign: "center"
      });
    }
  }
  const scr = bars[last].close;
  const MID = (FB + FT) / 2;
  if (lt(scr, FT) && gt(scr, FB) && cfg.showTarget) {
    const up = gt(GR, RR);
    const css = up ? cfg.bull2 : cfg.bear2;
    const target = gt(scr, MID) ? Fibo[up ? 2 : 1] : lt(scr, MID) ? Fibo[up ? 0 : 3] : NaN;
    const hl2Prev = last >= 1 ? (bars[last - 1].high + bars[last - 1].low) / 2 : NaN;
    if (!isNaN(target)) {
      if (!isNaN(hl2Prev)) {
        lines.push({
          time1: xTime(last + 3),
          price1: hl2Prev,
          time2: xTime(last + 10),
          price2: target,
          color: css,
          style: "arrow_right",
          width: 1
        });
      }
      labels.push({
        time: xTime(last + 10),
        price: target,
        text: "Possible Target ",
        style: "label_lower_left",
        color: String(color.new(css, 70)),
        textColor: "#FFFFFF",
        size: "small"
      });
    }
  }
  return result();
}
var FiboLevelsWithVolumeProfileAndTargets = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  FiboLevelsWithVolumeProfileAndTargets,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
