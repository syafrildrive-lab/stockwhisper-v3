import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/liquidity-grabs.ts
import { ta, Series } from "oakscriptjs";
var defaultInputs = {
  pivotLength: 25,
  wbr: 0.5,
  cooldown: 3,
  zoneCount: 5
};
var inputConfig = [
  { id: "pivotLength", type: "int", title: "Pivot Length", defval: 25, min: 1 },
  { id: "wbr", type: "float", title: "Wick-Body Ratio", defval: 0.5, min: 0.1, step: 0.1 },
  { id: "cooldown", type: "int", title: "Cooldown Bars", defval: 3, min: 0 },
  { id: "zoneCount", type: "int", title: "Liquidity Zone Count", defval: 5, min: 1 }
];
var plotConfig = [
  // plot(..., buysideColorGrab (#f2364680) / sellsideColorGrab (#08998180), bubbleSize (5) / int(5 * 1.5) / 5 * 2,
  //   plot.style_circles)
  { id: "buySm", title: "Buyside Liq Grab Small", color: "#f2364680", lineWidth: 5, style: "circles" },
  { id: "buyMd", title: "Buyside Liq Grab Medium", color: "#f2364680", lineWidth: 7, style: "circles" },
  { id: "buyLg", title: "Buyside Liq Grab Large", color: "#f2364680", lineWidth: 10, style: "circles" },
  { id: "sellSm", title: "Sellside Liq Grab Small", color: "#08998180", lineWidth: 5, style: "circles" },
  { id: "sellMd", title: "Sellside Liq Grab Medium", color: "#08998180", lineWidth: 7, style: "circles" },
  { id: "sellLg", title: "Sellside Liq Grab Large", color: "#08998180", lineWidth: 10, style: "circles" }
];
var metadata = {
  title: "Liquidity Grabs",
  shortTitle: "LiqGrab",
  overlay: true
};
var MAX_DISTANCE_TO_LAST_BAR = 5e3;
function calculate(bars, inputs = {}, chart) {
  const { pivotLength, wbr, cooldown, zoneCount } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const len = pivotLength;
  const highSeries = new Series(bars, (b) => b.high);
  const lowSeries = new Series(bars, (b) => b.low);
  const highArr = highSeries.toArray();
  const lowArr = lowSeries.toArray();
  const closeArr = bars.map((b) => b.close);
  const openArr = bars.map((b) => b.open);
  const pivotHighs = ta.pivothigh(highSeries, len, len).toArray().map((v) => v ?? NaN);
  const pivotLows = ta.pivotlow(lowSeries, len, len).toArray().map((v) => v ?? NaN);
  const buySm = new Array(n).fill(NaN);
  const buyMd = new Array(n).fill(NaN);
  const buyLg = new Array(n).fill(NaN);
  const sellSm = new Array(n).fill(NaN);
  const sellMd = new Array(n).fill(NaN);
  const sellLg = new Array(n).fill(NaN);
  const buysideLiqs = [];
  const sellsideLiqs = [];
  let lastBuysideGrab = 0;
  let lastSellsideGrab = 0;
  const buyFlags = new Array(n).fill(false);
  const sellFlags = new Array(n).fill(false);
  const lastConfirmed = lastBarConfirmedOf(chart);
  for (let i = 0; i < n; i++) {
    if (!(n - 1 - i < MAX_DISTANCE_TO_LAST_BAR && (i < n - 1 || lastConfirmed)))
      continue;
    if (!isNaN(pivotHighs[i])) {
      buysideLiqs.push(pivotHighs[i]);
      if (buysideLiqs.length > zoneCount)
        buysideLiqs.shift();
    }
    if (!isNaN(pivotLows[i])) {
      sellsideLiqs.push(pivotLows[i]);
      if (sellsideLiqs.length > zoneCount)
        sellsideLiqs.shift();
    }
    const hi = highArr[i];
    const lo = lowArr[i];
    const cl = closeArr[i];
    const op = openArr[i];
    const topClose = Math.max(cl, op);
    const botClose = Math.min(cl, op);
    const bodySize = Math.abs(cl - op);
    const sizeOf = (wickSize) => {
      const curWBR = wickSize / bodySize;
      return Math.floor(Math.min(curWBR / wbr, 3));
    };
    let grabFound = false;
    let grabBuyside = true;
    let grabSize = 1;
    const toRemove = [];
    for (let j = 0; j < buysideLiqs.length; j++) {
      const liq = buysideLiqs[j];
      if (hi > liq && topClose < liq) {
        grabFound = true;
        grabBuyside = true;
        grabSize = sizeOf(hi - topClose);
        toRemove.push(liq);
        break;
      }
      if (topClose > liq) {
        toRemove.push(liq);
        break;
      }
    }
    if (!grabFound) {
      for (let j = 0; j < sellsideLiqs.length; j++) {
        const liq = sellsideLiqs[j];
        if (lo < liq && botClose > liq) {
          grabFound = true;
          grabBuyside = false;
          grabSize = sizeOf(botClose - lo);
          toRemove.push(liq);
          break;
        }
        if (botClose < liq) {
          toRemove.push(liq);
          break;
        }
      }
    }
    for (const liq of toRemove) {
      let idx = buysideLiqs.indexOf(liq);
      if (idx !== -1) {
        buysideLiqs.splice(idx, 1);
        continue;
      }
      idx = sellsideLiqs.indexOf(liq);
      if (idx !== -1)
        sellsideLiqs.splice(idx, 1);
    }
    const cooldownOk = grabBuyside ? i - lastBuysideGrab > cooldown : i - lastSellsideGrab > cooldown;
    if (grabFound && grabSize > 0) {
      if (grabBuyside)
        buyFlags[i] = true;
      else
        sellFlags[i] = true;
      if (cooldownOk) {
        if (grabBuyside) {
          lastBuysideGrab = i;
          if (grabSize === 1)
            buySm[i] = hi;
          else if (grabSize === 2)
            buyMd[i] = hi;
          else
            buyLg[i] = hi;
        } else {
          lastSellsideGrab = i;
          if (grabSize === 1)
            sellSm[i] = lo;
          else if (grabSize === 2)
            sellMd[i] = lo;
          else
            sellLg[i] = lo;
        }
      }
    }
  }
  const mkPlot = (arr) => arr.map((v, i) => ({ time: bars[i].time, value: v }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      "buySm": mkPlot(buySm),
      "buyMd": mkPlot(buyMd),
      "buyLg": mkPlot(buyLg),
      "sellSm": mkPlot(sellSm),
      "sellMd": mkPlot(sellMd),
      "sellLg": mkPlot(sellLg)
    },
    alerts: alertStates(alertConditions, bars, [buyFlags, sellFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Buyside Liquidity Grab @ {{ticker}}", message: "Buyside Liquidity Grab @ {{ticker}}" },
  { id: "alert1", title: "Sellside Liquidity Grab @ {{ticker}}", message: "Sellside Liquidity Grab @ {{ticker}}" }
];
var LiquidityGrabs = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  LiquidityGrabs,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
