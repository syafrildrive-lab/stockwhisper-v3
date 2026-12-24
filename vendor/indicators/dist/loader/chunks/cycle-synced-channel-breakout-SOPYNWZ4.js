import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cycle-synced-channel-breakout.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lengthKeltner: 20,
  mult: 1.5,
  cycleLength: 20,
  showEngulfing: true,
  useBodyBreakout: true,
  showBreakout: true,
  cooldownBars: 5
};
var inputConfig = [
  { id: "lengthKeltner", type: "int", title: "Keltner Length", defval: 20 },
  { id: "mult", type: "float", title: "Keltner Multiplier", defval: 1.5 },
  { id: "cycleLength", type: "int", title: "Cycle Lookback", defval: 20 },
  { id: "showEngulfing", type: "bool", title: "Highlight Engulfing Candles", defval: true },
  { id: "useBodyBreakout", type: "bool", title: "Use Body Breakout if No Engulfing?", defval: true },
  { id: "showBreakout", type: "bool", title: "Show Breakout Signals", defval: true },
  { id: "cooldownBars", type: "int", title: "Signal Cooldown (bars)", defval: 5 }
];
var UPPER = String(color.new(color.blue, 40));
var LOWER = String(color.new(color.red, 40));
var plotConfig = [
  { id: "plot0", title: "Upper Keltner", color: UPPER, lineWidth: 1 },
  { id: "plot1", title: "Lower Keltner", color: LOWER, lineWidth: 1 }
];
var metadata = {
  title: "Cycle-Synced Channel Breakout-v1",
  shortTitle: "Cycle-Synced Channel Breakout-v1",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bullBg = String(color.new(color.green, 85));
  const bearBg = String(color.new(color.red, 85));
  return {
    init() {
      const basis = taStep.ema(cfg.lengthKeltner);
      const atr = taStep.atr(cfg.lengthKeltner);
      const priceSma = new WindowSma(cfg.cycleLength);
      const hp = taStep.ema(3);
      const smooth = taStep.ema(5);
      const avgBody = new WindowSma(cfg.cycleLength);
      const s = {
        basis,
        atr,
        priceSma,
        hp,
        smooth,
        avgBody,
        smoothPower: [],
        upper: [],
        lower: [],
        flags: [[], []],
        markers: [],
        bgColors: [],
        steps: [basis, atr, priceSma, hp, smooth, avgBody],
        vars: { lastSignalBar: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors];
      s.series = [s.smoothPower, s.upper, s.lower, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const basis = s.basis.step(b.close);
      const atrRange = s.atr.step(b.high, b.low, b.close);
      const upperKC = basis + cfg.mult * atrRange;
      const lowerKC = basis - cfg.mult * atrRange;
      const price = (b.high + b.low) / 2;
      const detrender = price - s.priceSma.step(price);
      const hp = s.hp.step(detrender);
      const power = Math.pow(hp, 2);
      const smoothPower = s.smooth.step(power);
      s.smoothPower[i] = smoothPower;
      const bodySize = Math.abs(b.close - b.open);
      const avgBody = s.avgBody.step(bodySize);
      const p = i > 0 ? bars[i - 1] : void 0;
      const c1 = p ? p.close : NaN;
      const o1 = p ? p.open : NaN;
      const bullEngulf = lt(c1, o1) && gt(b.close, b.open) && gt(b.close, o1) && lt(b.open, c1);
      const bearEngulf = gt(c1, o1) && lt(b.close, b.open) && lt(b.close, o1) && gt(b.open, c1);
      const strongBody = gt(bodySize, 1.2 * avgBody);
      const powerUp = i > 0 && gt(smoothPower, s.smoothPower[i - 1]);
      const bullRaw = (bullEngulf || cfg.useBodyBreakout && strongBody) && gt(b.close, upperKC) && powerUp;
      const bearRaw = (bearEngulf || cfg.useBodyBreakout && strongBody) && lt(b.close, lowerKC) && powerUp;
      const cooldownOK = isNaN(v.lastSignalBar) || i - v.lastSignalBar > cfg.cooldownBars;
      const bullFinal = bullRaw && cooldownOK;
      const bearFinal = bearRaw && cooldownOK;
      if (bullFinal || bearFinal)
        v.lastSignalBar = i;
      s.flags[0][i] = bullFinal;
      s.flags[1][i] = bearFinal;
      if (cfg.showEngulfing && bullEngulf) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: color.green, size: "tiny" });
      }
      if (cfg.showEngulfing && bearEngulf) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "tiny" });
      }
      if (cfg.showBreakout && bullFinal) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "BUY",
          textColor: color.blue,
          size: "auto"
        });
      }
      if (cfg.showBreakout && bearFinal) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: color.blue,
          size: "auto"
        });
      }
      if (bullFinal)
        s.bgColors.push({ time: b.time, color: bullBg });
      if (bearFinal)
        s.bgColors.push({ time: b.time, color: bearBg });
      s.upper[i] = { time: b.time, value: upperKC, color: UPPER };
      s.lower[i] = { time: b.time, value: lowerKC, color: LOWER };
    },
    result(s, bars) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.upper.slice(), plot1: s.lower.slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(bullFinal, "Cycle Breakout BUY") / alertcondition(bearFinal, "Cycle Breakout SELL")
        alerts: alertStates(alertConditions, bars, s.flags)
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
  { id: "alert0", title: "Cycle Breakout BUY", message: "Cycle-Synced Channel Breakout: BUY" },
  { id: "alert1", title: "Cycle Breakout SELL", message: "Cycle-Synced Channel Breakout: SELL" }
];
var CycleSyncedChannelBreakout = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  CycleSyncedChannelBreakout,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
