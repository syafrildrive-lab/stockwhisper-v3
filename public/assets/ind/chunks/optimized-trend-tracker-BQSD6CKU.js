import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/optimized-trend-tracker.ts
var defaultInputs = {
  source: "close",
  period: 2,
  percent: 1.4,
  showSupport: true,
  showSignalsK: true,
  showSignalsC: false,
  highlight: false,
  showSignalsR: false,
  highlighting: true
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "period", type: "int", title: "OTT Period", defval: 2, min: 1 },
  { id: "percent", type: "float", title: "OTT Percent", defval: 1.4, min: 0, step: 0.1 },
  { id: "showSupport", type: "bool", title: "Show Support Line?", defval: true },
  { id: "showSignalsK", type: "bool", title: "Show Support Line Crossing Signals?", defval: true },
  { id: "showSignalsC", type: "bool", title: "Show Price/OTT Crossing Signals?", defval: false },
  { id: "highlight", type: "bool", title: "Show OTT Color Changes?", defval: false },
  { id: "showSignalsR", type: "bool", title: "Show OTT Color Change Signals?", defval: false },
  { id: "highlighting", type: "bool", title: "Highlighter On/Off ?", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Support Line", color: "#0585E1", lineWidth: 2 },
  { id: "plot1", title: "OTT", color: "#B800D9", lineWidth: 2 },
  // mPlot = plot(ohlc4, display = display.none): one side of the highlighter fills
  { id: "plot2", title: "OHLC4", color: "#2196F3", lineWidth: 1, style: "circles", display: "none" }
];
var metadata = {
  title: "Optimized Trend Tracker",
  shortTitle: "OTT",
  overlay: true
};
function study(inputs) {
  const { source, period, percent, showSupport, showSignalsK, showSignalsC, highlight, showSignalsR, highlighting } = { ...defaultInputs, ...inputs };
  const value = barSource(source);
  const valpha = 2 / (period + 1);
  const green = "#4CAF50", red = "#FF5252", white = "#FFFFFF";
  return {
    fullRunReason: () => isBarSource(source) ? null : "source of another study",
    init() {
      const s = {
        srcArr: [],
        mavg: [],
        vud1: [],
        vdd1: [],
        longStop: [],
        shortStop: [],
        dir: [],
        ott: [],
        plot0: [],
        plot1: [],
        plot2: [],
        upFill: [],
        downFill: [],
        markers: [],
        flags: Array.from({ length: 9 }, () => []),
        times: Array.from({ length: 9 }, () => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [
        s.srcArr,
        s.mavg,
        s.vud1,
        s.vdd1,
        s.longStop,
        s.shortStop,
        s.dir,
        s.ott,
        s.plot0,
        s.plot1,
        s.plot2,
        s.upFill,
        s.downFill,
        ...s.flags
      ];
      return s;
    },
    bar(st, i, bars) {
      const { srcArr, mavg, vud1, vdd1, longStop, shortStop, dir, ott } = st;
      const b = bars[i];
      const time = b.time;
      srcArr[i] = value(b);
      const s = srcArr[i] ?? NaN;
      const ps = i > 0 ? srcArr[i - 1] ?? NaN : NaN;
      vud1[i] = s > ps ? s - ps : 0;
      vdd1[i] = s < ps ? ps - s : 0;
      let vCMO = 0;
      if (i >= 8) {
        let vUD = 0, vDD = 0;
        for (let j = i - 8; j <= i; j++) {
          vUD += vud1[j];
          vDD += vdd1[j];
        }
        const c = (vUD - vDD) / (vUD + vDD);
        vCMO = Number.isFinite(c) ? c : 0;
      }
      const k = valpha * Math.abs(vCMO);
      const term = k * s;
      mavg[i] = (Number.isFinite(term) ? term : 0) + (1 - k) * (i > 0 ? mavg[i - 1] : 0);
      const fark = mavg[i] * percent * 0.01;
      longStop[i] = mavg[i] - fark;
      shortStop[i] = mavg[i] + fark;
      if (i > 0) {
        if (mavg[i] > longStop[i - 1])
          longStop[i] = Math.max(longStop[i], longStop[i - 1]);
        if (mavg[i] < shortStop[i - 1])
          shortStop[i] = Math.min(shortStop[i], shortStop[i - 1]);
        dir[i] = dir[i - 1];
        if (dir[i - 1] === -1 && mavg[i] > shortStop[i - 1])
          dir[i] = 1;
        else if (dir[i - 1] === 1 && mavg[i] < longStop[i - 1])
          dir[i] = -1;
      } else {
        dir[i] = 1;
      }
      const mt = dir[i] === 1 ? longStop[i] : shortStop[i];
      ott[i] = mavg[i] > mt ? mt * (200 + percent) / 200 : mt * (200 - percent) / 200;
      st.plot0[i] = { time, value: showSupport ? mavg[i] : NaN };
      const ottLag = i >= 2 ? ott[i - 2] : NaN;
      const ottLagPrev = i >= 3 ? ott[i - 3] : NaN;
      const color = highlight ? ottLag > ottLagPrev ? "#4CAF50" : "#FF5252" : "#B800D9";
      st.plot1[i] = { time, value: Number.isFinite(ottLag) ? ottLag : 0, color };
      st.plot2[i] = { time, value: (b.open + b.high + b.low + b.close) / 4 };
      st.upFill[i] = highlighting && mavg[i] > ott[i] ? "rgba(76,175,80,0.15)" : "transparent";
      st.downFill[i] = highlighting && mavg[i] < ott[i] ? "rgba(255,82,82,0.15)" : "transparent";
      const ott2 = ottLag;
      const ott3 = ottLagPrev;
      const pOtt2 = i >= 3 ? ott[i - 3] : NaN;
      const pOtt3 = i >= 4 ? ott[i - 4] : NaN;
      const pMavg = i > 0 ? mavg[i - 1] : NaN;
      const pSrc = i > 0 ? srcArr[i - 1] ?? NaN : NaN;
      const colorUp = ott2 > ott3 && pOtt2 <= pOtt3, colorDown = ott2 < ott3 && pOtt2 >= pOtt3;
      const supUp = mavg[i] > ott2 && pMavg <= pOtt2, supDown = mavg[i] < ott2 && pMavg >= pOtt2;
      const priceUp = s > ott2 && pSrc <= pOtt2, priceDown = s < ott2 && pSrc >= pOtt2;
      const buy = (id) => ({
        id,
        time,
        position: "atPriceBottom",
        price: ott[i] * 0.995,
        shape: "labelUp",
        color: green,
        text: "Buy",
        textColor: white,
        size: "tiny"
      });
      const sell = (id) => ({
        id,
        time,
        position: "atPriceTop",
        price: ott[i] * 1.005,
        shape: "labelDown",
        color: red,
        text: "Sell",
        textColor: white,
        size: "tiny"
      });
      const markers = st.markers;
      if (showSignalsK && supUp)
        markers.push(buy("shape0"));
      if (showSignalsK && supDown)
        markers.push(sell("shape1"));
      if (showSignalsC && priceUp)
        markers.push(buy("shape2"));
      if (showSignalsC && priceDown)
        markers.push(sell("shape3"));
      if (showSignalsR && colorUp)
        markers.push(buy("shape4"));
      if (showSignalsR && colorDown)
        markers.push(sell("shape5"));
      const flags = [
        colorUp || colorDown,
        colorUp,
        colorDown,
        supUp || supDown,
        supUp,
        supDown,
        priceUp || priceDown,
        priceUp,
        priceDown
      ];
      for (let f = 0; f < flags.length; f++) {
        st.flags[f][i] = flags[f];
        if (flags[f])
          st.times[f].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() },
        fills: [
          { plot1: "plot2", plot2: "plot1", options: { title: "UpTrend Highligter" }, colors: s.upFill.slice() },
          { plot1: "plot2", plot2: "plot1", options: { title: "DownTrend Highligter" }, colors: s.downFill.slice() }
        ],
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Color ALARM", message: "OTT Has Changed Color!" },
  { id: "alert1", title: "GREEN ALERT", message: "OTT GREEN BUY SIGNAL!" },
  { id: "alert2", title: "RED ALERT", message: "OTT RED SELL SIGNAL!" },
  { id: "alert3", title: "Cross Alert", message: "OTT - Support Line Crossing!" },
  { id: "alert4", title: "Crossover Alarm", message: "Support Line BUY SIGNAL!" },
  { id: "alert5", title: "Crossunder Alarm", message: "Support Line SELL SIGNAL!" },
  { id: "alert6", title: "Price Cross Alert", message: "OTT - Price Crossing!" },
  { id: "alert7", title: "Price Crossover Alarm", message: "PRICE OVER OTT - BUY SIGNAL!" },
  { id: "alert8", title: "Price Crossunder Alarm", message: "PRICE UNDER OTT - SELL SIGNAL!" }
];
var OptimizedTrendTracker = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  OptimizedTrendTracker,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
