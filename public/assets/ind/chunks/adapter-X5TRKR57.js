// src/candlestick-port/adapter.ts
import { createScriptRun, executeScript } from "oakscriptjs/script";

// src/candlestick-port/pattern-runner.ts
import { indicator, alertcondition, plotshape, bgcolor, input as input2, ta as ta2, color } from "oakscriptjs/script";

// src/candlestick-port/candle-props.ts
import { Series, ta, math, input, close, open, high, low } from "oakscriptjs/script";
var C_LEN = 14;
var C_SHADOW_PERCENT = 5;
var C_SHADOW_EQUALS_PERCENT = 100;
var C_DOJI_BODY_PERCENT = 5;
var C_FACTOR = 2;
function candleProps() {
  const bodyHi = math.max(close, open);
  const bodyLo = math.min(close, open);
  const body = bodyHi.sub(bodyLo);
  const bodyAvg = ta.ema(body, C_LEN);
  const smallBody = body.lt(bodyAvg);
  const longBody = body.gt(bodyAvg);
  const upShadow = high.sub(bodyHi);
  const dnShadow = bodyLo.sub(low);
  const hasUpShadow = upShadow.gt(body.mul(C_SHADOW_PERCENT / 100));
  const hasDnShadow = dnShadow.gt(body.mul(C_SHADOW_PERCENT / 100));
  const whiteBody = open.lt(close);
  const blackBody = open.gt(close);
  const range = high.sub(low);
  const isInsideBar = bodyHi.offset(1).gt(bodyHi).and(bodyLo.offset(1).lt(bodyLo));
  const bodyMiddle = body.div(2).add(bodyLo);
  const shadowEquals = upShadow.eq(dnShadow).or(
    math.abs(upShadow.sub(dnShadow)).div(dnShadow).mul(100).lt(C_SHADOW_EQUALS_PERCENT).and(
      math.abs(dnShadow.sub(upShadow)).div(upShadow).mul(100).lt(C_SHADOW_EQUALS_PERCENT)
    )
  );
  const isDojiBody = range.gt(0).and(body.lte(range.mul(C_DOJI_BODY_PERCENT / 100)));
  const doji2 = isDojiBody.and(shadowEquals);
  return {
    bodyHi,
    bodyLo,
    body,
    bodyAvg,
    smallBody,
    longBody,
    upShadow,
    dnShadow,
    hasUpShadow,
    hasDnShadow,
    whiteBody,
    blackBody,
    range,
    isInsideBar,
    bodyMiddle,
    shadowEquals,
    isDojiBody,
    doji: doji2
  };
}
function noTrend() {
  const ones = Series.constant(close.barData, 1);
  return { downTrend: ones, upTrend: ones };
}
function trendInputs() {
  const rule = input.string("SMA50", "Detect Trend Based On", {
    options: ["SMA50", "SMA50, SMA200", "No detection"]
  });
  if (rule === "SMA50") {
    const priceAvg = ta.sma(close, 50);
    return { downTrend: close.lt(priceAvg), upTrend: close.gt(priceAvg) };
  }
  if (rule === "SMA50, SMA200") {
    const sma200 = ta.sma(close, 200);
    const sma50 = ta.sma(close, 50);
    return {
      downTrend: close.lt(sma50).and(sma50.lt(sma200)),
      upTrend: close.gt(sma50).and(sma50.gt(sma200))
    };
  }
  return noTrend();
}

// src/candlestick-port/pattern-runner.ts
var DIRECTION_STYLE = {
  bullish: { base: color.blue, inputTitle: "Label Color Bullish", style: "labelup", location: "belowbar" },
  bearish: { base: color.red, inputTitle: "Label Color Bearish", style: "labeldown", location: "abovebar" },
  neutral: { base: color.gray, inputTitle: "Label Color Neutral", style: "labelup", location: "belowbar" }
};
function emitPattern(def, cond, labelColor) {
  alertcondition(cond, "New pattern detected", `New ${def.name.replace(" - ", " \u2013 ")} pattern detected`);
  const s = DIRECTION_STYLE[def.direction];
  plotshape(cond, def.name, {
    style: s.style,
    location: s.location,
    color: labelColor,
    text: def.labelText,
    textcolor: color.white,
    tooltip: def.tooltip
  });
  const highlight = color.new(s.base, 90);
  bgcolor(color.when(ta2.highest(cond, def.candles).gt(0), highlight), {
    offset: -(def.candles - 1)
  });
}
function patternScript(def) {
  indicator(def.name, { shorttitle: def.shortName, overlay: true });
  const trend = def.needsTrend ? trendInputs() : noTrend();
  const props = candleProps();
  const s = DIRECTION_STYLE[def.direction];
  const labelColor = input2.color(s.base, s.inputTitle);
  emitPattern(def, def.detect(props, trend), labelColor);
}

// src/candlestick-port/patterns/abandoned-baby-bearish.ts
import { high as high2, low as low2 } from "oakscriptjs/script";
var abandonedBabyBearish = {
  name: "Abandoned Baby - Bearish",
  shortName: "Abandoned Baby - Bear",
  direction: "bearish",
  labelText: "AB",
  candles: 3,
  needsTrend: true,
  tooltip: "Abandoned Baby\nAfter a rise, a long green candle, then a doji that gaps above it, then a red candle that gaps below the doji. The isolated doji marks a possible top.",
  // C_UpTrend[2] and C_WhiteBody[2] and C_IsDojiBody[1] and high[2] < low[1]
  // and C_BlackBody and low[1] > high
  detect: (c, t) => t.upTrend.offset(2).and(c.whiteBody.offset(2)).and(c.isDojiBody.offset(1)).and(high2.offset(2).lt(low2.offset(1))).and(c.blackBody).and(low2.offset(1).gt(high2))
};

// src/candlestick-port/patterns/abandoned-baby-bullish.ts
import { high as high3, low as low3 } from "oakscriptjs/script";
var abandonedBabyBullish = {
  name: "Abandoned Baby - Bullish",
  shortName: "Abandoned Baby - Bull",
  direction: "bullish",
  labelText: "AB",
  candles: 3,
  needsTrend: true,
  tooltip: "Abandoned Baby\nAfter a fall, a long red candle, then a doji that gaps below it, then a green candle that gaps above the doji. The isolated doji marks a possible bottom.",
  // C_DownTrend[2] and C_BlackBody[2] and C_IsDojiBody[1] and low[2] > high[1]
  // and C_WhiteBody and high[1] < low
  detect: (c, t) => t.downTrend.offset(2).and(c.blackBody.offset(2)).and(c.isDojiBody.offset(1)).and(low3.offset(2).gt(high3.offset(1))).and(c.whiteBody).and(high3.offset(1).lt(low3))
};

// src/candlestick-port/patterns/dark-cloud-cover-bearish.ts
import { close as close2, open as open2, high as high4 } from "oakscriptjs/script";
var darkCloudCoverBearish = {
  name: "Dark Cloud Cover - Bearish",
  shortName: "Dark Cloud Cover - Bear",
  direction: "bearish",
  labelText: "DCC",
  candles: 2,
  needsTrend: true,
  tooltip: "Dark Cloud Cover\nTwo candles in a rising trend: a long green candle, then a red candle that opens above its close and closes below the middle of its body. A possible bearish reversal.",
  // if (C_UpTrend[1] and C_WhiteBody[1] and C_LongBody[1]) and
  //    (C_BlackBody and open >= high[1] and close < C_BodyMiddle[1] and close > open[1])
  detect: (c, t) => t.upTrend.offset(1).and(c.whiteBody.offset(1)).and(c.longBody.offset(1)).and(c.blackBody).and(open2.gte(high4.offset(1))).and(close2.lt(c.bodyMiddle.offset(1))).and(close2.gt(open2.offset(1)))
};

// src/candlestick-port/patterns/doji.ts
var doji = {
  name: "Doji",
  shortName: "Doji",
  direction: "neutral",
  labelText: "D",
  candles: 1,
  needsTrend: false,
  tooltip: "Doji\nOpen and close are equal or almost equal, so the body is a thin line; the shadows can have any length. It shows indecision between buyers and sellers.",
  // C_Doji and not C_DragonflyDoji and not C_GravestoneDojiOne
  // C_DragonflyDoji = C_IsDojiBody and C_UpShadow <= C_Body
  // C_GravestoneDojiOne = C_IsDojiBody and C_DnShadow <= C_Body
  detect: (c) => {
    const dragonfly = c.isDojiBody.and(c.upShadow.lte(c.body));
    const gravestone = c.isDojiBody.and(c.dnShadow.lte(c.body));
    return c.doji.and(dragonfly.not()).and(gravestone.not());
  }
};

// src/candlestick-port/patterns/doji-star-bearish.ts
var dojiStarBearish = {
  name: "Doji Star - Bearish",
  shortName: "Doji Star - Bear",
  direction: "bearish",
  labelText: "DS",
  candles: 2,
  needsTrend: true,
  tooltip: "Doji Star\nIn a rising trend, a long green candle followed by a doji that gaps above its body. Buyers are losing momentum: a possible bearish reversal.",
  // if C_UpTrend and C_WhiteBody[1] and C_LongBody[1] and C_IsDojiBody
  //    and C_BodyLo > C_BodyHi[1]
  detect: (c, t) => t.upTrend.and(c.whiteBody.offset(1)).and(c.longBody.offset(1)).and(c.isDojiBody).and(c.bodyLo.gt(c.bodyHi.offset(1)))
};

// src/candlestick-port/patterns/doji-star-bullish.ts
var dojiStarBullish = {
  name: "Doji Star - Bullish",
  shortName: "Doji Star - Bull",
  direction: "bullish",
  labelText: "DS",
  candles: 2,
  needsTrend: true,
  tooltip: "Doji Star\nIn a falling trend, a long red candle followed by a doji that gaps below its body. Sellers are losing momentum: a possible bullish reversal.",
  // if C_DownTrend and C_BlackBody[1] and C_LongBody[1] and C_IsDojiBody
  //    and C_BodyHi < C_BodyLo[1]
  detect: (c, t) => t.downTrend.and(c.blackBody.offset(1)).and(c.longBody.offset(1)).and(c.isDojiBody).and(c.bodyHi.lt(c.bodyLo.offset(1)))
};

// src/candlestick-port/patterns/downside-tasuki-gap-bearish.ts
var downsideTasukiGapBearish = {
  name: "Downside Tasuki Gap - Bearish",
  shortName: "Downside Tasuki Gap - Bear",
  direction: "bearish",
  labelText: "DTG",
  candles: 3,
  needsTrend: true,
  tooltip: "Downside Tasuki Gap\nContinuation in a falling trend: a red candle, a second red candle that gaps down, then a green candle that opens inside the second body and closes inside the gap without filling it.",
  // if C_LongBody[2] and C_SmallBody[1] and C_DownTrend and C_BlackBody[2]
  //    and C_BodyHi[1] < C_BodyLo[2] and C_BlackBody[1] and C_WhiteBody
  //    and C_BodyHi <= C_BodyLo[2] and C_BodyHi >= C_BodyHi[1]
  detect: (c, t) => c.longBody.offset(2).and(c.smallBody.offset(1)).and(t.downTrend).and(c.blackBody.offset(2)).and(c.bodyHi.offset(1).lt(c.bodyLo.offset(2))).and(c.blackBody.offset(1)).and(c.whiteBody).and(c.bodyHi.lte(c.bodyLo.offset(2))).and(c.bodyHi.gte(c.bodyHi.offset(1)))
};

// src/candlestick-port/patterns/dragonfly-doji-bullish.ts
var dragonflyDojiBullish = {
  name: "Dragonfly Doji - Bullish",
  shortName: "Dragonfly Doji - Bull",
  direction: "bullish",
  labelText: "DD",
  candles: 1,
  needsTrend: false,
  tooltip: "Dragonfly Doji\nA doji with its open and close at or near the high and a long lower shadow. Sellers pushed the price down and buyers brought it back: a possible bullish reversal after a fall.",
  // C_IsDojiBody and C_UpShadow <= C_Body
  detect: (c) => c.isDojiBody.and(c.upShadow.lte(c.body))
};

// src/candlestick-port/patterns/engulfing-bearish.ts
import { close as close3, open as open3 } from "oakscriptjs/script";
var engulfingBearish = {
  name: "Engulfing - Bearish",
  shortName: "Engulfing - Bear",
  direction: "bearish",
  labelText: "BE",
  candles: 2,
  needsTrend: true,
  tooltip: "Engulfing\nIn a rising trend, a red candle whose body covers the whole body of the previous green candle. A possible bearish reversal.",
  // C_UpTrend and C_BlackBody and C_LongBody and C_WhiteBody[1] and C_SmallBody[1]
  // and close <= open[1] and open >= close[1] and (close < open[1] or open > close[1])
  detect: (c, t) => t.upTrend.and(c.blackBody).and(c.longBody).and(c.whiteBody.offset(1)).and(c.smallBody.offset(1)).and(close3.lte(open3.offset(1))).and(open3.gte(close3.offset(1))).and(close3.lt(open3.offset(1)).or(open3.gt(close3.offset(1))))
};

// src/candlestick-port/patterns/engulfing-bullish.ts
import { close as close4, open as open4 } from "oakscriptjs/script";
var engulfingBullish = {
  name: "Engulfing - Bullish",
  shortName: "Engulfing - Bull",
  direction: "bullish",
  labelText: "BE",
  candles: 2,
  needsTrend: true,
  tooltip: "Engulfing\nIn a falling trend, a green candle whose body covers the whole body of the previous red candle. A possible bullish reversal.",
  // C_DownTrend and C_WhiteBody and C_LongBody and C_BlackBody[1] and C_SmallBody[1]
  // and close >= open[1] and open <= close[1] and (close > open[1] or open < close[1])
  detect: (c, t) => t.downTrend.and(c.whiteBody).and(c.longBody).and(c.blackBody.offset(1)).and(c.smallBody.offset(1)).and(close4.gte(open4.offset(1))).and(open4.lte(close4.offset(1))).and(close4.gt(open4.offset(1)).or(open4.lt(close4.offset(1))))
};

// src/candlestick-port/patterns/evening-doji-star-bearish.ts
var eveningDojiStarBearish = {
  name: "Evening Doji Star - Bearish",
  shortName: "Evening Doji Star - Bear",
  direction: "bearish",
  labelText: "EDS",
  candles: 3,
  needsTrend: true,
  tooltip: "Evening Doji Star\nAn Evening Star whose middle candle is a doji: a long green candle, a doji that gaps up, then a long red candle that closes well into the first body.",
  // if C_LongBody[2] and C_IsDojiBody[1] and C_LongBody and C_UpTrend and C_WhiteBody[2]
  //    and C_BodyLo[1] > C_BodyHi[2] and C_BlackBody and C_BodyLo <= C_BodyMiddle[2]
  //    and C_BodyLo > C_BodyLo[2] and C_BodyLo[1] > C_BodyHi
  detect: (c, t) => c.longBody.offset(2).and(c.isDojiBody.offset(1)).and(c.longBody).and(t.upTrend).and(c.whiteBody.offset(2)).and(c.bodyLo.offset(1).gt(c.bodyHi.offset(2))).and(c.blackBody).and(c.bodyLo.lte(c.bodyMiddle.offset(2))).and(c.bodyLo.gt(c.bodyLo.offset(2))).and(c.bodyLo.offset(1).gt(c.bodyHi))
};

// src/candlestick-port/patterns/evening-star-bearish.ts
var eveningStarBearish = {
  name: "Evening Star - Bearish",
  shortName: "Evening Star - Bear",
  direction: "bearish",
  labelText: "ES",
  candles: 3,
  needsTrend: true,
  tooltip: "Evening Star\nThree candles at the top of a rising trend: a long green candle, a small body that gaps up, then a long red candle that closes well into the first body.",
  // if C_LongBody[2] and C_SmallBody[1] and C_LongBody
  //   if C_UpTrend and C_WhiteBody[2] and C_BodyLo[1] > C_BodyHi[2] and C_BlackBody
  //      and C_BodyLo <= C_BodyMiddle[2] and C_BodyLo > C_BodyLo[2] and C_BodyLo[1] > C_BodyHi
  detect: (c, t) => c.longBody.offset(2).and(c.smallBody.offset(1)).and(c.longBody).and(t.upTrend).and(c.whiteBody.offset(2)).and(c.bodyLo.offset(1).gt(c.bodyHi.offset(2))).and(c.blackBody).and(c.bodyLo.lte(c.bodyMiddle.offset(2))).and(c.bodyLo.gt(c.bodyLo.offset(2))).and(c.bodyLo.offset(1).gt(c.bodyHi))
};

// src/candlestick-port/patterns/falling-three-methods-bearish.ts
import { close as close5, open as open5, high as high5, low as low4 } from "oakscriptjs/script";
var fallingThreeMethodsBearish = {
  name: "Falling Three Methods - Bearish",
  shortName: "Falling Three Methods - Bear",
  direction: "bearish",
  labelText: "FTM",
  candles: 5,
  needsTrend: true,
  tooltip: "Falling Three Methods\nFive candles that continue a fall: a long red candle, three small candles drifting up inside its range, then a long red candle that closes below the first close.",
  // C_DownTrend[4] and (C_LongBody[4] and C_BlackBody[4])
  // and (C_SmallBody[3] and C_WhiteBody[3] and open[3]>low[4] and close[3]<high[4])
  // and (C_SmallBody[2] and C_WhiteBody[2] and open[2]>low[4] and close[2]<high[4])
  // and (C_SmallBody[1] and C_WhiteBody[1] and open[1]>low[4] and close[1]<high[4])
  // and (C_LongBody and C_BlackBody and close<close[4])
  detect: (c, t) => t.downTrend.offset(4).and(c.longBody.offset(4).and(c.blackBody.offset(4))).and(
    c.smallBody.offset(3).and(c.whiteBody.offset(3)).and(open5.offset(3).gt(low4.offset(4))).and(close5.offset(3).lt(high5.offset(4)))
  ).and(
    c.smallBody.offset(2).and(c.whiteBody.offset(2)).and(open5.offset(2).gt(low4.offset(4))).and(close5.offset(2).lt(high5.offset(4)))
  ).and(
    c.smallBody.offset(1).and(c.whiteBody.offset(1)).and(open5.offset(1).gt(low4.offset(4))).and(close5.offset(1).lt(high5.offset(4)))
  ).and(c.longBody.and(c.blackBody).and(close5.lt(close5.offset(4))))
};

// src/candlestick-port/patterns/falling-window-bearish.ts
import { high as high6, low as low5 } from "oakscriptjs/script";
var fallingWindowBearish = {
  name: "Falling Window - Bearish",
  shortName: "Falling Window - Bear",
  direction: "bearish",
  labelText: "FW",
  candles: 2,
  needsTrend: true,
  tooltip: "Falling Window\nContinuation in a falling trend: a candle whose high stays below the low of the previous one, leaving a gap (window) that often acts as resistance.",
  // C_DownTrend[1] and (C_Range!=0 and C_Range[1]!=0) and high < low[1]
  detect: (c, t) => t.downTrend.offset(1).and(c.range.neq(0).and(c.range.offset(1).neq(0))).and(high6.lt(low5.offset(1)))
};

// src/candlestick-port/patterns/gravestone-doji-bearish.ts
var gravestoneDojiBearish = {
  name: "Gravestone Doji - Bearish",
  shortName: "Gravestone Doji - Bear",
  direction: "bearish",
  labelText: "GD",
  candles: 1,
  needsTrend: false,
  tooltip: "Gravestone Doji\nA doji with its open and close at or near the low and a long upper shadow. Buyers pushed the price up and sellers brought it back: a possible bearish reversal after a rise.",
  // C_IsDojiBody and C_DnShadow <= C_Body
  detect: (c) => c.isDojiBody.and(c.dnShadow.lte(c.body))
};

// src/candlestick-port/patterns/hammer-bullish.ts
import { hl2 } from "oakscriptjs/script";
var hammerBullish = {
  name: "Hammer - Bullish",
  shortName: "Hammer - Bull",
  direction: "bullish",
  labelText: "H",
  candles: 1,
  needsTrend: true,
  tooltip: "Hammer\nIn a falling trend, a small body at the top of the range, a lower shadow at least twice the body and little or no upper shadow. A possible bullish reversal.",
  // if C_SmallBody and C_Body > 0 and C_BodyLo > hl2 and C_DnShadow >= C_Factor * C_Body and not C_HasUpShadow
  //   if C_DownTrend
  detect: (c, t) => c.smallBody.and(c.body.gt(0)).and(c.bodyLo.gt(hl2)).and(c.dnShadow.gte(c.body.mul(C_FACTOR))).and(c.hasUpShadow.not()).and(t.downTrend)
};

// src/candlestick-port/patterns/hanging-man-bearish.ts
import { hl2 as hl22 } from "oakscriptjs/script";
var hangingManBearish = {
  name: "Hanging Man - Bearish",
  shortName: "Hanging Man - Bear",
  direction: "bearish",
  labelText: "HM",
  candles: 1,
  needsTrend: true,
  tooltip: "Hanging Man\nThe shape of a Hammer (small body at the top of the range, long lower shadow) after a rise. A possible bearish reversal.",
  // if C_SmallBody and C_Body > 0 and C_BodyLo > hl2 and C_DnShadow >= C_Factor * C_Body and not C_HasUpShadow
  //   if C_UpTrend
  detect: (c, t) => c.smallBody.and(c.body.gt(0)).and(c.bodyLo.gt(hl22)).and(c.dnShadow.gte(c.body.mul(C_FACTOR))).and(c.hasUpShadow.not()).and(t.upTrend)
};

// src/candlestick-port/patterns/harami-bearish.ts
import { high as high7, low as low6 } from "oakscriptjs/script";
var haramiBearish = {
  name: "Harami - Bearish",
  shortName: "Harami - Bear",
  direction: "bearish",
  labelText: "BH",
  candles: 2,
  needsTrend: true,
  tooltip: "Harami\nIn a rising trend, a small red body that fits inside the body of the previous long green candle. Momentum fades: a possible bearish reversal.",
  // C_LongBody[1] and C_WhiteBody[1] and C_UpTrend[1] and C_BlackBody and C_SmallBody
  // and high <= C_BodyHi[1] and low >= C_BodyLo[1]
  detect: (c, t) => c.longBody.offset(1).and(c.whiteBody.offset(1)).and(t.upTrend.offset(1)).and(c.blackBody).and(c.smallBody).and(high7.lte(c.bodyHi.offset(1))).and(low6.gte(c.bodyLo.offset(1)))
};

// src/candlestick-port/patterns/harami-bullish.ts
import { high as high8, low as low7 } from "oakscriptjs/script";
var haramiBullish = {
  name: "Harami - Bullish",
  shortName: "Harami - Bull",
  direction: "bullish",
  labelText: "BH",
  candles: 2,
  needsTrend: true,
  tooltip: "Harami\nIn a falling trend, a small green body that fits inside the body of the previous long red candle. Momentum fades: a possible bullish reversal.",
  // C_LongBody[1] and C_BlackBody[1] and C_DownTrend[1] and C_WhiteBody and C_SmallBody
  // and high <= C_BodyHi[1] and low >= C_BodyLo[1]
  detect: (c, t) => c.longBody.offset(1).and(c.blackBody.offset(1)).and(t.downTrend.offset(1)).and(c.whiteBody).and(c.smallBody).and(high8.lte(c.bodyHi.offset(1))).and(low7.gte(c.bodyLo.offset(1)))
};

// src/candlestick-port/patterns/harami-cross-bearish.ts
import { high as high9, low as low8 } from "oakscriptjs/script";
var haramiCrossBearish = {
  name: "Harami Cross - Bearish",
  shortName: "Harami Cross - Bear",
  direction: "bearish",
  labelText: "HC",
  candles: 2,
  needsTrend: true,
  tooltip: "Harami Cross\nA bearish Harami whose second candle is a doji, inside the body of the previous long green candle, in a rising trend.",
  // C_LongBody[1] and C_WhiteBody[1] and C_UpTrend[1] and C_IsDojiBody
  // and high <= C_BodyHi[1] and low >= C_BodyLo[1]
  detect: (c, t) => c.longBody.offset(1).and(c.whiteBody.offset(1)).and(t.upTrend.offset(1)).and(c.isDojiBody).and(high9.lte(c.bodyHi.offset(1))).and(low8.gte(c.bodyLo.offset(1)))
};

// src/candlestick-port/patterns/harami-cross-bullish.ts
import { high as high10, low as low9 } from "oakscriptjs/script";
var haramiCrossBullish = {
  name: "Harami Cross - Bullish",
  shortName: "Harami Cross - Bull",
  direction: "bullish",
  labelText: "HC",
  candles: 2,
  needsTrend: true,
  tooltip: "Harami Cross\nA bullish Harami whose second candle is a doji, inside the body of the previous long red candle, in a falling trend.",
  // C_LongBody[1] and C_BlackBody[1] and C_DownTrend[1] and C_IsDojiBody
  // and high <= C_BodyHi[1] and low >= C_BodyLo[1]
  detect: (c, t) => c.longBody.offset(1).and(c.blackBody.offset(1)).and(t.downTrend.offset(1)).and(c.isDojiBody).and(high10.lte(c.bodyHi.offset(1))).and(low9.gte(c.bodyLo.offset(1)))
};

// src/candlestick-port/patterns/inverted-hammer-bullish.ts
import { hl2 as hl23 } from "oakscriptjs/script";
var invertedHammerBullish = {
  name: "Inverted Hammer - Bullish",
  shortName: "Inverted Hammer - Bull",
  direction: "bullish",
  labelText: "IH",
  candles: 1,
  needsTrend: true,
  tooltip: "Inverted Hammer\nIn a falling trend, a small body at the bottom of the range with a long upper shadow and little or no lower shadow. A possible bullish reversal, to be confirmed by the next candle.",
  // if C_SmallBody and C_Body > 0 and C_BodyHi < hl2 and C_UpShadow >= C_Factor * C_Body and not C_HasDnShadow
  //   if C_DownTrend
  detect: (c, t) => c.smallBody.and(c.body.gt(0)).and(c.bodyHi.lt(hl23)).and(c.upShadow.gte(c.body.mul(C_FACTOR))).and(c.hasDnShadow.not()).and(t.downTrend)
};

// src/candlestick-port/patterns/kicking-bearish.ts
import { high as high11, low as low10 } from "oakscriptjs/script";
var C_MARUBOZU_BULLISH_SHADOW_PERCENT = 5;
var kickingBearish = {
  name: "Kicking - Bearish",
  shortName: "Kicking - Bear",
  direction: "bearish",
  labelText: "K",
  candles: 2,
  needsTrend: false,
  tooltip: "Kicking\nA green marubozu followed by a red marubozu that gaps below it. A sharp change of sentiment: a possible bearish reversal.",
  // C_MarubozuBearishKicking = C_LongBody and C_UpShadow <= C_MarubozuBullishShadowPercent/100*C_Body
  //   and C_DnShadow <= C_MarubozuBullishShadowPercent/100*C_Body
  // C_MarubozuWhiteBearish = C_MarubozuBearishKicking and C_WhiteBody
  // C_MarubozuBlackBearishKicking = C_MarubozuBearishKicking and C_BlackBody
  // C_KickingBearish = C_MarubozuWhiteBearish[1] and C_MarubozuBlackBearishKicking and low[1] > high
  detect: (c) => {
    const marubozu = c.longBody.and(c.upShadow.lte(c.body.mul(C_MARUBOZU_BULLISH_SHADOW_PERCENT / 100))).and(c.dnShadow.lte(c.body.mul(C_MARUBOZU_BULLISH_SHADOW_PERCENT / 100)));
    const marubozuWhite = marubozu.and(c.whiteBody);
    const marubozuBlack = marubozu.and(c.blackBody);
    return marubozuWhite.offset(1).and(marubozuBlack).and(low10.offset(1).gt(high11));
  }
};

// src/candlestick-port/patterns/kicking-bullish.ts
import { high as high12, low as low11 } from "oakscriptjs/script";
var C_MARUBOZU_SHADOW_PERCENT = 5;
var kickingBullish = {
  name: "Kicking - Bullish",
  shortName: "Kicking - Bull",
  direction: "bullish",
  labelText: "K",
  candles: 2,
  needsTrend: false,
  tooltip: "Kicking\nA red marubozu followed by a green marubozu that gaps above it. A sharp change of sentiment: a possible bullish reversal.",
  // C_Marubozu = C_LongBody and C_UpShadow <= C_MarubozuShadowPercent/100*C_Body
  //   and C_DnShadow <= C_MarubozuShadowPercent/100*C_Body
  // C_MarubozuWhiteBullishKicking = C_Marubozu and C_WhiteBody
  // C_MarubozuBlackBullish = C_Marubozu and C_BlackBody
  // C_KickingBullish = C_MarubozuBlackBullish[1] and C_MarubozuWhiteBullishKicking and high[1] < low
  detect: (c) => {
    const marubozu = c.longBody.and(c.upShadow.lte(c.body.mul(C_MARUBOZU_SHADOW_PERCENT / 100))).and(c.dnShadow.lte(c.body.mul(C_MARUBOZU_SHADOW_PERCENT / 100)));
    const marubozuWhite = marubozu.and(c.whiteBody);
    const marubozuBlack = marubozu.and(c.blackBody);
    return marubozuBlack.offset(1).and(marubozuWhite).and(high12.offset(1).lt(low11));
  }
};

// src/candlestick-port/patterns/long-lower-shadow-bullish.ts
var C_LONG_LOWER_SHADOW_PERCENT = 75;
var longLowerShadowBullish = {
  name: "Long Lower Shadow - Bullish",
  shortName: "Long Lower Shadow - Bull",
  direction: "bullish",
  labelText: "LLS",
  candles: 1,
  needsTrend: false,
  tooltip: "Long Lower Shadow\nA candle whose lower shadow is much longer than its body: sellers led early in the session, then buyers recovered most of the move. A bullish sign.",
  // C_LongLowerShadowBullish = C_DnShadow > C_Range/100*C_LongLowerShadowPercent
  detect: (c) => c.dnShadow.gt(c.range.div(100).mul(C_LONG_LOWER_SHADOW_PERCENT))
};

// src/candlestick-port/patterns/long-upper-shadow-bearish.ts
var C_LONG_SHADOW_PERCENT = 75;
var longUpperShadowBearish = {
  name: "Long Upper Shadow - Bearish",
  shortName: "Long Upper Shadow - Bear",
  direction: "bearish",
  labelText: "LUS",
  candles: 1,
  needsTrend: false,
  tooltip: "Long Upper Shadow\nA candle whose upper shadow is much longer than its body: buyers led early in the session, then sellers took back most of the move. A bearish sign.",
  // C_LongUpperShadowBearish = C_UpShadow > C_Range/100*C_LongShadowPercent
  detect: (c) => c.upShadow.gt(c.range.div(100).mul(C_LONG_SHADOW_PERCENT))
};

// src/candlestick-port/patterns/marubozu-black-bearish.ts
var C_MARUBOZU_SHADOW_PERCENT_BEARISH = 5;
var marubozuBlackBearish = {
  name: "Marubozu Black - Bearish",
  shortName: "Marubozu Black - Bear",
  direction: "bearish",
  labelText: "MB",
  candles: 1,
  needsTrend: false,
  tooltip: "Marubozu Black\nA long red candle with little or no shadow: it opens at the high and closes at the low. Sellers held control for the whole session.",
  // C_MarubozuBlackBearish = C_BlackBody and C_LongBody
  //   and C_UpShadow <= C_MarubozuShadowPercentBearish/100*C_Body
  //   and C_DnShadow <= C_MarubozuShadowPercentBearish/100*C_Body
  //   and C_BlackBody
  // (the original repeats C_BlackBody; the duplicate is redundant and dropped)
  detect: (c) => c.blackBody.and(c.longBody).and(c.upShadow.lte(c.body.mul(C_MARUBOZU_SHADOW_PERCENT_BEARISH / 100))).and(c.dnShadow.lte(c.body.mul(C_MARUBOZU_SHADOW_PERCENT_BEARISH / 100)))
};

// src/candlestick-port/patterns/marubozu-white-bullish.ts
var C_MARUBOZU_SHADOW_PERCENT_WHITE = 5;
var marubozuWhiteBullish = {
  name: "Marubozu White - Bullish",
  shortName: "Marubozu White - Bull",
  direction: "bullish",
  labelText: "MW",
  candles: 1,
  needsTrend: false,
  tooltip: "Marubozu White\nA long green candle with little or no shadow: it opens at the low and closes at the high. Buyers held control for the whole session.",
  // C_MarubozuWhiteBullish = C_WhiteBody and C_LongBody
  //   and C_UpShadow <= C_MarubozuShadowPercentWhite/100*C_Body
  //   and C_DnShadow <= C_MarubozuShadowPercentWhite/100*C_Body
  //   and C_WhiteBody
  // (the original repeats C_WhiteBody; the duplicate is redundant and dropped)
  detect: (c) => c.whiteBody.and(c.longBody).and(c.upShadow.lte(c.body.mul(C_MARUBOZU_SHADOW_PERCENT_WHITE / 100))).and(c.dnShadow.lte(c.body.mul(C_MARUBOZU_SHADOW_PERCENT_WHITE / 100)))
};

// src/candlestick-port/patterns/morning-doji-star-bullish.ts
var morningDojiStarBullish = {
  name: "Morning Doji Star - Bullish",
  shortName: "Morning Doji Star - Bull",
  direction: "bullish",
  labelText: "MDS",
  candles: 3,
  needsTrend: true,
  tooltip: "Morning Doji Star\nA Morning Star whose middle candle is a doji: a long red candle, a doji that gaps down, then a long green candle that closes well into the first body.",
  // if C_LongBody[2] and C_IsDojiBody[1] and C_LongBody and C_DownTrend and C_BlackBody[2]
  //   and C_BodyHi[1] < C_BodyLo[2] and C_WhiteBody and C_BodyHi >= C_BodyMiddle[2]
  //   and C_BodyHi < C_BodyHi[2] and C_BodyHi[1] < C_BodyLo
  detect: (c, t) => c.longBody.offset(2).and(c.isDojiBody.offset(1)).and(c.longBody).and(t.downTrend).and(c.blackBody.offset(2)).and(c.bodyHi.offset(1).lt(c.bodyLo.offset(2))).and(c.whiteBody).and(c.bodyHi.gte(c.bodyMiddle.offset(2))).and(c.bodyHi.lt(c.bodyHi.offset(2))).and(c.bodyHi.offset(1).lt(c.bodyLo))
};

// src/candlestick-port/patterns/morning-star-bullish.ts
var morningStarBullish = {
  name: "Morning Star - Bullish",
  shortName: "Morning Star - Bull",
  direction: "bullish",
  labelText: "MS",
  candles: 3,
  needsTrend: true,
  tooltip: "Morning Star\nThree candles at the bottom of a falling trend: a long red candle, a small body that gaps down, then a long green candle that closes well into the first body.",
  // if C_LongBody[2] and C_SmallBody[1] and C_LongBody
  //   if C_DownTrend and C_BlackBody[2] and C_BodyHi[1] < C_BodyLo[2] and C_WhiteBody
  //      and C_BodyHi >= C_BodyMiddle[2] and C_BodyHi < C_BodyHi[2] and C_BodyHi[1] < C_BodyLo
  detect: (c, t) => c.longBody.offset(2).and(c.smallBody.offset(1)).and(c.longBody).and(t.downTrend).and(c.blackBody.offset(2)).and(c.bodyHi.offset(1).lt(c.bodyLo.offset(2))).and(c.whiteBody).and(c.bodyHi.gte(c.bodyMiddle.offset(2))).and(c.bodyHi.lt(c.bodyHi.offset(2))).and(c.bodyHi.offset(1).lt(c.bodyLo))
};

// src/candlestick-port/patterns/on-neck-bearish.ts
import { math as math2, close as close6, open as open6, low as low12 } from "oakscriptjs/script";
var onNeckBearish = {
  name: "On Neck - Bearish",
  shortName: "On Neck - Bear",
  direction: "bearish",
  labelText: "ON",
  candles: 2,
  needsTrend: true,
  tooltip: "On Neck\nContinuation in a falling trend: a long red candle, then a green candle that opens lower and closes near the low of the first one.",
  // if C_DownTrend and C_BlackBody[1] and C_LongBody[1] and C_WhiteBody and open < close[1]
  //   and C_SmallBody and C_Range!=0 and math.abs(close-low[1])<=C_BodyAvg*0.05
  detect: (c, t) => t.downTrend.and(c.blackBody.offset(1)).and(c.longBody.offset(1)).and(c.whiteBody).and(open6.lt(close6.offset(1))).and(c.smallBody).and(c.range.neq(0)).and(math2.abs(close6.sub(low12.offset(1))).lte(c.bodyAvg.mul(0.05)))
};

// src/candlestick-port/patterns/piercing-bullish.ts
import { close as close7, open as open7, low as low13 } from "oakscriptjs/script";
var piercingBullish = {
  name: "Piercing - Bullish",
  shortName: "Piercing - Bull",
  direction: "bullish",
  labelText: "P",
  candles: 2,
  needsTrend: true,
  tooltip: "Piercing\nTwo candles in a falling trend: a long red candle, then a green candle that opens below its close and closes above the middle of its body. A possible bullish reversal.",
  // if (C_DownTrend[1] and C_BlackBody[1] and C_LongBody[1])
  //   and (C_WhiteBody and open <= low[1] and close > C_BodyMiddle[1] and close < open[1])
  detect: (c, t) => t.downTrend.offset(1).and(c.blackBody.offset(1)).and(c.longBody.offset(1)).and(c.whiteBody).and(open7.lte(low13.offset(1))).and(close7.gt(c.bodyMiddle.offset(1))).and(close7.lt(open7.offset(1)))
};

// src/candlestick-port/patterns/rising-three-methods-bullish.ts
import { close as close8, open as open8, high as high13, low as low14 } from "oakscriptjs/script";
var risingThreeMethodsBullish = {
  name: "Rising Three Methods - Bullish",
  shortName: "Rising Three Methods - Bull",
  direction: "bullish",
  labelText: "RTM",
  candles: 5,
  needsTrend: true,
  tooltip: "Rising Three Methods\nFive candles that continue a rise: a long green candle, three small candles drifting down inside its range, then a long green candle that closes above the first close.",
  // if C_UpTrend[4] and (C_LongBody[4] and C_WhiteBody[4])
  //   and (C_SmallBody[3] and C_BlackBody[3] and open[3]<high[4] and close[3]>low[4])
  //   and (C_SmallBody[2] and C_BlackBody[2] and open[2]<high[4] and close[2]>low[4])
  //   and (C_SmallBody[1] and C_BlackBody[1] and open[1]<high[4] and close[1]>low[4])
  //   and (C_LongBody and C_WhiteBody and close>close[4])
  detect: (c, t) => t.upTrend.offset(4).and(c.longBody.offset(4)).and(c.whiteBody.offset(4)).and(c.smallBody.offset(3)).and(c.blackBody.offset(3)).and(open8.offset(3).lt(high13.offset(4))).and(close8.offset(3).gt(low14.offset(4))).and(c.smallBody.offset(2)).and(c.blackBody.offset(2)).and(open8.offset(2).lt(high13.offset(4))).and(close8.offset(2).gt(low14.offset(4))).and(c.smallBody.offset(1)).and(c.blackBody.offset(1)).and(open8.offset(1).lt(high13.offset(4))).and(close8.offset(1).gt(low14.offset(4))).and(c.longBody).and(c.whiteBody).and(close8.gt(close8.offset(4)))
};

// src/candlestick-port/patterns/rising-window-bullish.ts
import { high as high14, low as low15 } from "oakscriptjs/script";
var risingWindowBullish = {
  name: "Rising Window - Bullish",
  shortName: "Rising Window - Bull",
  direction: "bullish",
  labelText: "RW",
  candles: 2,
  needsTrend: true,
  tooltip: "Rising Window\nContinuation in a rising trend: a candle whose low stays above the high of the previous one, leaving a gap (window) that often acts as support.",
  // if C_UpTrend[1] and (C_Range!=0 and C_Range[1]!=0) and low > high[1]
  detect: (c, t) => t.upTrend.offset(1).and(c.range.neq(0)).and(c.range.offset(1).neq(0)).and(low15.gt(high14.offset(1)))
};

// src/candlestick-port/patterns/shooting-star-bearish.ts
import { hl2 as hl24 } from "oakscriptjs/script";
var shootingStarBearish = {
  name: "Shooting Star - Bearish",
  shortName: "Shooting Star - Bear",
  direction: "bearish",
  labelText: "SS",
  candles: 1,
  needsTrend: true,
  tooltip: "Shooting Star\nIn a rising trend, a small body at the bottom of the range with a long upper shadow and little or no lower shadow. A possible bearish reversal.",
  // if C_SmallBody and C_Body > 0 and C_BodyHi < hl2 and C_UpShadow >= C_Factor * C_Body and not C_HasDnShadow
  //   if C_UpTrend
  detect: (c, t) => c.smallBody.and(c.body.gt(0)).and(c.bodyHi.lt(hl24)).and(c.upShadow.gte(c.body.mul(C_FACTOR))).and(c.hasDnShadow.not()).and(t.upTrend)
};

// src/candlestick-port/patterns/spinning-top-black.ts
var C_SPINNING_TOP_BLACK_PERCENT = 34;
var spinningTopBlack = {
  name: "Spinning Top Black",
  shortName: "Spinning Top Black",
  direction: "neutral",
  labelText: "STB",
  candles: 1,
  needsTrend: false,
  tooltip: "Spinning Top Black\nA small red body with upper and lower shadows longer than the body. Neither buyers nor sellers are in control.",
  // C_IsSpinningTop = C_DnShadow >= C_Range / 100 * C_SpinningTopBlackPercent
  //   and C_UpShadow >= C_Range / 100 * C_SpinningTopBlackPercent and not C_IsDojiBody
  // C_SpinningTopBlack = C_IsSpinningTop and C_BlackBody
  detect: (c) => {
    const isSpinningTop = c.dnShadow.gte(c.range.div(100).mul(C_SPINNING_TOP_BLACK_PERCENT)).and(c.upShadow.gte(c.range.div(100).mul(C_SPINNING_TOP_BLACK_PERCENT))).and(c.isDojiBody.not());
    return isSpinningTop.and(c.blackBody);
  }
};

// src/candlestick-port/patterns/spinning-top-white.ts
var C_SPINNING_TOP_WHITE_PERCENT = 34;
var spinningTopWhite = {
  name: "Spinning Top White",
  shortName: "Spinning Top White",
  direction: "neutral",
  labelText: "STW",
  candles: 1,
  needsTrend: false,
  tooltip: "Spinning Top White\nA small green body with upper and lower shadows longer than the body. Neither buyers nor sellers are in control.",
  // C_IsSpinningTopWhite = C_DnShadow >= C_Range / 100 * C_SpinningTopWhitePercent
  //   and C_UpShadow >= C_Range / 100 * C_SpinningTopWhitePercent and not C_IsDojiBody
  // C_SpinningTopWhite = C_IsSpinningTopWhite and C_WhiteBody
  detect: (c) => {
    const isSpinningTopWhite = c.dnShadow.gte(c.range.div(100).mul(C_SPINNING_TOP_WHITE_PERCENT)).and(c.upShadow.gte(c.range.div(100).mul(C_SPINNING_TOP_WHITE_PERCENT))).and(c.isDojiBody.not());
    return isSpinningTopWhite.and(c.whiteBody);
  }
};

// src/candlestick-port/patterns/three-black-crows-bearish.ts
import { close as close9, open as open9 } from "oakscriptjs/script";
var C_3BCRW_SHADOW_PERCENT = 5;
var threeBlackCrowsBearish = {
  name: "Three Black Crows - Bearish",
  shortName: "Three Black Crows - Bear",
  direction: "bearish",
  labelText: "3BC",
  candles: 3,
  needsTrend: false,
  tooltip: "Three Black Crows\nAfter a rise, three long red candles in a row, each opening inside the previous body and closing near its low. A possible bearish reversal.",
  // C_3BCrw_HaveNotDnShadow = C_Range * C_3BCrw_ShadowPercent / 100 > C_DnShadow
  // if C_LongBody and C_LongBody[1] and C_LongBody[2]
  //   if C_BlackBody and C_BlackBody[1] and C_BlackBody[2]
  //     C_ThreeBlackCrowsBearish := close < close[1] and close[1] < close[2]
  //       and open > close[1] and open < open[1] and open[1] > close[2] and open[1] < open[2]
  //       and C_3BCrw_HaveNotDnShadow and C_3BCrw_HaveNotDnShadow[1] and C_3BCrw_HaveNotDnShadow[2]
  detect: (c) => {
    const haveNotDnShadow = c.range.mul(C_3BCRW_SHADOW_PERCENT / 100).gt(c.dnShadow);
    return c.longBody.and(c.longBody.offset(1)).and(c.longBody.offset(2)).and(c.blackBody).and(c.blackBody.offset(1)).and(c.blackBody.offset(2)).and(close9.lt(close9.offset(1))).and(close9.offset(1).lt(close9.offset(2))).and(open9.gt(close9.offset(1))).and(open9.lt(open9.offset(1))).and(open9.offset(1).gt(close9.offset(2))).and(open9.offset(1).lt(open9.offset(2))).and(haveNotDnShadow).and(haveNotDnShadow.offset(1)).and(haveNotDnShadow.offset(2));
  }
};

// src/candlestick-port/patterns/three-white-soldiers-bullish.ts
import { close as close10, open as open10 } from "oakscriptjs/script";
var C_3WSLD_SHADOW_PERCENT = 5;
var threeWhiteSoldiersBullish = {
  name: "Three White Soldiers - Bullish",
  shortName: "Three White Soldiers - Bull",
  direction: "bullish",
  labelText: "3WS",
  candles: 3,
  needsTrend: false,
  tooltip: "Three White Soldiers\nAfter a fall, three long green candles in a row, each opening inside the previous body and closing near its high. A possible bullish reversal.",
  // C_3WSld_HaveNotUpShadow = C_Range * C_3WSld_ShadowPercent / 100 > C_UpShadow
  // if C_LongBody and C_LongBody[1] and C_LongBody[2]
  //   if C_WhiteBody and C_WhiteBody[1] and C_WhiteBody[2]
  //     C_ThreeWhiteSoldiersBullish := close > close[1] and close[1] > close[2]
  //       and open < close[1] and open > open[1] and open[1] < close[2] and open[1] > open[2]
  //       and C_3WSld_HaveNotUpShadow and C_3WSld_HaveNotUpShadow[1] and C_3WSld_HaveNotUpShadow[2]
  detect: (c) => {
    const haveNotUpShadow = c.range.mul(C_3WSLD_SHADOW_PERCENT / 100).gt(c.upShadow);
    return c.longBody.and(c.longBody.offset(1)).and(c.longBody.offset(2)).and(c.whiteBody).and(c.whiteBody.offset(1)).and(c.whiteBody.offset(2)).and(close10.gt(close10.offset(1))).and(close10.offset(1).gt(close10.offset(2))).and(open10.lt(close10.offset(1))).and(open10.gt(open10.offset(1))).and(open10.offset(1).lt(close10.offset(2))).and(open10.offset(1).gt(open10.offset(2))).and(haveNotUpShadow).and(haveNotUpShadow.offset(1)).and(haveNotUpShadow.offset(2));
  }
};

// src/candlestick-port/patterns/tri-star-bearish.ts
var triStarBearish = {
  name: "Tri-Star - Bearish",
  shortName: "Tri-Star - Bear",
  direction: "bearish",
  labelText: "3S",
  candles: 3,
  needsTrend: true,
  tooltip: "Tri-Star\nThree dojis in a row at the top of a rising trend, the middle one above the other two. A rare sign of a possible top.",
  // C_3Dojis = C_Doji[2] and C_Doji[1] and C_Doji
  // C_BodyGapUp = C_BodyHi[1] < C_BodyLo
  // C_BodyGapDn = C_BodyLo[1] > C_BodyHi
  // C_TriStarBearish = C_3Dojis and C_UpTrend[2] and C_BodyGapUp[1] and C_BodyGapDn
  detect: (c, t) => {
    const bodyGapUp = c.bodyHi.offset(1).lt(c.bodyLo);
    const bodyGapDn = c.bodyLo.offset(1).gt(c.bodyHi);
    return c.doji.offset(2).and(c.doji.offset(1)).and(c.doji).and(t.upTrend.offset(2)).and(bodyGapUp.offset(1)).and(bodyGapDn);
  }
};

// src/candlestick-port/patterns/tri-star-bullish.ts
var triStarBullish = {
  name: "Tri-Star - Bullish",
  shortName: "Tri-Star - Bull",
  direction: "bullish",
  labelText: "3S",
  candles: 3,
  needsTrend: true,
  tooltip: "Tri-Star\nThree dojis in a row at the bottom of a falling trend, the middle one below the other two. A rare sign of a possible bottom.",
  // C_3DojisBullish = C_Doji[2] and C_Doji[1] and C_Doji
  // C_BodyGapUpBullish = C_BodyHi[1] < C_BodyLo
  // C_BodyGapDnBullish = C_BodyLo[1] > C_BodyHi
  // C_TriStarBullish = C_3DojisBullish and C_DownTrend[2] and C_BodyGapDnBullish[1] and C_BodyGapUpBullish
  detect: (c, t) => {
    const bodyGapUp = c.bodyHi.offset(1).lt(c.bodyLo);
    const bodyGapDn = c.bodyLo.offset(1).gt(c.bodyHi);
    return c.doji.offset(2).and(c.doji.offset(1)).and(c.doji).and(t.downTrend.offset(2)).and(bodyGapDn.offset(1)).and(bodyGapUp);
  }
};

// src/candlestick-port/patterns/tweezer-bottom-bullish.ts
import { low as low16, math as math3 } from "oakscriptjs/script";
var tweezerBottomBullish = {
  name: "Tweezer Bottom - Bullish",
  shortName: "Tweezer Bottom - Bull",
  direction: "bullish",
  labelText: "TB",
  candles: 2,
  needsTrend: true,
  tooltip: "Tweezer Bottom\nTwo candles in a falling trend with the same or almost the same low, a red one then a green one. The repeated low suggests support: a possible bullish reversal.",
  // if C_DownTrend[1] and (not C_IsDojiBody or (C_HasUpShadow and C_HasDnShadow))
  //    and math.abs(low-low[1]) <= C_BodyAvg*0.05 and C_BlackBody[1] and C_WhiteBody and C_LongBody[1]
  detect: (c, t) => t.downTrend.offset(1).and(c.isDojiBody.not().or(c.hasUpShadow.and(c.hasDnShadow))).and(math3.abs(low16.sub(low16.offset(1))).lte(c.bodyAvg.mul(0.05))).and(c.blackBody.offset(1)).and(c.whiteBody).and(c.longBody.offset(1))
};

// src/candlestick-port/patterns/tweezer-top-bearish.ts
import { high as high15, math as math4 } from "oakscriptjs/script";
var tweezerTopBearish = {
  name: "Tweezer Top - Bearish",
  shortName: "Tweezer Top - Bear",
  direction: "bearish",
  labelText: "TT",
  candles: 2,
  needsTrend: true,
  tooltip: "Tweezer Top\nTwo candles in a rising trend with the same or almost the same high, a green one then a red one. The repeated high suggests resistance: a possible bearish reversal.",
  // if C_UpTrend[1] and (not C_IsDojiBody or (C_HasUpShadow and C_HasDnShadow))
  //    and math.abs(high-high[1]) <= C_BodyAvg*0.05 and C_WhiteBody[1] and C_BlackBody and C_LongBody[1]
  detect: (c, t) => t.upTrend.offset(1).and(c.isDojiBody.not().or(c.hasUpShadow.and(c.hasDnShadow))).and(math4.abs(high15.sub(high15.offset(1))).lte(c.bodyAvg.mul(0.05))).and(c.whiteBody.offset(1)).and(c.blackBody).and(c.longBody.offset(1))
};

// src/candlestick-port/patterns/upside-tasuki-gap-bullish.ts
var upsideTasukiGapBullish = {
  name: "Upside Tasuki Gap - Bullish",
  shortName: "Upside Tasuki Gap - Bull",
  direction: "bullish",
  labelText: "UTG",
  candles: 3,
  needsTrend: true,
  tooltip: "Upside Tasuki Gap\nContinuation in a rising trend: a green candle, a second green candle that gaps up, then a red candle that opens inside the second body and closes inside the gap without filling it.",
  // if C_LongBody[2] and C_SmallBody[1] and C_UpTrend and C_WhiteBody[2]
  //    and C_BodyLo[1] > C_BodyHi[2] and C_WhiteBody[1] and C_BlackBody
  //    and C_BodyLo >= C_BodyHi[2] and C_BodyLo <= C_BodyLo[1]
  detect: (c, t) => c.longBody.offset(2).and(c.smallBody.offset(1)).and(t.upTrend).and(c.whiteBody.offset(2)).and(c.bodyLo.offset(1).gt(c.bodyHi.offset(2))).and(c.whiteBody.offset(1)).and(c.blackBody).and(c.bodyLo.gte(c.bodyHi.offset(2))).and(c.bodyLo.lte(c.bodyLo.offset(1)))
};

// src/candlestick-port/registry.ts
var ALL_PATTERNS = [
  abandonedBabyBearish,
  abandonedBabyBullish,
  darkCloudCoverBearish,
  doji,
  dojiStarBearish,
  dojiStarBullish,
  downsideTasukiGapBearish,
  dragonflyDojiBullish,
  engulfingBearish,
  engulfingBullish,
  eveningDojiStarBearish,
  eveningStarBearish,
  fallingThreeMethodsBearish,
  fallingWindowBearish,
  gravestoneDojiBearish,
  hammerBullish,
  hangingManBearish,
  haramiBearish,
  haramiBullish,
  haramiCrossBearish,
  haramiCrossBullish,
  invertedHammerBullish,
  kickingBearish,
  kickingBullish,
  longLowerShadowBullish,
  longUpperShadowBearish,
  marubozuBlackBearish,
  marubozuWhiteBullish,
  morningDojiStarBullish,
  morningStarBullish,
  onNeckBearish,
  piercingBullish,
  risingThreeMethodsBullish,
  risingWindowBullish,
  shootingStarBearish,
  spinningTopBlack,
  spinningTopWhite,
  threeBlackCrowsBearish,
  threeWhiteSoldiersBullish,
  triStarBearish,
  triStarBullish,
  tweezerBottomBullish,
  tweezerTopBearish,
  upsideTasukiGapBullish
];
function getPattern(name) {
  return ALL_PATTERNS.find((p) => p.name === name);
}

// src/candlestick-port/all-patterns.ts
import { indicator as indicator2, alertcondition as alertcondition2, plotshape as plotshape2, input as input3, color as color2 } from "oakscriptjs/script";
var FAMILY_DEFAULTS = [
  ["Abandoned Baby", true],
  ["Dark Cloud Cover", false],
  ["Doji", true],
  ["Doji Star", false],
  ["Downside Tasuki Gap", false],
  ["Dragonfly Doji", true],
  ["Engulfing", true],
  ["Evening Doji Star", false],
  ["Evening Star", false],
  ["Falling Three Methods", false],
  ["Falling Window", false],
  ["Gravestone Doji", false],
  ["Hammer", true],
  ["Hanging Man", false],
  ["Harami Cross", false],
  ["Harami", false],
  ["Inverted Hammer", false],
  ["Kicking", false],
  ["Long Lower Shadow", false],
  ["Long Upper Shadow", false],
  ["Marubozu Black", false],
  ["Marubozu White", false],
  ["Morning Doji Star", false],
  ["Morning Star", false],
  ["On Neck", false],
  ["Piercing", false],
  ["Rising Three Methods", false],
  ["Rising Window", false],
  ["Shooting Star", false],
  ["Spinning Top Black", false],
  ["Spinning Top White", false],
  ["Three Black Crows", false],
  ["Three White Soldiers", false],
  ["Tri-Star", false],
  ["Tweezer Bottom", false],
  ["Tweezer Top", false],
  ["Upside Tasuki Gap", false]
];
var PATTERN_ORDER = [
  "On Neck - Bearish",
  "Rising Window - Bullish",
  "Falling Window - Bearish",
  "Falling Three Methods - Bearish",
  "Rising Three Methods - Bullish",
  "Tweezer Top - Bearish",
  "Tweezer Bottom - Bullish",
  "Dark Cloud Cover - Bearish",
  "Downside Tasuki Gap - Bearish",
  "Upside Tasuki Gap - Bullish",
  "Evening Doji Star - Bearish",
  "Doji Star - Bearish",
  "Doji Star - Bullish",
  "Morning Doji Star - Bullish",
  "Piercing - Bullish",
  "Hammer - Bullish",
  "Hanging Man - Bearish",
  "Shooting Star - Bearish",
  "Inverted Hammer - Bullish",
  "Morning Star - Bullish",
  "Evening Star - Bearish",
  "Marubozu White - Bullish",
  "Marubozu Black - Bearish",
  "Doji",
  "Gravestone Doji - Bearish",
  "Dragonfly Doji - Bullish",
  "Harami Cross - Bullish",
  "Harami Cross - Bearish",
  "Harami - Bullish",
  "Harami - Bearish",
  "Long Lower Shadow - Bullish",
  "Long Upper Shadow - Bearish",
  "Spinning Top White",
  "Spinning Top Black",
  "Three White Soldiers - Bullish",
  "Three Black Crows - Bearish",
  "Engulfing - Bullish",
  "Engulfing - Bearish",
  "Abandoned Baby - Bullish",
  "Abandoned Baby - Bearish",
  "Tri-Star - Bullish",
  "Tri-Star - Bearish",
  "Kicking - Bullish",
  "Kicking - Bearish"
];
var PATTERNS = PATTERN_ORDER.map((name) => {
  const def = getPattern(name);
  if (!def)
    throw new Error(`candlestick-port: unknown pattern ${name}`);
  return def;
});
function familyOf(def) {
  return def.name.replace(/ - (Bullish|Bearish)$/, "");
}
var LABEL_STYLE = {
  bullish: { style: "labelup", location: "belowbar" },
  bearish: { style: "labeldown", location: "abovebar" },
  neutral: { style: "labelup", location: "belowbar" }
};
var COLLECTION_TOOLTIP = "All Candlestick Patterns\n";
function allPatternsScript() {
  indicator2("*All Candlestick Patterns*", { shorttitle: "All Patterns", overlay: true });
  const trend = trendInputs();
  const props = candleProps();
  const labelColors = {
    bullish: input3.color(color2.blue, "Label Color Bullish"),
    bearish: input3.color(color2.red, "Label Color Bearish"),
    neutral: input3.color(color2.gray, "Label Color Neutral")
  };
  const candleType = input3.string("Both", "Pattern Type", {
    options: ["Bullish", "Bearish", "Both"]
  });
  const toggles = /* @__PURE__ */ new Map();
  for (const [family, defval] of FAMILY_DEFAULTS) {
    toggles.set(family, input3.bool(defval, family));
  }
  for (const def of PATTERNS) {
    const cond = def.detect(props, trend);
    const title = def.name.replace(" - ", " \u2013 ");
    alertcondition2(cond, title, `New ${title} pattern detected`);
    if (!toggles.get(familyOf(def)))
      continue;
    if (def.direction === "bullish" && candleType === "Bearish")
      continue;
    if (def.direction === "bearish" && candleType === "Bullish")
      continue;
    const s = LABEL_STYLE[def.direction];
    plotshape2(cond, def.name, {
      style: s.style,
      location: s.location,
      color: labelColors[def.direction],
      text: def.labelText,
      textcolor: color2.white,
      tooltip: def.tooltip
    });
    if (def.name === "Kicking - Bearish") {
      plotshape2(cond, "All Candlestick Patterns", {
        style: "labelup",
        location: "belowbar",
        color: labelColors.neutral,
        text: "Collection",
        textcolor: color2.white,
        tooltip: COLLECTION_TOOLTIP
      });
    }
  }
}

// src/candlestick-port/adapter.ts
function convert(run) {
  const r = run.result;
  return { ...r, markers: r.markers ?? [], bgColors: r.bgColors ?? [], barColors: r.barColors ?? [] };
}
var PROBE_BARS = [
  { time: 1, open: 10, high: 12, low: 9, close: 11, volume: 100 },
  { time: 2, open: 11, high: 13, low: 10, close: 12, volume: 100 }
];
function buildIndicator(body, shortName) {
  const probe = executeScript(body, PROBE_BARS, {});
  return {
    metadata: {
      title: probe.metadata.title,
      shortTitle: probe.metadata.shortTitle ?? shortName,
      overlay: probe.metadata.overlay
    },
    inputConfig: probe.inputConfig,
    plotConfig: probe.plotConfig,
    defaultInputs: probe.defaultInputs,
    alertConditions: probe.alertConfig,
    calculate: (bars, inputs = {}, chart) => convert(executeScript(body, bars, inputs, chart)),
    createRun: (inputs = {}, chart = {}) => {
      const run = createScriptRun(body, inputs, chart);
      return {
        update(bars, next) {
          const u = run.update(bars, next);
          return Object.assign(convert(u), { from: u.from });
        },
        get fullRunReason() {
          return run.fullRunReason;
        }
      };
    }
  };
}
var PATTERN_META = [
  { id: "abandoned-baby-bearish", exportName: "AbandonedBabyBearish" },
  { id: "abandoned-baby-bullish", exportName: "AbandonedBabyBullish" },
  { id: "dark-cloud-cover", exportName: "DarkCloudCover" },
  { id: "doji", exportName: "Doji" },
  { id: "doji-star-bearish", exportName: "DojiStarBearish" },
  { id: "doji-star-bullish", exportName: "DojiStarBullish" },
  { id: "downside-tasuki-gap", exportName: "DownsideTasukiGap" },
  { id: "dragonfly-doji", exportName: "DragonflyDoji" },
  { id: "engulfing-bearish", exportName: "EngulfingBearish" },
  { id: "engulfing-bullish", exportName: "EngulfingBullish" },
  { id: "evening-doji-star", exportName: "EveningDojiStar" },
  { id: "evening-star", exportName: "EveningStar" },
  { id: "falling-three-methods", exportName: "FallingThreeMethods" },
  { id: "falling-window", exportName: "FallingWindow" },
  { id: "gravestone-doji", exportName: "GravestoneDoji" },
  { id: "hammer", exportName: "Hammer" },
  { id: "hanging-man", exportName: "HangingMan" },
  { id: "harami-bearish", exportName: "HaramiBearish" },
  { id: "harami-bullish", exportName: "HaramiBullish" },
  { id: "harami-cross-bearish", exportName: "HaramiCrossBearish" },
  { id: "harami-cross-bullish", exportName: "HaramiCrossBullish" },
  { id: "inverted-hammer", exportName: "InvertedHammer" },
  { id: "kicking-bearish", exportName: "KickingBearish" },
  { id: "kicking-bullish", exportName: "KickingBullish" },
  { id: "long-lower-shadow", exportName: "LongLowerShadow" },
  { id: "long-upper-shadow", exportName: "LongUpperShadow" },
  { id: "marubozu-black", exportName: "MarubozuBlack" },
  { id: "marubozu-white", exportName: "MarubozuWhite" },
  { id: "morning-doji-star", exportName: "MorningDojiStar" },
  { id: "morning-star", exportName: "MorningStar" },
  { id: "on-neck", exportName: "OnNeck" },
  { id: "piercing", exportName: "Piercing" },
  { id: "rising-three-methods", exportName: "RisingThreeMethods" },
  { id: "rising-window", exportName: "RisingWindow" },
  { id: "shooting-star", exportName: "ShootingStar" },
  { id: "spinning-top-black", exportName: "SpinningTopBlack" },
  { id: "spinning-top-white", exportName: "SpinningTopWhite" },
  { id: "three-black-crows", exportName: "ThreeBlackCrows" },
  { id: "three-white-soldiers", exportName: "ThreeWhiteSoldiers" },
  { id: "tri-star-bearish", exportName: "TriStarBearish" },
  { id: "tri-star-bullish", exportName: "TriStarBullish" },
  { id: "tweezer-bottom", exportName: "TweezerBottom" },
  { id: "tweezer-top", exportName: "TweezerTop" },
  { id: "upside-tasuki-gap", exportName: "UpsideTasukiGap" }
];
if (PATTERN_META.length !== ALL_PATTERNS.length) {
  throw new Error(
    `candlestick-port: PATTERN_META (${PATTERN_META.length}) and ALL_PATTERNS (${ALL_PATTERNS.length}) are out of sync`
  );
}
var candlestickPortIndicators = {};
var candlestickPortEntries = ALL_PATTERNS.map((def, i) => {
  const meta = PATTERN_META[i];
  const indicator3 = buildIndicator(() => patternScript(def), def.shortName);
  candlestickPortIndicators[meta.id] = indicator3;
  return { id: meta.id, exportName: meta.exportName, indicator: indicator3 };
});
var candlestickPortAllPatterns = {
  id: "all-patterns",
  exportName: "AllPatterns",
  indicator: buildIndicator(allPatternsScript, "All Patterns")
};
export {
  candlestickPortAllPatterns,
  candlestickPortEntries,
  candlestickPortIndicators
};
