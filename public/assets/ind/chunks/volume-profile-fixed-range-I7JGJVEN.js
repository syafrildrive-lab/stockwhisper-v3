import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/volume-profile-fixed-range.ts
import { array, compare, math, str, nz } from "oakscriptjs";
var defaultInputs = {
  bbars: 150,
  cnum: 24,
  percent: 70,
  pocColor: "#ff0000",
  pocWidth: 2,
  vupColor: "rgba(41,98,255,0.7)",
  vdownColor: "rgba(255,152,0,0.7)",
  upColor: "rgba(41,98,255,0.25)",
  downColor: "rgba(255,152,0,0.25)",
  showPoc: true
};
var inputConfig = [
  { id: "bbars", type: "int", title: "Number of Bars", defval: 150, min: 1, max: 500 },
  { id: "cnum", type: "int", title: "Row Size", defval: 24, min: 5, max: 100 },
  { id: "percent", type: "float", title: "Value Area Volume %", defval: 70, min: 0, max: 100 },
  { id: "pocColor", type: "color", title: "POC Color", defval: "#ff0000", inline: "poc" },
  { id: "pocWidth", type: "int", title: "Width", defval: 2, min: 1, max: 5, inline: "poc" },
  { id: "vupColor", type: "color", title: "Value Area Up", defval: "rgba(41,98,255,0.7)" },
  { id: "vdownColor", type: "color", title: "Value Area Down", defval: "rgba(255,152,0,0.7)" },
  { id: "upColor", type: "color", title: "UP Volume", defval: "rgba(41,98,255,0.25)" },
  { id: "downColor", type: "color", title: "Down Volume", defval: "rgba(255,152,0,0.25)" },
  { id: "showPoc", type: "bool", title: "Show POC Label", defval: true }
];
var plotConfig = [];
var metadata = {
  title: "Volume Profile / Fixed Range",
  shortTitle: "Volume Profile / Fixed Range",
  overlay: true
};
var LABEL_TEXT = "#363A45";
function pineRange(a, b) {
  const out = [];
  if (a <= b)
    for (let i = a; i <= b; i++)
      out.push(i);
  else
    for (let i = a; i >= b; i--)
      out.push(i);
  return out;
}
function check(arr, i) {
  if (!(i >= 0 && i < arr.length))
    throw new Error(`Index ${i} is out of bounds, array size is ${arr.length}`);
  return i;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { bbars, cnum, percent } = cfg;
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
  const bar = (k) => last - k >= 0 ? bars[last - k] : void 0;
  let top = NaN;
  let bot = NaN;
  if (n >= bbars) {
    top = -Infinity;
    bot = Infinity;
    for (let k = 0; k < bbars; k++) {
      top = Math.max(top, bars[last - k].high);
      bot = Math.min(bot, bars[last - k].low);
    }
  }
  const dist = (top - bot) / 500;
  const step = (top - bot) / cnum;
  const levels = new Array(cnum + 1).fill(NaN);
  for (const x of pineRange(0, cnum))
    levels[check(levels, x)] = bot + step * x;
  const level = (x) => levels[check(levels, x)];
  const getVol = (y11, y12, y21, y22, height, vol) => nz(Math.max(Math.min(Math.max(y11, y12), Math.max(y21, y22)) - Math.max(Math.min(y11, y12), Math.min(y21, y22)), 0) * vol / height);
  const volumes = new Array(cnum * 2).fill(0);
  for (const k of pineRange(0, bbars - 1)) {
    const b = bar(k);
    const open = b ? b.open : NaN;
    const high = b ? b.high : NaN;
    const low = b ? b.low : NaN;
    const close = b ? b.close : NaN;
    const volume = b ? b.volume ?? NaN : NaN;
    const bodyTop = Math.max(close, open);
    const bodyBot = Math.min(close, open);
    const itsgreen = compare.ge(close, open);
    const topwick = high - bodyTop;
    const bottomwick = bodyBot - low;
    const body = bodyTop - bodyBot;
    const bodyvol = body * volume / (2 * topwick + 2 * bottomwick + body);
    const topwickvol = 2 * topwick * volume / (2 * topwick + 2 * bottomwick + body);
    const bottomwickvol = 2 * bottomwick * volume / (2 * topwick + 2 * bottomwick + body);
    for (const x of pineRange(0, cnum - 1)) {
      const l0 = level(x);
      const l1 = level(x + 1);
      volumes[check(volumes, x)] = volumes[x] + (itsgreen ? getVol(l0, l1, bodyBot, bodyTop, body, bodyvol) : 0) + getVol(l0, l1, bodyTop, high, topwick, topwickvol) / 2 + getVol(l0, l1, bodyBot, low, bottomwick, bottomwickvol) / 2;
      volumes[check(volumes, x + cnum)] = volumes[x + cnum] + (itsgreen ? 0 : getVol(l0, l1, bodyBot, bodyTop, body, bodyvol)) + getVol(l0, l1, bodyTop, high, topwick, topwickvol) / 2 + getVol(l0, l1, bodyBot, low, bottomwick, bottomwickvol) / 2;
    }
  }
  const totalvols = new Array(cnum).fill(0);
  for (const x of pineRange(0, cnum - 1))
    totalvols[check(totalvols, x)] = volumes[check(volumes, x)] + volumes[check(volumes, x + cnum)];
  const poc = array.indexof(totalvols, array.max(totalvols));
  const totalmax = array.sum(totalvols) * percent / 100;
  let vaTotal = totalvols[check(totalvols, poc)];
  let up = poc;
  let down = poc;
  for (let x = 0; x <= cnum - 1; x++) {
    if (compare.ge(vaTotal, totalmax))
      break;
    const uppervol = up < cnum - 1 ? totalvols[check(totalvols, up + 1)] : 0;
    const lowervol = down > 0 ? totalvols[check(totalvols, down - 1)] : 0;
    if (compare.eq(uppervol, 0) && compare.eq(lowervol, 0))
      break;
    if (compare.ge(uppervol, lowervol)) {
      vaTotal += uppervol;
      up += 1;
    } else {
      vaTotal += lowervol;
      down -= 1;
    }
  }
  const maxvol = array.max(totalvols);
  for (const x of pineRange(0, cnum * 2 - 1))
    volumes[check(volumes, x)] = volumes[x] * bbars / (3 * maxvol);
  const left = last - bbars + 1;
  const addBox = (x1, topPrice, x2, bottomPrice, bgColor) => {
    if (![x1, topPrice, x2, bottomPrice].every(Number.isFinite) || x1 < 0 || x2 < 0)
      return;
    boxes.push({ time1: barTime(bars, x1), price1: topPrice, time2: barTime(bars, x2), price2: bottomPrice, borderWidth: 0, bgColor });
  };
  for (const x of pineRange(0, cnum - 1)) {
    const inArea = x >= down && x <= up;
    const upLen = math.round(volumes[check(volumes, x)]);
    const downLen = math.round(volumes[check(volumes, x + cnum)]);
    addBox(left, level(x + 1) - dist, left + upLen, level(x) + dist, inArea ? cfg.vupColor : cfg.upColor);
    addBox(left + upLen, level(x + 1) - dist, left + upLen + downLen, level(x) + dist, inArea ? cfg.vdownColor : cfg.downColor);
  }
  const pocLevel = (level(poc) + level(poc + 1)) / 2;
  if (Number.isFinite(pocLevel) && left >= 0) {
    lines.push({
      time1: barTime(bars, left),
      price1: pocLevel,
      time2: barTime(bars, left + 1),
      price2: pocLevel,
      color: cfg.pocColor,
      width: cfg.pocWidth,
      extend: "right"
    });
  }
  if (cfg.showPoc && Number.isFinite(pocLevel)) {
    labels.push({
      time: barTime(bars, last + 15),
      price: pocLevel,
      text: "POC: " + str.tostring(math.round_to_mintick(pocLevel, mintickOf(chart))),
      style: compare.ge(bars[last].close, pocLevel) ? "label_up" : "label_down",
      textColor: LABEL_TEXT
    });
  }
  return result();
}
var VolumeProfileFixedRange = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VolumeProfileFixedRange,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
