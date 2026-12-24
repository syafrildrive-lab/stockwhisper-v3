import {
  otherSymbolChart,
  securityLowerTf
} from "./chunk-CQA4RIRQ.js";
import {
  backgroundColorOf,
  foregroundColorOf,
  mintickOf,
  symbolBarsOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodStarts
} from "./chunk-CWB3MYXU.js";

// src/community/footprint-iq-pro.ts
import {
  ta,
  array,
  str,
  color,
  line,
  label,
  linefill,
  box,
  timeframe,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  gran: "1-Minute",
  atrMode: true,
  ticks: 0,
  useCVD: false,
  cvdRes: "1D",
  showDeltaP: true,
  showTotalVolume: true,
  showBuyVol: true,
  showSellVol: true,
  useSymbols: true,
  vaCumu: 70,
  highestBuying: 0,
  highestSelling: 0,
  belowAbove: true,
  imbalanceP: 70,
  stacked: 3,
  upCol: "rgb(128, 116, 255)",
  dnCol: "rgb(255, 116, 116)",
  showPOC: true,
  pocCol: "rgb(255, 243, 116)",
  showadvancedMode: false,
  rows: 20,
  upColAdv2: "#96d3c8",
  upColAdv: "#00ffff",
  dnColAdv2: "#d39696",
  dnColAdv: "#8f1b1b",
  advCol: "#FFFFFF"
};
var CVD = "CVD";
var DB = "Delta Boxes";
var DL = "Delta Lines";
var IMB = "Imbalances";
var COL = "Colors";
var FM = "Focus Mode";
var inputConfig = [
  { id: "gran", type: "string", title: "Granularity", defval: "1-Minute", options: ["1-Minute", "1-Second", "1-Tick"] },
  { id: "atrMode", type: "bool", title: "Use ATR Levels (Not Recommended)", defval: true },
  { id: "ticks", type: "float", title: "Tick Level Distance (0 = Auto)", defval: 0, active: { not: "atrMode" } },
  { id: "useCVD", type: "bool", title: "Use CVD Levels", defval: false, group: CVD },
  { id: "cvdRes", type: "timeframe", title: "CVD Reset TF", defval: "1D", group: CVD },
  { id: "showDeltaP", type: "bool", title: "Show Delta Percentage", defval: true, group: DB },
  { id: "showTotalVolume", type: "bool", title: "Show Total Volume Per Level", defval: true, group: DB },
  { id: "showBuyVol", type: "bool", title: "Show Buy Volume Per Level", defval: true, group: DB },
  { id: "showSellVol", type: "bool", title: "Show Sell Volume Per Level", defval: true, group: DB },
  { id: "useSymbols", type: "bool", title: "Footprint IQ Delta Symbols", defval: true, group: DB },
  { id: "vaCumu", type: "float", title: "Value Area %", defval: 70, min: 0, max: 100 },
  { id: "highestBuying", type: "int", title: "Highest +Delta Levels To Show", defval: 0, min: 0, group: DL },
  { id: "highestSelling", type: "int", title: "Highest -Delta To Show", defval: 0, min: 0, group: DL },
  { id: "belowAbove", type: "bool", title: "Show +Delta Levels Below Price And -Delta Levels Above Price", defval: true, group: DL },
  { id: "imbalanceP", type: "float", title: "Imbalance Percentage", defval: 70, min: 0, max: 100, group: IMB },
  { id: "stacked", type: "int", title: "Stacked Imbalance Count", defval: 3, min: 2, group: IMB },
  { id: "upCol", type: "color", title: "+ Color", defval: "rgb(128, 116, 255)", group: COL },
  { id: "dnCol", type: "color", title: "+ Color", defval: "rgb(255, 116, 116)", group: COL },
  { id: "showPOC", type: "bool", title: "", defval: true, inline: "POC", group: COL },
  { id: "pocCol", type: "color", title: "POC Color", defval: "rgb(255, 243, 116)", inline: "POC", group: COL },
  { id: "showadvancedMode", type: "bool", title: "Show Focus Mode", defval: false, group: FM },
  { id: "rows", type: "int", title: "Rows", defval: 20, min: 5, max: 150, group: FM },
  { id: "upColAdv2", type: "color", title: "Up Color", defval: "#96d3c8", inline: "ADV UP", group: FM },
  { id: "upColAdv", type: "color", title: "", defval: "#00ffff", inline: "ADV UP", group: FM },
  { id: "dnColAdv2", type: "color", title: "Down Color", defval: "#d39696", inline: "ADV DN", group: FM },
  { id: "dnColAdv", type: "color", title: "", defval: "#8f1b1b", inline: "ADV DN", group: FM },
  { id: "advCol", type: "color", title: "Text Color", defval: "#FFFFFF", group: FM }
];
var plotConfig = [];
var drawingKinds = ["box", "label", "line", "linefill", "table"];
var hasAlertFunction = true;
var metadata = {
  title: "Footprint IQ Pro [TradingIQ]",
  shortTitle: "Footprint IQ Pro [TradingIQ]",
  overlay: true
};
var CLEAR = "#00000000";
var WHITE = "#FFFFFF";
var YELLOW = "rgb(255, 243, 116)";
var WARNING = "You're on the 1-minute chart and Granularity is also set to 1-minute.\nSet Granularity to 1-second or 1-tick for Footprint IQ Pro to work properly.\nIf you receive an error, a Premium plan or higher is required for this feature.\n\nThe Granularity setting is the first setting in the indicator options!";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var nz = (v) => Number.isFinite(v) ? v : 0;
var sign = (v) => isNaN(v) ? NaN : v > 0 ? 1 : v < 0 ? -1 : 0;
var vol = (v) => str.tostring(v, "volume");
var pct = (v) => str.tostring(v, "percent");
function granularityTimeframe(gran) {
  return gran === "1-Second" ? "1S" : gran === "1-Tick" ? "1T" : "1";
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const tf = granularityTimeframe(cfg.gran);
  const chartTf = chart?.timeframe ?? "";
  if (tf === "1T" || chartTf === "" || timeframe.in_seconds(tf) >= timeframe.in_seconds(chartTf))
    return [];
  return [{ symbol: tickeridOf(chart), timeframe: tf }];
}
function changeSite(starts) {
  let prev;
  return (i) => {
    const cur = starts[i];
    const changed = prev !== void 0 && cur !== prev;
    prev = cur;
    return changed;
  };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  if (cfg.gran === "1-Tick") {
    throw new Error('The "1-Tick" granularity needs tick data with bid / ask prices, which the bars do not carry.');
  }
  const vaCumu = cfg.vaCumu / 100;
  const bg = backgroundColorOf(chart);
  const fg = foregroundColorOf(chart);
  const mintick = mintickOf(chart);
  const chartTf = chartTimeframe(bars, chart);
  const tf = granularityTimeframe(cfg.gran);
  const alertCalls = [];
  const tables = [];
  let ltfBars = bars;
  let ranges = bars.map((_b, i) => [i, i + 1]);
  if (n > 0 && chartTf !== "" && timeframe.in_seconds(tf) > timeframe.in_seconds(chartTf)) {
    throw new Error(`The granularity timeframe "${tf}" is above the chart timeframe "${chartTf}"`);
  }
  if (n > 0 && chartTf !== "" && timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
    const req = { symbol: tickeridOf(chart), timeframe: tf };
    [ltfBars] = symbolBarsOf([req], chart);
    ranges = securityLowerTf(bars, ltfBars, tf, otherSymbolChart(bars, chart), { other: { timezone: chart?.timezone, session: chart?.session } });
  }
  const atr = ta.atr(bars, 14).toArray().map((v) => v ?? NaN);
  resetDrawings({ box: 500, line: 500, label: 500, polyline: 100 });
  if (!cfg.showadvancedMode) {
    const changeChart = changeSite(bars.map((b) => b.time));
    const changeDay = changeSite(periodStarts(bars, "1D", chart));
    const cvdStarts = cfg.useCVD ? periodStarts(bars, cfg.cvdRes, chart) : [];
    const changeCvd = changeSite(cvdStarts);
    const FD = { tickLevels: [], deltaArr: [], upVol: [], dnVol: [], totalVol: null };
    const HD = { price: [], delta: [] };
    let tickAmount = 0;
    let freezeATR = 0;
    let finalLevel = NaN;
    const textArr = cfg.useSymbols ? ["\u03B4: ", "\n\u03B4%: ", "\n\u29CE: ", "\n\u25ED: ", "\n\u29E9: "] : ["Delta: ", "\nDelta Percentage: ", "\nTotal Vol.: ", "\nBuy Vol.: ", "\nSell Vol.: "];
    const addArr = [true, cfg.showDeltaP, cfg.showTotalVolume, cfg.showBuyVol, cfg.showSellVol];
    const textOf = (values, formats2) => values.map((v, x) => addArr[x] ? textArr[x] + formats2[x](v) : "").join("");
    const formats = [vol, pct, vol, vol, vol];
    const tooLong = () => new Error("Loop takes too long to execute (the tick amount is not positive)");
    let deltaPlus = null;
    let deltaNeg = null;
    for (let i = 0; i < n; i++) {
      const [from, to] = ranges[i];
      if (to - from <= 0)
        continue;
      setDrawingBar(i, i === n - 1);
      const b = bars[i];
      const high = b.high;
      const low = b.low;
      const open = b.open;
      if (changeChart(i) && !cfg.useCVD && FD.deltaArr.length > 0) {
        FD.deltaArr.fill(0);
        FD.upVol.fill(0);
        FD.dnVol.fill(0);
        FD.totalVol.fill(0);
      }
      const cond = changeDay(i) && !cfg.useCVD || cfg.useCVD && changeCvd(i);
      if (cond) {
        freezeATR = atr[i] / 4;
        tickAmount = eq(cfg.ticks, 0) === cfg.atrMode ? freezeATR : atr[i] * mintick;
        FD.tickLevels = [open - tickAmount, open, open + tickAmount];
        FD.deltaArr = [0, 0, 0];
        FD.upVol = [0, 0, 0];
        FD.dnVol = [0, 0, 0];
        FD.totalVol = [0, 0, 0];
      }
      if (FD.tickLevels.length === 0)
        continue;
      const totalVol = FD.totalVol;
      if (HD.delta.length === 0) {
        HD.price = [open - tickAmount, open, open + tickAmount];
        HD.delta = [0, 0, 0];
      }
      let last = FD.tickLevels[FD.tickLevels.length - 1];
      let first = FD.tickLevels[0];
      while (ge(high, last)) {
        if (!(tickAmount > 0))
          throw tooLong();
        last += tickAmount;
        FD.tickLevels.push(last);
        FD.deltaArr.push(0);
        FD.upVol.push(0);
        FD.dnVol.push(0);
        totalVol.push(0);
        if (FD.tickLevels.length > 9e4) {
          FD.tickLevels.shift();
          FD.deltaArr.shift();
          FD.upVol.shift();
          FD.dnVol.shift();
          totalVol.shift();
        }
      }
      while (le(low, first)) {
        if (!(tickAmount > 0))
          throw tooLong();
        first -= tickAmount;
        FD.tickLevels.unshift(first);
        FD.deltaArr.unshift(0);
        FD.upVol.unshift(0);
        FD.dnVol.unshift(0);
        totalVol.unshift(0);
        if (FD.tickLevels.length > 9e4) {
          FD.tickLevels.pop();
          FD.deltaArr.pop();
          FD.upVol.pop();
          FD.dnVol.pop();
          totalVol.pop();
        }
      }
      last = HD.price[HD.price.length - 1];
      first = HD.price[0];
      while (ge(high, last)) {
        last += tickAmount;
        HD.price.push(last);
        HD.delta.push(0);
        if (HD.price.length > 9e4) {
          HD.price.shift();
          HD.delta.shift();
        }
      }
      while (le(low, first)) {
        first -= tickAmount;
        HD.price.unshift(first);
        HD.delta.unshift(0);
        if (HD.price.length > 9e4) {
          HD.price.pop();
          HD.delta.pop();
        }
      }
      for (let k = from; k < to; k++) {
        const lb = ltfBars[k];
        let getVol = lb.volume ?? NaN;
        let getTop = array.binary_search_leftmost(FD.tickLevels, lb.high);
        let getBot = array.binary_search_leftmost(FD.tickLevels, lb.low);
        if (sign(lb.close - lb.open) === -1)
          getVol *= -1;
        const div = getVol / (getTop - getBot + 1);
        const s = sign(getVol);
        for (let x = getBot; getBot <= getTop ? x <= getTop : x >= getTop; x += getBot <= getTop ? 1 : -1) {
          FD.deltaArr[x] += div;
          if (s === 1)
            FD.upVol[x] += div;
          else if (s === -1)
            FD.dnVol[x] += div;
          totalVol[x] += Math.abs(div);
        }
        getTop = array.binary_search_leftmost(HD.price, lb.high);
        getBot = array.binary_search_leftmost(HD.price, lb.low);
        for (let x = getBot; getBot <= getTop ? x <= getTop : x >= getTop; x += getBot <= getTop ? 1 : -1) {
          HD.delta[x] += div;
        }
      }
      const getStart = array.binary_search_leftmost(FD.tickLevels, low);
      const getEnd = array.binary_search_leftmost(FD.tickLevels, high);
      const getLevelsSize = FD.tickLevels.length;
      const posVals = FD.deltaArr.filter((d) => gt(d, 0));
      const negVals = FD.deltaArr.filter((d) => lt(d, 0));
      const minGrad = Math.min(nz(array.min(posVals)), nz(Math.abs(array.max(negVals))));
      const maxGrad = Math.max(nz(array.max(posVals)), nz(Math.abs(array.min(negVals))));
      let stackCount = 0;
      let imbalanceLab = [];
      const upFaint = String(color.new(cfg.upCol, 70));
      const upStrong = String(color.new(cfg.upCol, 10));
      const dnStrong = String(color.new(cfg.dnCol, 10));
      const dnFaint = String(color.new(cfg.dnCol, 70));
      const poc = String(color.new(cfg.pocCol, 40));
      const step = getStart <= getEnd ? 1 : -1;
      for (let x = getStart; step > 0 ? x <= getEnd : x >= getEnd; x += step) {
        const getLevel = FD.tickLevels[x];
        const getLevelNext = x + 1 === getLevelsSize ? getLevel + tickAmount : FD.tickLevels[x + 1];
        const getDelta = FD.deltaArr[x];
        finalLevel = getLevelNext;
        let gradient = sign(getDelta) === 1 ? String(color.from_gradient(getDelta, minGrad, maxGrad, upFaint, upStrong)) : String(color.from_gradient(getDelta, -maxGrad, -minGrad, dnStrong, dnFaint));
        const getTotalVol = totalVol[x];
        const getDeltaP = getDelta / getTotalVol * 100;
        if (cfg.showPOC && (eq(getDelta, maxGrad) || eq(getDelta, -maxGrad)))
          gradient = poc;
        const txt = textOf([getDelta, getDeltaP, totalVol[x], FD.upVol[x], FD.dnVol[x]], formats);
        box.new(i, getLevel, i + 1, getLevelNext, bg, 4, void 0, void 0, void 0, gradient, txt, void 0, WHITE);
        if (ge(Math.abs(getDeltaP), cfg.imbalanceP)) {
          stackCount += 1;
          const txtImb = sign(getDeltaP) === 1 ? "\u{1D149}" : "\u{1D14F}";
          imbalanceLab.push(label.new(
            i + 1,
            (getLevel + getLevelNext) / 2,
            txtImb,
            "bar_index",
            "price",
            CLEAR,
            "label_center",
            fg,
            "normal",
            void 0,
            `${pct(getDeltaP)} Imbalance`
          ));
          if (stackCount === cfg.stacked) {
            alertCalls.push({ time: b.time, message: "Stacked Imbalance", freq: "once_per_bar_close" });
            for (const lab of imbalanceLab)
              label.set_textcolor(lab, YELLOW);
          } else if (stackCount > cfg.stacked) {
            label.set_textcolor(imbalanceLab[imbalanceLab.length - 1], YELLOW);
          }
        } else {
          stackCount = 0;
          imbalanceLab = [];
        }
      }
      if (!cfg.useCVD) {
        const sliceVol = array.slice(totalVol, getStart, getEnd + 1);
        const newPoc = array.indexof(sliceVol, array.max(sliceVol));
        const sliceLevels = array.slice(FD.tickLevels, getStart, getEnd + 1);
        const sumVol = array.sum(sliceVol);
        const arrSize = sliceVol.length;
        for (let x = 0; x <= arrSize - 1; x++) {
          const part = array.slice(sliceVol, Math.max(newPoc - x, 0), Math.min(newPoc + x + 1, arrSize));
          if (ge(array.sum(part) / sumVol, vaCumu)) {
            const bottom = Math.max(newPoc - x, 0);
            label.new(i, sliceLevels[bottom], "\u{1F782}", "bar_index", "price", CLEAR, "label_center", WHITE, "small");
            break;
          }
        }
        const getDelta = array.sum(FD.deltaArr);
        const volume = b.volume ?? NaN;
        const getDeltaP = getDelta / volume * 100;
        const txt = textOf([getDelta, getDeltaP, volume, array.sum(FD.upVol), array.sum(FD.dnVol)], formats);
        box.new(
          i,
          finalLevel,
          i + 1,
          finalLevel + tickAmount,
          CLEAR,
          void 0,
          void 0,
          void 0,
          void 0,
          CLEAR,
          txt,
          void 0,
          WHITE
        );
      }
      if (i === n - 1) {
        if (deltaPlus === null)
          deltaPlus = new Array(cfg.highestBuying).fill(null);
        if (deltaNeg === null)
          deltaNeg = new Array(cfg.highestSelling).fill(null);
        const fresh = () => ({ gradientLine: new Array(20).fill(null), gradientLineFill: new Array(20).fill(null), deltaLabel: null });
        if (cfg.highestBuying > 0 && !deltaPlus[0])
          for (let k = 0; k < deltaPlus.length; k++)
            deltaPlus[k] = fresh();
        if (cfg.highestSelling > 0 && !deltaNeg[0])
          for (let k = 0; k < deltaNeg.length; k++)
            deltaNeg[k] = fresh();
        const copyGradient = [...HD.delta];
        array.sort(copyGradient, "asc");
        let upCount = 0;
        let dnCount = 0;
        const highestPlus = /* @__PURE__ */ new Map();
        const highestNeg = /* @__PURE__ */ new Map();
        if (cfg.highestBuying !== 0) {
          for (let k = copyGradient.length - 1; k >= 0; k--) {
            const getDelta = copyGradient[k];
            if (sign(getDelta) !== 1 || upCount >= cfg.highestBuying)
              break;
            const getPrice = HD.price[array.indexof(HD.delta, getDelta)];
            if (!cfg.belowAbove || le(getPrice, open)) {
              highestPlus.set(getPrice, getDelta);
              upCount += 1;
            }
          }
        }
        if (cfg.highestSelling !== 0) {
          for (let k = 0; k <= copyGradient.length - 1; k++) {
            const getDelta = copyGradient[k];
            if (sign(getDelta) !== -1 || dnCount >= cfg.highestSelling)
              break;
            const getPrice = HD.price[array.indexof(HD.delta, getDelta)];
            if (!cfg.belowAbove || ge(getPrice, open)) {
              highestNeg.set(getPrice, getDelta);
              dnCount += 1;
            }
          }
        }
        const gradientLines = (g, top, bot, col, onLine) => {
          const range = (top - bot) / 20;
          for (let x = 0; x <= g.gradientLine.length - 1; x++) {
            const old = g.gradientLine[x];
            if (old)
              line.delete(old);
            g.gradientLine[x] = line.new(i - 1, bot + range * x, i + 1, bot + range * x, "bar_index", "both", CLEAR);
            const getLine = g.gradientLine[x];
            const getLineP = g.gradientLine[Math.max(0, x - 1)];
            onLine?.();
            if (x > 0) {
              const oldFill = g.gradientLineFill[x];
              if (oldFill)
                linefill.delete(oldFill);
              const c = x < 10 ? color.from_gradient(x, 0, 10, bg, col) : color.from_gradient(x, 11, 20, col, bg);
              g.gradientLineFill[x] = linefill.new(getLineP, getLine, String(color.new(c, 80)));
            }
          }
          const getLevelNow = g.gradientLine[Math.floor(g.gradientLine.length / 2)];
          line.set_color(getLevelNow, col);
          line.set_width(getLevelNow, 2);
        };
        [...highestPlus.keys()].forEach((getLevel, k) => {
          const g = deltaPlus[k];
          const top = getLevel * 1.0008;
          const bot = getLevel * 0.9998;
          if (g.deltaLabel)
            label.delete(g.deltaLabel);
          g.deltaLabel = label.new(
            i + 20,
            (top + bot + top) / 3,
            `+${vol(highestPlus.get(getLevel))}`,
            "bar_index",
            "price",
            CLEAR,
            "label_left",
            cfg.upCol,
            "small"
          );
          gradientLines(g, top, bot, cfg.upCol);
        });
        [...highestNeg.keys()].forEach((getLevel, k) => {
          const g = deltaNeg[k];
          const top = getLevel * 1.0008;
          const bot = getLevel * 0.9998;
          gradientLines(g, top, bot, cfg.dnCol, () => {
            if (g.deltaLabel)
              label.delete(g.deltaLabel);
            g.deltaLabel = label.new(
              i + 20,
              (top + bot + bot) / 3,
              vol(highestNeg.get(getLevel)),
              "bar_index",
              "price",
              CLEAR,
              "label_left",
              cfg.dnCol,
              "small"
            );
          });
        });
      }
    }
  } else if (n > 0) {
    const i = n - 1;
    setDrawingBar(i, true);
    const b = bars[i];
    const rows = cfg.rows;
    const range = (b.high - b.low) / rows;
    const levels = new Array(rows).fill(0);
    const delta = new Array(rows).fill(0);
    const buyVol = new Array(rows).fill(0);
    const sellVol = new Array(rows).fill(0);
    const totalVol = new Array(rows).fill(0);
    const [from, to] = ranges[i];
    if (to - from > 0) {
      for (let r = 0; r < rows; r++)
        levels[r] = b.low + range * r;
      for (let k = from; k < to; k++) {
        const lb = ltfBars[k];
        const data = (lb.volume ?? NaN) * sign(lb.close - (k > 0 ? ltfBars[k - 1].close : NaN));
        const top = array.binary_search_leftmost(levels, lb.high);
        const bot = array.binary_search_leftmost(levels, lb.low);
        const div = data / (Math.abs(top - bot) + 1);
        for (let x = bot; bot <= top ? x <= top : x >= top; x += bot <= top ? 1 : -1) {
          const absDiv = Math.abs(div);
          delta[x] += div;
          totalVol[x] += absDiv;
          const s = sign(div);
          if (s === 1)
            buyVol[x] += div;
          else if (s === -1)
            sellVol[x] += absDiv;
        }
      }
      const col = ge(b.close, b.open) ? cfg.upColAdv : cfg.dnColAdv;
      const bodyTop = Math.max(b.open, b.close);
      const bodyBot = Math.min(b.open, b.close);
      box.new(i + 5, bodyTop, i + 15, bodyBot, bg, void 0, void 0, void 0, void 0, col);
      line.new(i + 10, bodyTop, i + 10, b.high, "bar_index", "none", col);
      line.new(i + 10, bodyBot, i + 10, b.low, "bar_index", "none", col);
      const absDelta = delta.map((d) => Math.abs(d));
      const minDelta = array.min(absDelta);
      const maxDelta = array.max(absDelta);
      const maxVol = array.max(totalVol);
      const minVol = array.min(totalVol);
      for (let r = 0; r < rows; r++) {
        const level = levels[r];
        const deltaAdv = delta[r];
        const norm = Math.round(1 + (totalVol[r] - minVol) / (maxVol - minVol) * 15);
        const bgcol = sign(deltaAdv) === 1 ? color.from_gradient(Math.abs(deltaAdv), minDelta, maxDelta, cfg.upColAdv2, cfg.upColAdv) : color.from_gradient(Math.abs(deltaAdv), minDelta, maxDelta, cfg.dnColAdv2, cfg.dnColAdv);
        box.new(i + 15, level + range, i + 15 + norm, level, bg, void 0, void 0, void 0, void 0, String(color.new(bgcol, 0)));
        box.new(
          i + 30,
          level + range,
          i + 35,
          level,
          CLEAR,
          void 0,
          void 0,
          void 0,
          void 0,
          CLEAR,
          vol(sellVol[r]),
          void 0,
          cfg.advCol
        );
        box.new(
          i + 35,
          level + range,
          i + 40,
          level,
          CLEAR,
          void 0,
          void 0,
          void 0,
          void 0,
          CLEAR,
          vol(buyVol[r]),
          void 0,
          cfg.advCol
        );
      }
    }
  }
  if (n > 0 && chartTf !== "" && timeframe.in_seconds(chartTf) === 60 && cfg.gran === "1-Minute") {
    tables.push({
      position: "top_right",
      columns: 99,
      rows: 99,
      bgColor: "#20222C",
      borderColor: "#363843",
      frameColor: "#363843",
      borderWidth: 1,
      frameWidth: 1,
      cells: [{ column: 0, row: 0, text: WARNING, textColor: fg, textSize: "auto" }]
    });
  }
  setDrawingBar(null);
  const drawn = drawingOutputs(bars);
  resetDrawings();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawn,
    tables,
    alertCalls
  };
}
var FootprintIqPro = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds,
  hasAlertFunction,
  requiredSymbols
};
export {
  FootprintIqPro,
  calculate,
  defaultInputs,
  drawingKinds,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
