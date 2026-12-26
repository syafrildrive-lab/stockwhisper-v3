import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  backgroundColorOf,
  currencyOf,
  foregroundColorOf,
  lastBarConfirmedOf,
  mintickOf,
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/smart-trader-episode-06-isotropic-trend-lines.ts
import {
  ta,
  str,
  math,
  color,
  line,
  label,
  box,
  linefill,
  table,
  timeframe,
  Series,
  resetDrawings,
  setDrawingBar,
  drawingOutputs,
  varDrawing
} from "oakscriptjs";
var I18N_EN = {
  lbl_period: "period",
  lbl_trend: "trend",
  lbl_agreement: "agreement",
  dir_up: "UP",
  dir_dn: "DN",
  dir_rng: "RNG",
  st_bo_up: "Breakout Up",
  st_bo_dn: "Breakout Down",
  st_rt_up_broke_at: "Retest Up \xB7 broke at",
  st_rt_dn_broke_at: "Retest Down \xB7 broke at",
  st_inside: "Inside channel",
  st_inside_dir_ch: "Inside \xB7 direction changed",
  st_inside_fail_up: "Inside \xB7 failed breakout up",
  st_inside_fail_dn: "Inside \xB7 failed breakout down",
  conn_at: "at",
  conn_gap: "(gap)",
  conn_retested: "\xB7 retested",
  conn_now: "now",
  dist_above_ceiling: "% above ceiling",
  dist_below_floor: "% below floor",
  dist_from_floor: "% from floor",
  dist_to_ceiling: "% to ceiling",
  tip_header: "ST-EP06 \u2014 Smart Trader, Episode 06: Isotropic Trend Lines.\n\nMulti-scale trend channels in \u03C3-normalized coordinate space (ICS). Header price is always live close (Live Exception). All other values anchor at the bar chosen via Calculation Bar \u2014 [0] in Live Bar mode, [1] in Close Bar mode.",
  tip_period: "Block periods for the 6-scale parallel analysis.\n\nEach scale partitions history into blocks and reduces each to a log-midpoint geometric mean.\n\nThe '19' column = primary engine (uses your Period input). Others use fixed periods for cross-scale consensus.",
  tip_trend: "Per-scale trend direction from the longest monotonic segment of block geometric means.\n\n\u25B2 UP \xB7 \u25BC DN \xB7 \u25C8 RNG\n\nRNG = absolute ICS angle within \xB1Range Threshold. Angle is arctan of \u03C3-normalized slope, comparable across markets.",
  tip_agreement: "Cross-scale consensus.\n\nHow many of the 6 scales agree on direction, shown with the primary channel Ch\u25B2 (ceiling) and Ch\u25BC (floor).\n\n5/6 or 6/6 = structural trend visible at every temporal resolution.",
  tip_narrative: "Breakout / Retest narrative (primary engine, scale 19).\n\nOne-line state + distance summary:\n\n\u2022 Inside \u2014 % from floor \xB7 % to ceiling (sums to 100%)\n\u2022 Breakout Up/Down \u2014 price exited channel, shown with breakout price and % beyond the boundary\n\u2022 Retest \u2014 after moving \u22651\u03C3 from the boundary, price returned to test it\n\n\u2713 = confirmed (retested and bounced \u22651\u03C3).\n(gap) = price crossed the entire channel in one move.\n\nAll distances are % of channel width (scale-invariant). \u03C3 thresholds are dynamic (Yang-Zhang).",
  lbl_close: "Close",
  lbl_ceiling: "Ceiling",
  lbl_floor: "Floor",
  lbl_ext: "Extension",
  lbl_trend_tip: "Trend",
  lbl_angle: "Angle",
  lbl_blocks: "Blocks",
  alert_warn: "Alerts require Calculation Bar = Live Bar",
  alert_warn_tip: "Alerts are currently enabled but Calculation Bar is set to Close Bar.\n\nClose Bar mode anchors computations at the last closed bar, which is semantically incompatible with live alerts. To fire alerts without lag, open indicator settings and change Calculation Bar to Live Bar.\n\nUntil then, all alertconditions are suppressed."
};
var I18N = {
  English: I18N_EN,
  "T\xFCrk\xE7e": {
    lbl_period: "Periyot",
    lbl_trend: "Trend",
    lbl_agreement: "Uyum",
    dir_up: "Y\xDCK",
    dir_dn: "D\xDC\u015E",
    dir_rng: "YTY",
    st_bo_up: "Yukar\u0131 K\u0131r\u0131l\u0131m",
    st_bo_dn: "A\u015Fa\u011F\u0131 K\u0131r\u0131l\u0131m",
    st_rt_up_broke_at: "Yukar\u0131 retest \xB7 k\u0131r\u0131l\u0131m",
    st_rt_dn_broke_at: "A\u015Fa\u011F\u0131 retest \xB7 k\u0131r\u0131l\u0131m",
    st_inside: "Kanal i\xE7inde",
    st_inside_dir_ch: "Kanal i\xE7inde \xB7 y\xF6n de\u011Fi\u015Fti",
    st_inside_fail_up: "Kanal i\xE7inde \xB7 ba\u015Far\u0131s\u0131z yukar\u0131 k\u0131r\u0131l\u0131m",
    st_inside_fail_dn: "Kanal i\xE7inde \xB7 ba\u015Far\u0131s\u0131z a\u015Fa\u011F\u0131 k\u0131r\u0131l\u0131m",
    conn_at: "@",
    conn_gap: "(s\u0131\xE7rama)",
    conn_retested: "\xB7 yeniden test",
    conn_now: "\u015Fimdi",
    dist_above_ceiling: "% tavan \xFCst\xFC",
    dist_below_floor: "% taban alt\u0131",
    dist_from_floor: "% tabandan",
    dist_to_ceiling: "% tavana",
    tip_header: "ST-EP06 \u2014 Smart Trader, 6. B\xF6l\xFCm: \u0130zotropik Trend \xC7izgileri.\n\n\u03C3 ile normalize edilmi\u015F koordinat uzay\u0131nda (ICS) \xE7oklu \xF6l\xE7ek trend kanallar\u0131. Ba\u015Fl\u0131k fiyat\u0131 her zaman canl\u0131 kapan\u0131\u015Ft\u0131r (Live Exception). Di\u011Fer t\xFCm de\u011Ferler Calculation Bar ile se\xE7ilen bara sabitlenir \u2014 Live Bar modunda [0], Close Bar modunda [1].",
    tip_period: "6 \xF6l\xE7ekli paralel analiz i\xE7in blok periyotlar\u0131.\n\nHer \xF6l\xE7ek ge\xE7mi\u015Fi bloklara b\xF6ler ve her blo\u011Fu log-orta nokta geometrik ortalamas\u0131na indirir.\n\n'19' s\xFCtunu = birincil motor (Periyot girdinizi kullan\u0131r). Di\u011Ferleri \xF6l\xE7ekler aras\u0131 uzla\u015F\u0131 i\xE7in sabit periyotlar kullan\u0131r.",
    tip_trend: "Blok geometrik ortalamalar\u0131n\u0131n en uzun monoton segmentinden \xF6l\xE7ek ba\u015F\u0131na trend y\xF6n\xFC.\n\n\u25B2 Y\xDCK \xB7 \u25BC D\xDC\u015E \xB7 \u25C8 YTY\n\nYTY = \xB1Aral\u0131k E\u015Fi\u011Fi i\xE7inde mutlak ICS a\xE7\u0131s\u0131. A\xE7\u0131, \u03C3-normalize e\u011Fimin arctan'\u0131d\u0131r ve piyasalar aras\u0131nda kar\u015F\u0131la\u015Ft\u0131r\u0131labilirdir.",
    tip_agreement: "\xD6l\xE7ekler aras\u0131 uzla\u015F\u0131.\n\n6 \xF6l\xE7ekten ka\xE7\u0131n\u0131n y\xF6n \xFCzerinde anla\u015Ft\u0131\u011F\u0131, birincil kanal \u25B2 (tavan) ve \u25BC (taban) ile g\xF6sterilir.\n\n5/6 veya 6/6 = her zaman \xE7\xF6z\xFCn\xFCrl\xFC\u011F\xFCnde g\xF6r\xFCnen yap\u0131sal trend.",
    tip_narrative: "K\u0131r\u0131l\u0131m / Retest anlat\u0131m\u0131 (birincil motor, \xF6l\xE7ek 19).\n\nTek sat\u0131rl\u0131k durum + mesafe \xF6zeti:\n\n\u2022 Kanal i\xE7inde \u2014 % tabandan \xB7 % tavana (toplam\u0131 100%)\n\u2022 Yukar\u0131/A\u015Fa\u011F\u0131 K\u0131r\u0131l\u0131m \u2014 fiyat kanaldan \xE7\u0131kt\u0131, k\u0131r\u0131l\u0131m fiyat\u0131 ve s\u0131n\u0131r\u0131n \xF6tesindeki % ile g\xF6sterilir\n\u2022 Retest \u2014 s\u0131n\u0131rdan \u22651\u03C3 uzakla\u015Ft\u0131ktan sonra fiyat geri d\xF6n\xFCp s\u0131n\u0131r\u0131 test etti\n\n\u2713 = onayl\u0131 (retest edildi ve \u22651\u03C3 geri d\xF6nd\xFC).\n(s\u0131\xE7rama) = fiyat tek hamlede t\xFCm kanal\u0131 a\u015Ft\u0131.\n\nT\xFCm mesafeler kanal geni\u015Fli\u011Finin %'sidir (\xF6l\xE7ekten ba\u011F\u0131ms\u0131z). \u03C3 e\u015Fikleri dinamiktir (Yang-Zhang).",
    lbl_close: "Kapan\u0131\u015F",
    lbl_ceiling: "Tavan",
    lbl_floor: "Taban",
    lbl_ext: "Uzan\u0131m",
    lbl_trend_tip: "Trend",
    lbl_angle: "A\xE7\u0131",
    lbl_blocks: "Blok",
    alert_warn: "Alarmlar i\xE7in Calculation Bar = Live Bar olmal\u0131",
    alert_warn_tip: "Alarmlar \u015Fu anda etkin ancak Calculation Bar = Close Bar.\n\nClose Bar modu hesaplamalar\u0131 son kapanan bara sabitler ve bu, canl\u0131 alarmlarla anlamsal olarak ba\u011Fda\u015Fmaz. Alarmlar\u0131 gecikmesiz tetiklemek i\xE7in g\xF6sterge ayarlar\u0131n\u0131 a\xE7\u0131p Calculation Bar de\u011Ferini Live Bar olarak de\u011Fi\u015Ftir.\n\nO zamana kadar t\xFCm alertcondition'lar bast\u0131r\u0131l\u0131r."
  },
  "\u0627\u0644\u0639\u0631\u0628\u064A\u0629": {
    lbl_period: "\u0641\u062A\u0631\u0629",
    lbl_trend: "\u0627\u062A\u062C\u0627\u0647",
    lbl_agreement: "\u062A\u0648\u0627\u0641\u0642",
    dir_up: "\u0635\u0639\u0648\u062F",
    dir_dn: "\u0647\u0628\u0648\u0637",
    dir_rng: "\u0639\u0631\u0636\u064A",
    st_bo_up: "\u0627\u062E\u062A\u0631\u0627\u0642 \u0635\u0627\u0639\u062F",
    st_bo_dn: "\u0627\u062E\u062A\u0631\u0627\u0642 \u0647\u0627\u0628\u0637",
    st_rt_up_broke_at: "\u0627\u062E\u062A\u0628\u0627\u0631 \u0635\u0627\u0639\u062F \xB7 \u0627\u062E\u062A\u0631\u0627\u0642",
    st_rt_dn_broke_at: "\u0627\u062E\u062A\u0628\u0627\u0631 \u0647\u0627\u0628\u0637 \xB7 \u0627\u062E\u062A\u0631\u0627\u0642",
    st_inside: "\u062F\u0627\u062E\u0644 \u0627\u0644\u0642\u0646\u0627\u0629",
    st_inside_dir_ch: "\u062F\u0627\u062E\u0644 \u0627\u0644\u0642\u0646\u0627\u0629 \xB7 \u062A\u063A\u064A\u0651\u0631 \u0627\u0644\u0627\u062A\u062C\u0627\u0647",
    st_inside_fail_up: "\u062F\u0627\u062E\u0644 \u0627\u0644\u0642\u0646\u0627\u0629 \xB7 \u0627\u062E\u062A\u0631\u0627\u0642 \u0635\u0627\u0639\u062F \u0641\u0627\u0634\u0644",
    st_inside_fail_dn: "\u062F\u0627\u062E\u0644 \u0627\u0644\u0642\u0646\u0627\u0629 \xB7 \u0627\u062E\u062A\u0631\u0627\u0642 \u0647\u0627\u0628\u0637 \u0641\u0627\u0634\u0644",
    conn_at: "@",
    conn_gap: "(\u0641\u062C\u0648\u0629)",
    conn_retested: "\xB7 \u0623\u064F\u0639\u064A\u062F \u0627\u062E\u062A\u0628\u0627\u0631\u0647",
    conn_now: "\u0627\u0644\u0622\u0646",
    dist_above_ceiling: "% \u0641\u0648\u0642 \u0627\u0644\u0633\u0642\u0641",
    dist_below_floor: "% \u062A\u062D\u062A \u0627\u0644\u0623\u0631\u0636\u064A\u0629",
    dist_from_floor: "% \u0645\u0646 \u0627\u0644\u0623\u0631\u0636\u064A\u0629",
    dist_to_ceiling: "% \u0625\u0644\u0649 \u0627\u0644\u0633\u0642\u0641",
    tip_header: "ST-EP06 \u2014 Smart Trader\u060C \u0627\u0644\u062D\u0644\u0642\u0629 6: \u062E\u0637\u0648\u0637 \u0627\u0644\u0627\u062A\u062C\u0627\u0647 \u0627\u0644\u0625\u064A\u0632\u0648\u062A\u0631\u0648\u0628\u064A\u0629.\n\n\u0642\u0646\u0648\u0627\u062A \u0627\u062A\u062C\u0627\u0647 \u0645\u062A\u0639\u062F\u062F\u0629 \u0627\u0644\u0645\u0642\u0627\u064A\u064A\u0633 \u0641\u064A \u0641\u0636\u0627\u0621 \u0625\u062D\u062F\u0627\u062B\u064A\u0627\u062A \u0645\u0639\u064A\u0627\u0631\u064A \u03C3 (ICS). \u0633\u0639\u0631 \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u062F\u0627\u0626\u0645\u0627\u064B \u0625\u063A\u0644\u0627\u0642 \u0645\u0628\u0627\u0634\u0631 (Live Exception). \u062C\u0645\u064A\u0639 \u0627\u0644\u0642\u064A\u0645 \u0627\u0644\u0623\u062E\u0631\u0649 \u0645\u0631\u062C\u0639\u0647\u0627 \u0627\u0644\u0634\u0645\u0639\u0629 \u0627\u0644\u0645\u062E\u062A\u0627\u0631\u0629 \u0639\u0628\u0631 Calculation Bar \u2014 [0] \u0641\u064A \u0648\u0636\u0639 Live Bar\u060C [1] \u0641\u064A \u0648\u0636\u0639 Close Bar.",
    tip_period: "\u0641\u062A\u0631\u0627\u062A \u0627\u0644\u0643\u062A\u0644 \u0644\u0644\u062A\u062D\u0644\u064A\u0644 \u0627\u0644\u0645\u062A\u0648\u0627\u0632\u064A \u0639\u0644\u0649 6 \u0645\u0642\u0627\u064A\u064A\u0633.\n\n\u0643\u0644 \u0645\u0642\u064A\u0627\u0633 \u064A\u0642\u0633\u0645 \u0627\u0644\u062A\u0627\u0631\u064A\u062E \u0625\u0644\u0649 \u0643\u062A\u0644 \u0648\u064A\u062E\u062A\u0632\u0644 \u0643\u0644 \u0643\u062A\u0644\u0629 \u0625\u0644\u0649 \u0645\u062A\u0648\u0633\u0637 \u0647\u0646\u062F\u0633\u064A \u0644\u0646\u0642\u0637\u0629 \u0645\u0646\u062A\u0635\u0641 \u0627\u0644\u0633\u062C\u0644.\n\n\u0639\u0645\u0648\u062F '19' = \u0627\u0644\u0645\u062D\u0631\u0643 \u0627\u0644\u0623\u0633\u0627\u0633\u064A (\u064A\u0633\u062A\u062E\u062F\u0645 \u0645\u062F\u062E\u0644 \u0627\u0644\u0641\u062A\u0631\u0629 \u0644\u062F\u064A\u0643). \u0627\u0644\u0623\u062E\u0631\u0649 \u062A\u0633\u062A\u062E\u062F\u0645 \u0641\u062A\u0631\u0627\u062A \u062B\u0627\u0628\u062A\u0629 \u0644\u0644\u062A\u0648\u0627\u0641\u0642 \u0628\u064A\u0646 \u0627\u0644\u0645\u0642\u0627\u064A\u064A\u0633.",
    tip_trend: "\u0627\u062A\u062C\u0627\u0647 \u0627\u0644\u062A\u0631\u0646\u062F \u0644\u0643\u0644 \u0645\u0642\u064A\u0627\u0633 \u0645\u0646 \u0623\u0637\u0648\u0644 \u0645\u0642\u0637\u0639 \u0631\u062A\u064A\u0628 \u0644\u0645\u062A\u0648\u0633\u0637\u0627\u062A \u0627\u0644\u0643\u062A\u0644 \u0627\u0644\u0647\u0646\u062F\u0633\u064A\u0629.\n\n\u25B2 \u0635\u0639\u0648\u062F \xB7 \u25BC \u0647\u0628\u0648\u0637 \xB7 \u25C8 \u0639\u0631\u0636\u064A\n\n\u0639\u0631\u0636\u064A = \u0632\u0627\u0648\u064A\u0629 ICS \u0627\u0644\u0645\u0637\u0644\u0642\u0629 \u0636\u0645\u0646 \xB1\u0639\u062A\u0628\u0629 \u0627\u0644\u0646\u0637\u0627\u0642. \u0627\u0644\u0632\u0627\u0648\u064A\u0629 \u0647\u064A \u0623\u0631\u0643\u062A\u0627\u0646 \u0644\u0644\u0645\u064A\u0644 \u0627\u0644\u0645\u0639\u064A\u0627\u0631\u064A \u0628\u0640\u03C3\u060C \u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u0645\u0642\u0627\u0631\u0646\u0629 \u0639\u0628\u0631 \u0627\u0644\u0623\u0633\u0648\u0627\u0642.",
    tip_agreement: "\u0627\u0644\u062A\u0648\u0627\u0641\u0642 \u0628\u064A\u0646 \u0627\u0644\u0645\u0642\u0627\u064A\u064A\u0633.\n\n\u0643\u0645 \u0639\u062F\u062F \u0627\u0644\u0645\u0642\u0627\u064A\u064A\u0633 \u0627\u0644\u0633\u062A\u0629 \u0627\u0644\u0645\u062A\u0641\u0642\u0629 \u0639\u0644\u0649 \u0627\u0644\u0627\u062A\u062C\u0627\u0647\u060C \u0645\u0639\u0631\u0648\u0636\u0627\u064B \u0645\u0639 \u0627\u0644\u0642\u0646\u0627\u0629 \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629 \u25B2 (\u0627\u0644\u0633\u0642\u0641) \u0648\u25BC (\u0627\u0644\u0623\u0631\u0636\u064A\u0629).\n\n5/6 \u0623\u0648 6/6 = \u0627\u062A\u062C\u0627\u0647 \u0647\u064A\u0643\u0644\u064A \u0645\u0631\u0626\u064A \u0641\u064A \u0643\u0644 \u062F\u0642\u0629 \u0632\u0645\u0646\u064A\u0629.",
    tip_narrative: "\u0633\u0631\u062F \u0627\u0644\u0627\u062E\u062A\u0631\u0627\u0642 / \u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0627\u062E\u062A\u0628\u0627\u0631 (\u0627\u0644\u0645\u062D\u0631\u0643 \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u060C \u0645\u0642\u064A\u0627\u0633 19).\n\n\u0633\u0637\u0631 \u0648\u0627\u062D\u062F \u0644\u0644\u062D\u0627\u0644\u0629 + \u0645\u0644\u062E\u0635 \u0627\u0644\u0645\u0633\u0627\u0641\u0629:\n\n\u2022 \u062F\u0627\u062E\u0644 \u0627\u0644\u0642\u0646\u0627\u0629 \u2014 % \u0645\u0646 \u0627\u0644\u0623\u0631\u0636\u064A\u0629 \xB7 % \u0625\u0644\u0649 \u0627\u0644\u0633\u0642\u0641 (\u0627\u0644\u0645\u062C\u0645\u0648\u0639 100%)\n\u2022 \u0627\u062E\u062A\u0631\u0627\u0642 \u0635\u0627\u0639\u062F/\u0647\u0627\u0628\u0637 \u2014 \u0627\u0644\u0633\u0639\u0631 \u062E\u0631\u062C \u0645\u0646 \u0627\u0644\u0642\u0646\u0627\u0629\u060C \u0645\u0639\u0631\u0648\u0636 \u0645\u0639 \u0633\u0639\u0631 \u0627\u0644\u0627\u062E\u062A\u0631\u0627\u0642 \u0648% \u062E\u0627\u0631\u062C \u0627\u0644\u062D\u062F\u0648\u062F\n\u2022 \u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0627\u062E\u062A\u0628\u0627\u0631 \u2014 \u0628\u0639\u062F \u0627\u0644\u062A\u062D\u0631\u0643 \u22651\u03C3 \u0639\u0646 \u0627\u0644\u062D\u062F\u060C \u0639\u0627\u062F \u0627\u0644\u0633\u0639\u0631 \u0644\u064A\u062E\u062A\u0628\u0631\u0647\n\n\u2713 = \u0645\u0624\u0643\u0651\u062F (\u0623\u064F\u0639\u064A\u062F \u0627\u062E\u062A\u0628\u0627\u0631\u0647 \u0648\u0627\u0631\u062A\u062F \u22651\u03C3).\n(\u0641\u062C\u0648\u0629) = \u0627\u0644\u0633\u0639\u0631 \u0639\u0628\u0631 \u0627\u0644\u0642\u0646\u0627\u0629 \u0628\u0627\u0644\u0643\u0627\u0645\u0644 \u0641\u064A \u062D\u0631\u0643\u0629 \u0648\u0627\u062D\u062F\u0629.\n\n\u062C\u0645\u064A\u0639 \u0627\u0644\u0645\u0633\u0627\u0641\u0627\u062A % \u0645\u0646 \u0639\u0631\u0636 \u0627\u0644\u0642\u0646\u0627\u0629 (\u0645\u0633\u062A\u0642\u0644\u0629 \u0639\u0646 \u0627\u0644\u0645\u0642\u064A\u0627\u0633). \u0639\u062A\u0628\u0627\u062A \u03C3 \u062F\u064A\u0646\u0627\u0645\u064A\u0643\u064A\u0629 (\u064A\u0627\u0646\u063A-\u0632\u0627\u0646\u063A).",
    lbl_close: "\u0625\u063A\u0644\u0627\u0642",
    lbl_ceiling: "\u0627\u0644\u0633\u0642\u0641",
    lbl_floor: "\u0627\u0644\u0623\u0631\u0636\u064A\u0629",
    lbl_ext: "\u0627\u0645\u062A\u062F\u0627\u062F",
    lbl_trend_tip: "\u0627\u062A\u062C\u0627\u0647",
    lbl_angle: "\u0632\u0627\u0648\u064A\u0629",
    lbl_blocks: "\u0643\u062A\u0644",
    alert_warn: "\u0627\u0644\u062A\u0646\u0628\u064A\u0647\u0627\u062A \u062A\u062A\u0637\u0644\u0628 Calculation Bar = Live Bar",
    alert_warn_tip: "\u0627\u0644\u062A\u0646\u0628\u064A\u0647\u0627\u062A \u0645\u0641\u0639\u0651\u0644\u0629 \u062D\u0627\u0644\u064A\u0627\u064B \u0644\u0643\u0646 Calculation Bar \u0645\u0639\u064A\u0651\u0646 \u0639\u0644\u0649 Close Bar.\n\n\u0648\u0636\u0639 Close Bar \u064A\u062B\u0628\u0651\u062A \u0627\u0644\u062D\u0633\u0627\u0628\u0627\u062A \u0639\u0644\u0649 \u0622\u062E\u0631 \u0634\u0645\u0639\u0629 \u0645\u063A\u0644\u0642\u0629\u060C \u0648\u0647\u0630\u0627 \u0644\u0627 \u064A\u062A\u0648\u0627\u0641\u0642 \u062F\u0644\u0627\u0644\u064A\u0627\u064B \u0645\u0639 \u0627\u0644\u062A\u0646\u0628\u064A\u0647\u0627\u062A \u0627\u0644\u062D\u064A\u0651\u0629. \u0644\u0625\u0637\u0644\u0627\u0642 \u0627\u0644\u062A\u0646\u0628\u064A\u0647\u0627\u062A \u062F\u0648\u0646 \u062A\u0623\u062E\u064A\u0631\u060C \u0627\u0641\u062A\u062D \u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0645\u0624\u0634\u0631 \u0648\u063A\u064A\u0651\u0631 Calculation Bar \u0625\u0644\u0649 Live Bar.\n\n\u062D\u062A\u0649 \u0630\u0644\u0643 \u0627\u0644\u062D\u064A\u0646\u060C \u062A\u064F\u0643\u062A\u0645 \u062C\u0645\u064A\u0639 alertcondition."
  },
  "\u0420\u0443\u0441\u0441\u043A\u0438\u0439": {
    lbl_period: "\u041F\u0435\u0440\u0438\u043E\u0434",
    lbl_trend: "\u0422\u0440\u0435\u043D\u0434",
    lbl_agreement: "\u0421\u043E\u0433\u043B\u0430\u0441\u0438\u0435",
    dir_up: "\u0420\u041E\u0421\u0422",
    dir_dn: "\u0421\u041F\u0410\u0414",
    dir_rng: "\u0424\u041B\u042D\u0422",
    st_bo_up: "\u041F\u0440\u043E\u0431\u043E\u0439 \u0432\u0432\u0435\u0440\u0445",
    st_bo_dn: "\u041F\u0440\u043E\u0431\u043E\u0439 \u0432\u043D\u0438\u0437",
    st_rt_up_broke_at: "\u0420\u0435\u0442\u0435\u0441\u0442 \u0432\u0432\u0435\u0440\u0445 \xB7 \u043F\u0440\u043E\u0431\u043E\u0439",
    st_rt_dn_broke_at: "\u0420\u0435\u0442\u0435\u0441\u0442 \u0432\u043D\u0438\u0437 \xB7 \u043F\u0440\u043E\u0431\u043E\u0439",
    st_inside: "\u0412\u043D\u0443\u0442\u0440\u0438 \u043A\u0430\u043D\u0430\u043B\u0430",
    st_inside_dir_ch: "\u0412\u043D\u0443\u0442\u0440\u0438 \u043A\u0430\u043D\u0430\u043B\u0430 \xB7 \u0441\u043C\u0435\u043D\u0430 \u043D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u044F",
    st_inside_fail_up: "\u0412\u043D\u0443\u0442\u0440\u0438 \u043A\u0430\u043D\u0430\u043B\u0430 \xB7 \u043D\u0435\u0443\u0434\u0430\u0447\u043D\u044B\u0439 \u043F\u0440\u043E\u0431\u043E\u0439 \u0432\u0432\u0435\u0440\u0445",
    st_inside_fail_dn: "\u0412\u043D\u0443\u0442\u0440\u0438 \u043A\u0430\u043D\u0430\u043B\u0430 \xB7 \u043D\u0435\u0443\u0434\u0430\u0447\u043D\u044B\u0439 \u043F\u0440\u043E\u0431\u043E\u0439 \u0432\u043D\u0438\u0437",
    conn_at: "@",
    conn_gap: "(\u0433\u044D\u043F)",
    conn_retested: "\xB7 \u0440\u0435\u0442\u0435\u0441\u0442",
    conn_now: "\u0441\u0435\u0439\u0447\u0430\u0441",
    dist_above_ceiling: "% \u043D\u0430\u0434 \u043F\u043E\u0442\u043E\u043B\u043A\u043E\u043C",
    dist_below_floor: "% \u043F\u043E\u0434 \u043F\u043E\u043B\u043E\u043C",
    dist_from_floor: "% \u043E\u0442 \u043F\u043E\u043B\u0430",
    dist_to_ceiling: "% \u0434\u043E \u043F\u043E\u0442\u043E\u043B\u043A\u0430",
    tip_header: "ST-EP06 \u2014 Smart Trader, \u042D\u043F\u0438\u0437\u043E\u0434 6: \u0418\u0437\u043E\u0442\u0440\u043E\u043F\u043D\u044B\u0435 \u043B\u0438\u043D\u0438\u0438 \u0442\u0440\u0435\u043D\u0434\u0430.\n\n\u041C\u043D\u043E\u0433\u043E\u043C\u0430\u0441\u0448\u0442\u0430\u0431\u043D\u044B\u0435 \u0442\u0440\u0435\u043D\u0434\u043E\u0432\u044B\u0435 \u043A\u0430\u043D\u0430\u043B\u044B \u0432 \u03C3-\u043D\u043E\u0440\u043C\u0430\u043B\u0438\u0437\u043E\u0432\u0430\u043D\u043D\u043E\u043C \u043A\u043E\u043E\u0440\u0434\u0438\u043D\u0430\u0442\u043D\u043E\u043C \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0435 (ICS). \u0426\u0435\u043D\u0430 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0430 \u0432\u0441\u0435\u0433\u0434\u0430 \u0436\u0438\u0432\u043E\u0435 \u0437\u0430\u043A\u0440\u044B\u0442\u0438\u0435 (Live Exception). \u0412\u0441\u0435 \u043E\u0441\u0442\u0430\u043B\u044C\u043D\u044B\u0435 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u044B \u043A \u0441\u0432\u0435\u0447\u0435, \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u043E\u0439 \u0447\u0435\u0440\u0435\u0437 Calculation Bar \u2014 [0] \u0432 \u0440\u0435\u0436\u0438\u043C\u0435 Live Bar, [1] \u0432 \u0440\u0435\u0436\u0438\u043C\u0435 Close Bar.",
    tip_period: "\u041F\u0435\u0440\u0438\u043E\u0434\u044B \u0431\u043B\u043E\u043A\u043E\u0432 \u0434\u043B\u044F \u043F\u0430\u0440\u0430\u043B\u043B\u0435\u043B\u044C\u043D\u043E\u0433\u043E \u0430\u043D\u0430\u043B\u0438\u0437\u0430 \u043D\u0430 6 \u043C\u0430\u0441\u0448\u0442\u0430\u0431\u0430\u0445.\n\n\u041A\u0430\u0436\u0434\u044B\u0439 \u043C\u0430\u0441\u0448\u0442\u0430\u0431 \u0440\u0430\u0437\u0431\u0438\u0432\u0430\u0435\u0442 \u0438\u0441\u0442\u043E\u0440\u0438\u044E \u043D\u0430 \u0431\u043B\u043E\u043A\u0438 \u0438 \u0441\u0432\u043E\u0434\u0438\u0442 \u043A\u0430\u0436\u0434\u044B\u0439 \u0431\u043B\u043E\u043A \u043A \u0433\u0435\u043E\u043C\u0435\u0442\u0440\u0438\u0447\u0435\u0441\u043A\u043E\u043C\u0443 \u0441\u0440\u0435\u0434\u043D\u0435\u043C\u0443 \u043B\u043E\u0433-\u0441\u0435\u0440\u0435\u0434\u0438\u043D\u044B.\n\n\u041A\u043E\u043B\u043E\u043D\u043A\u0430 '19' = \u043E\u0441\u043D\u043E\u0432\u043D\u043E\u0439 \u0434\u0432\u0438\u0436\u043E\u043A (\u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442 \u0432\u0430\u0448 \u0432\u0432\u043E\u0434 \u041F\u0435\u0440\u0438\u043E\u0434\u0430). \u041E\u0441\u0442\u0430\u043B\u044C\u043D\u044B\u0435 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u044E\u0442 \u0444\u0438\u043A\u0441\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u043F\u0435\u0440\u0438\u043E\u0434\u044B \u0434\u043B\u044F \u043C\u0435\u0436\u043C\u0430\u0441\u0448\u0442\u0430\u0431\u043D\u043E\u0433\u043E \u0441\u043E\u0433\u043B\u0430\u0441\u0438\u044F.",
    tip_trend: "\u041D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u0442\u0440\u0435\u043D\u0434\u0430 \u043F\u043E \u043A\u0430\u0436\u0434\u043E\u043C\u0443 \u043C\u0430\u0441\u0448\u0442\u0430\u0431\u0443 \u0438\u0437 \u0441\u0430\u043C\u043E\u0433\u043E \u0434\u043B\u0438\u043D\u043D\u043E\u0433\u043E \u043C\u043E\u043D\u043E\u0442\u043E\u043D\u043D\u043E\u0433\u043E \u0441\u0435\u0433\u043C\u0435\u043D\u0442\u0430 \u0433\u0435\u043E\u043C\u0435\u0442\u0440\u0438\u0447\u0435\u0441\u043A\u0438\u0445 \u0441\u0440\u0435\u0434\u043D\u0438\u0445 \u0431\u043B\u043E\u043A\u043E\u0432.\n\n\u25B2 \u0420\u041E\u0421\u0422 \xB7 \u25BC \u0421\u041F\u0410\u0414 \xB7 \u25C8 \u0424\u041B\u042D\u0422\n\n\u0424\u041B\u042D\u0422 = \u0430\u0431\u0441\u043E\u043B\u044E\u0442\u043D\u044B\u0439 ICS-\u0443\u0433\u043E\u043B \u0432 \u043F\u0440\u0435\u0434\u0435\u043B\u0430\u0445 \xB1\u041F\u043E\u0440\u043E\u0433\u0430 \u0414\u0438\u0430\u043F\u0430\u0437\u043E\u043D\u0430. \u0423\u0433\u043E\u043B \u2014 \u0430\u0440\u043A\u0442\u0430\u043D\u0433\u0435\u043D\u0441 \u03C3-\u043D\u043E\u0440\u043C\u0430\u043B\u0438\u0437\u043E\u0432\u0430\u043D\u043D\u043E\u0433\u043E \u043D\u0430\u043A\u043B\u043E\u043D\u0430, \u0441\u043E\u043F\u043E\u0441\u0442\u0430\u0432\u0438\u043C\u043E\u0433\u043E \u043C\u0435\u0436\u0434\u0443 \u0440\u044B\u043D\u043A\u0430\u043C\u0438.",
    tip_agreement: "\u041C\u0435\u0436\u043C\u0430\u0441\u0448\u0442\u0430\u0431\u043D\u043E\u0435 \u0441\u043E\u0433\u043B\u0430\u0441\u0438\u0435.\n\n\u0421\u043A\u043E\u043B\u044C\u043A\u043E \u0438\u0437 6 \u043C\u0430\u0441\u0448\u0442\u0430\u0431\u043E\u0432 \u0441\u043E\u0433\u043B\u0430\u0441\u043D\u044B \u043F\u043E \u043D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u044E, \u043F\u043E\u043A\u0430\u0437\u0430\u043D\u043E \u0441 \u043E\u0441\u043D\u043E\u0432\u043D\u044B\u043C \u043A\u0430\u043D\u0430\u043B\u043E\u043C \u25B2 (\u043F\u043E\u0442\u043E\u043B\u043E\u043A) \u0438 \u25BC (\u043F\u043E\u043B).\n\n5/6 \u0438\u043B\u0438 6/6 = \u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u043D\u044B\u0439 \u0442\u0440\u0435\u043D\u0434 \u0432\u0438\u0434\u0435\u043D \u043D\u0430 \u043A\u0430\u0436\u0434\u043E\u043C \u0432\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u043C \u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u0438\u0438.",
    tip_narrative: "\u041D\u0430\u0440\u0440\u0430\u0442\u0438\u0432 \u043F\u0440\u043E\u0431\u043E\u044F / \u0440\u0435\u0442\u0435\u0441\u0442\u0430 (\u043E\u0441\u043D\u043E\u0432\u043D\u043E\u0439 \u0434\u0432\u0438\u0436\u043E\u043A, \u043C\u0430\u0441\u0448\u0442\u0430\u0431 19).\n\n\u041E\u0434\u043D\u043E\u0441\u0442\u0440\u043E\u0447\u043D\u0430\u044F \u0441\u0432\u043E\u0434\u043A\u0430 \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u044F + \u0434\u0438\u0441\u0442\u0430\u043D\u0446\u0438\u0438:\n\n\u2022 \u0412\u043D\u0443\u0442\u0440\u0438 \u2014 % \u043E\u0442 \u043F\u043E\u043B\u0430 \xB7 % \u0434\u043E \u043F\u043E\u0442\u043E\u043B\u043A\u0430 (\u0441\u0443\u043C\u043C\u0430 100%)\n\u2022 \u041F\u0440\u043E\u0431\u043E\u0439 \u0432\u0432\u0435\u0440\u0445/\u0432\u043D\u0438\u0437 \u2014 \u0446\u0435\u043D\u0430 \u0432\u044B\u0448\u043B\u0430 \u0438\u0437 \u043A\u0430\u043D\u0430\u043B\u0430, \u043F\u043E\u043A\u0430\u0437\u0430\u043D\u043E \u0441 \u0446\u0435\u043D\u043E\u0439 \u043F\u0440\u043E\u0431\u043E\u044F \u0438 % \u0437\u0430 \u0433\u0440\u0430\u043D\u0438\u0446\u0435\u0439\n\u2022 \u0420\u0435\u0442\u0435\u0441\u0442 \u2014 \u043F\u043E\u0441\u043B\u0435 \u0434\u0432\u0438\u0436\u0435\u043D\u0438\u044F \u22651\u03C3 \u043E\u0442 \u0433\u0440\u0430\u043D\u0438\u0446\u044B \u0446\u0435\u043D\u0430 \u0432\u0435\u0440\u043D\u0443\u043B\u0430\u0441\u044C \u0435\u0451 \u043F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C\n\n\u2713 = \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u043E (\u0440\u0435\u0442\u0435\u0441\u0442 \u0438 \u043E\u0442\u0441\u043A\u043E\u043A \u22651\u03C3).\n(\u0433\u044D\u043F) = \u0446\u0435\u043D\u0430 \u043F\u0435\u0440\u0435\u0441\u0435\u043A\u043B\u0430 \u0432\u0435\u0441\u044C \u043A\u0430\u043D\u0430\u043B \u043E\u0434\u043D\u0438\u043C \u0434\u0432\u0438\u0436\u0435\u043D\u0438\u0435\u043C.\n\n\u0412\u0441\u0435 \u0434\u0438\u0441\u0442\u0430\u043D\u0446\u0438\u0438 \u2014 % \u0448\u0438\u0440\u0438\u043D\u044B \u043A\u0430\u043D\u0430\u043B\u0430 (\u043D\u0435\u0437\u0430\u0432\u0438\u0441\u0438\u043C\u044B \u043E\u0442 \u043C\u0430\u0441\u0448\u0442\u0430\u0431\u0430). \u041F\u043E\u0440\u043E\u0433\u0438 \u03C3 \u0434\u0438\u043D\u0430\u043C\u0438\u0447\u0435\u0441\u043A\u0438\u0435 (\u042F\u043D\u0433-\u0427\u0436\u0430\u043D).",
    lbl_close: "\u0417\u0430\u043A\u0440\u044B\u0442\u0438\u0435",
    lbl_ceiling: "\u041F\u043E\u0442\u043E\u043B\u043E\u043A",
    lbl_floor: "\u041F\u043E\u043B",
    lbl_ext: "\u0420\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0435",
    lbl_trend_tip: "\u0422\u0440\u0435\u043D\u0434",
    lbl_angle: "\u0423\u0433\u043E\u043B",
    lbl_blocks: "\u0411\u043B\u043E\u043A\u0438",
    alert_warn: "\u041E\u043F\u043E\u0432\u0435\u0449\u0435\u043D\u0438\u044F\u043C \u0442\u0440\u0435\u0431\u0443\u0435\u0442\u0441\u044F Calculation Bar = Live Bar",
    alert_warn_tip: "\u041E\u043F\u043E\u0432\u0435\u0449\u0435\u043D\u0438\u044F \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u044B, \u043D\u043E Calculation Bar \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D \u043D\u0430 Close Bar.\n\n\u0420\u0435\u0436\u0438\u043C Close Bar \u043F\u0440\u0438\u0432\u044F\u0437\u044B\u0432\u0430\u0435\u0442 \u0440\u0430\u0441\u0447\u0451\u0442\u044B \u043A \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0435\u0439 \u0437\u0430\u043A\u0440\u044B\u0442\u043E\u0439 \u0441\u0432\u0435\u0447\u0435, \u0447\u0442\u043E \u0441\u0435\u043C\u0430\u043D\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u043D\u0435\u0441\u043E\u0432\u043C\u0435\u0441\u0442\u0438\u043C\u043E \u0441 \u0436\u0438\u0432\u044B\u043C\u0438 \u043E\u043F\u043E\u0432\u0435\u0449\u0435\u043D\u0438\u044F\u043C\u0438. \u0427\u0442\u043E\u0431\u044B \u043E\u043F\u043E\u0432\u0435\u0449\u0435\u043D\u0438\u044F \u0441\u0440\u0430\u0431\u0430\u0442\u044B\u0432\u0430\u043B\u0438 \u0431\u0435\u0437 \u0437\u0430\u0434\u0435\u0440\u0436\u043A\u0438, \u043E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0438\u043D\u0434\u0438\u043A\u0430\u0442\u043E\u0440\u0430 \u0438 \u0441\u043C\u0435\u043D\u0438\u0442\u0435 Calculation Bar \u043D\u0430 Live Bar.\n\n\u0414\u043E \u044D\u0442\u043E\u0433\u043E \u0432\u0441\u0435 alertcondition \u043F\u043E\u0434\u0430\u0432\u043B\u044F\u044E\u0442\u0441\u044F."
  },
  "Italiano": {
    lbl_period: "Periodo",
    lbl_trend: "Trend",
    lbl_agreement: "Consenso",
    dir_up: "SU",
    dir_dn: "GI\xD9",
    dir_rng: "LAT",
    st_bo_up: "Rottura rialzista",
    st_bo_dn: "Rottura ribassista",
    st_rt_up_broke_at: "Retest al rialzo \xB7 rottura",
    st_rt_dn_broke_at: "Retest al ribasso \xB7 rottura",
    st_inside: "Dentro il canale",
    st_inside_dir_ch: "Dentro il canale \xB7 direzione cambiata",
    st_inside_fail_up: "Dentro il canale \xB7 rottura rialzista fallita",
    st_inside_fail_dn: "Dentro il canale \xB7 rottura ribassista fallita",
    conn_at: "@",
    conn_gap: "(gap)",
    conn_retested: "\xB7 ritestato",
    conn_now: "ora",
    dist_above_ceiling: "% sopra il tetto",
    dist_below_floor: "% sotto il pavimento",
    dist_from_floor: "% dal pavimento",
    dist_to_ceiling: "% al tetto",
    tip_header: "ST-EP06 \u2014 Smart Trader, Episodio 6: Linee di Tendenza Isotropiche.\n\nCanali di tendenza multi-scala in spazio coordinate normalizzato \u03C3 (ICS). Il prezzo dell'intestazione \xE8 sempre la chiusura live (Live Exception). Tutti gli altri valori sono ancorati alla barra selezionata tramite Calculation Bar \u2014 [0] in modalit\xE0 Live Bar, [1] in modalit\xE0 Close Bar.",
    tip_period: "Periodi dei blocchi per l'analisi parallela a 6 scale.\n\nOgni scala partiziona la storia in blocchi e riduce ciascuno alla media geometrica del log-midpoint.\n\nLa colonna '19' = motore primario (usa il tuo input Periodo). Le altre usano periodi fissi per il consenso tra scale.",
    tip_trend: "Direzione di tendenza per scala dal segmento monotono pi\xF9 lungo delle medie geometriche dei blocchi.\n\n\u25B2 SU \xB7 \u25BC GI\xD9 \xB7 \u25C8 LAT\n\nLAT = angolo ICS assoluto entro \xB1Soglia di Range. L'angolo \xE8 l'arcotangente della pendenza normalizzata \u03C3, confrontabile tra i mercati.",
    tip_agreement: "Consenso tra scale.\n\nQuante delle 6 scale concordano sulla direzione, mostrato con il canale primario \u25B2 (tetto) e \u25BC (pavimento).\n\n5/6 o 6/6 = tendenza strutturale visibile a ogni risoluzione temporale.",
    tip_narrative: "Narrativa rottura / retest (motore primario, scala 19).\n\nRiassunto su una riga di stato + distanza:\n\n\u2022 Dentro \u2014 % dal pavimento \xB7 % al tetto (somma 100%)\n\u2022 Rottura su/gi\xF9 \u2014 il prezzo \xE8 uscito dal canale, mostrato con prezzo di rottura e % oltre il confine\n\u2022 Retest \u2014 dopo essersi mosso \u22651\u03C3 dal confine, il prezzo \xE8 tornato a testarlo\n\n\u2713 = confermato (ritestato e rimbalzato \u22651\u03C3).\n(gap) = il prezzo ha attraversato l'intero canale in un'unica mossa.\n\nTutte le distanze sono % della larghezza del canale (indipendenti dalla scala). Le soglie \u03C3 sono dinamiche (Yang-Zhang).",
    lbl_close: "Chiusura",
    lbl_ceiling: "Tetto",
    lbl_floor: "Pavimento",
    lbl_ext: "Estensione",
    lbl_trend_tip: "Trend",
    lbl_angle: "Angolo",
    lbl_blocks: "Blocchi",
    alert_warn: "Gli avvisi richiedono Calculation Bar = Live Bar",
    alert_warn_tip: "Gli avvisi sono attualmente abilitati ma Calculation Bar \xE8 impostato su Close Bar.\n\nLa modalit\xE0 Close Bar ancora i calcoli all'ultima barra chiusa, il che \xE8 semanticamente incompatibile con gli avvisi live. Per attivare gli avvisi senza ritardo, apri le impostazioni dell'indicatore e cambia Calculation Bar in Live Bar.\n\nFino ad allora, tutte le alertcondition sono soppresse."
  },
  "Portugu\xEAs (BR)": {
    lbl_period: "Per\xEDodo",
    lbl_trend: "Tend\xEAncia",
    lbl_agreement: "Consenso",
    dir_up: "ALTA",
    dir_dn: "BAIXA",
    dir_rng: "LAT",
    st_bo_up: "Rompimento de alta",
    st_bo_dn: "Rompimento de baixa",
    st_rt_up_broke_at: "Reteste de alta \xB7 rompimento",
    st_rt_dn_broke_at: "Reteste de baixa \xB7 rompimento",
    st_inside: "Dentro do canal",
    st_inside_dir_ch: "Dentro do canal \xB7 dire\xE7\xE3o mudou",
    st_inside_fail_up: "Dentro do canal \xB7 rompimento de alta falhou",
    st_inside_fail_dn: "Dentro do canal \xB7 rompimento de baixa falhou",
    conn_at: "@",
    conn_gap: "(gap)",
    conn_retested: "\xB7 retestado",
    conn_now: "agora",
    dist_above_ceiling: "% acima do teto",
    dist_below_floor: "% abaixo do piso",
    dist_from_floor: "% do piso",
    dist_to_ceiling: "% ao teto",
    tip_header: "ST-EP06 \u2014 Smart Trader, Epis\xF3dio 6: Linhas de Tend\xEAncia Isotr\xF3picas.\n\nCanais de tend\xEAncia multi-escala em espa\xE7o de coordenadas normalizado por \u03C3 (ICS). O pre\xE7o do cabe\xE7alho \xE9 sempre o fechamento ao vivo (Live Exception). Todos os outros valores est\xE3o ancorados \xE0 barra selecionada via Calculation Bar \u2014 [0] no modo Live Bar, [1] no modo Close Bar.",
    tip_period: "Per\xEDodos dos blocos para a an\xE1lise paralela em 6 escalas.\n\nCada escala particiona o hist\xF3rico em blocos e reduz cada um \xE0 m\xE9dia geom\xE9trica do log-midpoint.\n\nA coluna '19' = motor prim\xE1rio (usa seu input de Per\xEDodo). As outras usam per\xEDodos fixos para o consenso entre escalas.",
    tip_trend: "Dire\xE7\xE3o da tend\xEAncia por escala do segmento monot\xF4nico mais longo das m\xE9dias geom\xE9tricas dos blocos.\n\n\u25B2 ALTA \xB7 \u25BC BAIXA \xB7 \u25C8 LAT\n\nLAT = \xE2ngulo ICS absoluto dentro de \xB1Limite de Range. O \xE2ngulo \xE9 o arctangente da inclina\xE7\xE3o normalizada por \u03C3, compar\xE1vel entre mercados.",
    tip_agreement: "Consenso entre escalas.\n\nQuantas das 6 escalas concordam na dire\xE7\xE3o, mostrado com o canal prim\xE1rio \u25B2 (teto) e \u25BC (piso).\n\n5/6 ou 6/6 = tend\xEAncia estrutural vis\xEDvel em toda resolu\xE7\xE3o temporal.",
    tip_narrative: "Narrativa de rompimento / reteste (motor prim\xE1rio, escala 19).\n\nResumo em uma linha de estado + dist\xE2ncia:\n\n\u2022 Dentro \u2014 % do piso \xB7 % ao teto (soma 100%)\n\u2022 Rompimento de alta/baixa \u2014 o pre\xE7o saiu do canal, mostrado com pre\xE7o de rompimento e % al\xE9m do limite\n\u2022 Reteste \u2014 ap\xF3s se mover \u22651\u03C3 do limite, o pre\xE7o voltou para test\xE1-lo\n\n\u2713 = confirmado (retestado e distanciou-se \u22651\u03C3).\n(gap) = o pre\xE7o atravessou todo o canal em um \xFAnico movimento.\n\nTodas as dist\xE2ncias s\xE3o % da largura do canal (independentes da escala). Os limites \u03C3 s\xE3o din\xE2micos (Yang-Zhang).",
    lbl_close: "Fechamento",
    lbl_ceiling: "Teto",
    lbl_floor: "Piso",
    lbl_ext: "Extens\xE3o",
    lbl_trend_tip: "Tend\xEAncia",
    lbl_angle: "\xC2ngulo",
    lbl_blocks: "Blocos",
    alert_warn: "Alertas exigem Calculation Bar = Live Bar",
    alert_warn_tip: "Os alertas est\xE3o atualmente ativados, mas Calculation Bar est\xE1 definido como Close Bar.\n\nO modo Close Bar ancora os c\xE1lculos na \xFAltima barra fechada, o que \xE9 semanticamente incompat\xEDvel com alertas ao vivo. Para disparar alertas sem atraso, abra as configura\xE7\xF5es do indicador e altere Calculation Bar para Live Bar.\n\nAt\xE9 l\xE1, todos os alertcondition s\xE3o suprimidos."
  },
  "\u4E2D\u6587": {
    lbl_period: "\u5468\u671F",
    lbl_trend: "\u8D8B\u52BF",
    lbl_agreement: "\u4E00\u81F4\u5EA6",
    dir_up: "\u4E0A\u6DA8",
    dir_dn: "\u4E0B\u8DCC",
    dir_rng: "\u6A2A\u76D8",
    st_bo_up: "\u5411\u4E0A\u7A81\u7834",
    st_bo_dn: "\u5411\u4E0B\u7A81\u7834",
    st_rt_up_broke_at: "\u4E0A\u7834\u56DE\u8E29 \xB7 \u7A81\u7834",
    st_rt_dn_broke_at: "\u4E0B\u7834\u56DE\u8E29 \xB7 \u7A81\u7834",
    st_inside: "\u901A\u9053\u5185",
    st_inside_dir_ch: "\u901A\u9053\u5185 \xB7 \u65B9\u5411\u6539\u53D8",
    st_inside_fail_up: "\u901A\u9053\u5185 \xB7 \u5411\u4E0A\u7A81\u7834\u5931\u8D25",
    st_inside_fail_dn: "\u901A\u9053\u5185 \xB7 \u5411\u4E0B\u7A81\u7834\u5931\u8D25",
    conn_at: "@",
    conn_gap: "(\u8DF3\u7A7A)",
    conn_retested: "\xB7 \u56DE\u8E29",
    conn_now: "\u73B0\u5728",
    dist_above_ceiling: "% \u9AD8\u4E8E\u9876\u90E8",
    dist_below_floor: "% \u4F4E\u4E8E\u5E95\u90E8",
    dist_from_floor: "% \u8DDD\u5E95\u90E8",
    dist_to_ceiling: "% \u8DDD\u9876\u90E8",
    tip_header: "ST-EP06 \u2014 Smart Trader \u7B2C 6 \u96C6\uFF1A\u5404\u5411\u540C\u6027\u8D8B\u52BF\u7EBF\u3002\n\n\u57FA\u4E8E \u03C3 \u6807\u51C6\u5316\u5750\u6807\u7A7A\u95F4\uFF08ICS\uFF09\u7684\u591A\u5C3A\u5EA6\u8D8B\u52BF\u901A\u9053\u3002\u6807\u9898\u4EF7\u683C\u59CB\u7EC8\u4E3A\u5B9E\u65F6\u6536\u76D8\uFF08Live Exception\uFF09\u3002\u6240\u6709\u5176\u4ED6\u503C\u951A\u5B9A\u4E8E\u901A\u8FC7 Calculation Bar \u9009\u62E9\u7684 K \u7EBF \u2014 Live Bar \u6A21\u5F0F\u4E3A [0]\uFF0CClose Bar \u6A21\u5F0F\u4E3A [1]\u3002",
    tip_period: "\u7528\u4E8E 6 \u5C3A\u5EA6\u5E76\u884C\u5206\u6790\u7684\u533A\u5757\u5468\u671F\u3002\n\n\u6BCF\u4E2A\u5C3A\u5EA6\u5C06\u5386\u53F2\u5212\u5206\u4E3A\u533A\u5757\uFF0C\u5E76\u5C06\u6BCF\u4E2A\u533A\u5757\u5F52\u7EA6\u4E3A\u5BF9\u6570\u4E2D\u70B9\u51E0\u4F55\u5E73\u5747\u503C\u3002\n\n'19' \u5217 = \u4E3B\u5F15\u64CE\uFF08\u4F7F\u7528\u60A8\u7684\u5468\u671F\u8F93\u5165\uFF09\u3002\u5176\u4ED6\u5217\u4F7F\u7528\u56FA\u5B9A\u5468\u671F\u4EE5\u5B9E\u73B0\u8DE8\u5C3A\u5EA6\u5171\u8BC6\u3002",
    tip_trend: "\u6BCF\u4E2A\u5C3A\u5EA6\u7684\u8D8B\u52BF\u65B9\u5411\uFF0C\u6765\u81EA\u533A\u5757\u51E0\u4F55\u5E73\u5747\u503C\u6700\u957F\u7684\u5355\u8C03\u6BB5\u3002\n\n\u25B2 \u4E0A\u6DA8 \xB7 \u25BC \u4E0B\u8DCC \xB7 \u25C8 \u6A2A\u76D8\n\n\u6A2A\u76D8 = \xB1\u8303\u56F4\u9608\u503C\u5185\u7684\u7EDD\u5BF9 ICS \u89D2\u5EA6\u3002\u89D2\u5EA6\u662F \u03C3 \u6807\u51C6\u5316\u659C\u7387\u7684\u53CD\u6B63\u5207\uFF0C\u53EF\u8DE8\u5E02\u573A\u6BD4\u8F83\u3002",
    tip_agreement: "\u8DE8\u5C3A\u5EA6\u4E00\u81F4\u5EA6\u3002\n\n6 \u4E2A\u5C3A\u5EA6\u4E2D\u6709\u591A\u5C11\u5728\u65B9\u5411\u4E0A\u4E00\u81F4\uFF0C\u4E0E\u4E3B\u901A\u9053 \u25B2\uFF08\u9876\u90E8\uFF09\u548C \u25BC\uFF08\u5E95\u90E8\uFF09\u4E00\u540C\u663E\u793A\u3002\n\n5/6 \u6216 6/6 = \u5728\u6BCF\u4E2A\u65F6\u95F4\u5206\u8FA8\u7387\u4E0A\u5747\u53EF\u89C1\u7684\u7ED3\u6784\u6027\u8D8B\u52BF\u3002",
    tip_narrative: "\u7A81\u7834 / \u56DE\u8E29\u53D9\u8FF0\uFF08\u4E3B\u5F15\u64CE\uFF0C\u5C3A\u5EA6 19\uFF09\u3002\n\n\u4E00\u884C\u72B6\u6001 + \u8DDD\u79BB\u6458\u8981\uFF1A\n\n\u2022 \u901A\u9053\u5185 \u2014 % \u8DDD\u5E95\u90E8 \xB7 % \u8DDD\u9876\u90E8\uFF08\u603B\u548C 100%\uFF09\n\u2022 \u5411\u4E0A/\u4E0B\u7A81\u7834 \u2014 \u4EF7\u683C\u79BB\u5F00\u901A\u9053\uFF0C\u663E\u793A\u7A81\u7834\u4EF7\u53CA\u8D85\u51FA\u8FB9\u754C\u7684\u767E\u5206\u6BD4\n\u2022 \u56DE\u8E29 \u2014 \u4EF7\u683C\u4ECE\u8FB9\u754C\u79FB\u52A8 \u22651\u03C3 \u540E\uFF0C\u8FD4\u56DE\u6D4B\u8BD5\u8FB9\u754C\n\n\u2713 = \u5DF2\u786E\u8BA4\uFF08\u56DE\u8E29\u540E\u53CD\u5F39 \u22651\u03C3\uFF09\u3002\n(\u8DF3\u7A7A) = \u4EF7\u683C\u5728\u4E00\u6B21\u79FB\u52A8\u4E2D\u7A7F\u8D8A\u6574\u4E2A\u901A\u9053\u3002\n\n\u6240\u6709\u8DDD\u79BB\u5747\u4E3A\u901A\u9053\u5BBD\u5EA6\u7684\u767E\u5206\u6BD4\uFF08\u4E0E\u5C3A\u5EA6\u65E0\u5173\uFF09\u3002\u03C3 \u9608\u503C\u4E3A\u52A8\u6001\uFF08Yang-Zhang\uFF09\u3002",
    lbl_close: "\u6536\u76D8",
    lbl_ceiling: "\u9876\u90E8",
    lbl_floor: "\u5E95\u90E8",
    lbl_ext: "\u5EF6\u4F38",
    lbl_trend_tip: "\u8D8B\u52BF",
    lbl_angle: "\u89D2\u5EA6",
    lbl_blocks: "\u533A\u5757",
    alert_warn: "\u8B66\u62A5\u9700\u8981 Calculation Bar = Live Bar",
    alert_warn_tip: "\u8B66\u62A5\u5F53\u524D\u5DF2\u542F\u7528\uFF0C\u4F46 Calculation Bar \u8BBE\u7F6E\u4E3A Close Bar\u3002\n\nClose Bar \u6A21\u5F0F\u5C06\u8BA1\u7B97\u951A\u5B9A\u5728\u6700\u540E\u6536\u76D8\u7684 K \u7EBF\u4E0A\uFF0C\u8FD9\u4E0E\u5B9E\u65F6\u8B66\u62A5\u5728\u8BED\u4E49\u4E0A\u4E0D\u517C\u5BB9\u3002\u4E3A\u4E86\u8BA9\u8B66\u62A5\u65E0\u5EF6\u8FDF\u89E6\u53D1\uFF0C\u8BF7\u6253\u5F00\u6307\u6807\u8BBE\u7F6E\u5E76\u5C06 Calculation Bar \u66F4\u6539\u4E3A Live Bar\u3002\n\n\u5728\u6B64\u4E4B\u524D\uFF0C\u6240\u6709 alertcondition \u90FD\u88AB\u6291\u5236\u3002"
  }
};
var TIP = {
  calcBar: "Which bar anchors every structural computation \u2014 \u03C3, blocks, channel, state machine, and dashboard narrative.\n\nLive Bar (default): anchor = bar [0]. Values update with every tick and repaint within the bar \u2014 standard behavior.\n\nClose Bar: anchor = bar [1]. Values lock on bar close and never repaint \u2014 safer for back-testing and structural analysis.\n\nDashboard header price always shows live close in both modes (Live Exception).",
  period: "Number of bars per structural block. Price history is partitioned into consecutive blocks of this length; each reduces to a geometric mean (log-midpoint of High/Low).\n\nLarger \u2192 captures slower structural moves.\nSmaller \u2192 faster response, may overfit noise.\n\nTotal lookback = Period \xD7 Groups.\nDrives the primary engine (scale 19). Default: 26.",
  groups: "Number of consecutive blocks compared for direction detection and channel fitting. All 6 scales use this same value.\n\nThe largest scale (47) consumes 47 x Groups candles. Range is capped at 5 to stay within platform limits (max 235 candles for Scale 47).\n\n3 groups = fast adaptation\n5 groups = deeper structural view\n\nTotal lookback for primary engine = Period x Groups. Default: 5.",
  thresh: "ICS angle threshold in degrees. When the trend angle falls between \u2212Threshold and +Threshold, direction is classified as FLAT (ranging) instead of UP or DOWN.\n\nHigher \u2192 wider neutral zone, filters weak trends.\nLower \u2192 more directional sensitivity.\n\nRange: 0\xB0\u201345\xB0. Default: 0.5\xB0.",
  sigmaLen: "Lookback for the Yang-Zhang (2000) realized volatility estimator. This \u03C3 normalizes log-price into the Isotropic Coordinate System (ICS), making trend angles comparable across instruments, timeframes, and volatility regimes.\n\nShorter \u2192 faster reaction to volatility shifts.\nLonger \u2192 smoother, more stable \u03C3.\nDefault: 20.",
  clrUp: "Channel line color during an uptrend (DIR_UP).",
  clrDn: "Channel line color during a downtrend (DIR_DOWN).",
  clrRng: "Channel line color during a ranging market (DIR_FLAT).",
  chW: "Pixel width of the solid channel boundary lines (upper and lower). Projection lines have a separate width setting.",
  chSty: "Visual style of the solid channel lines. Projection lines have a separate style setting.",
  pjOff: "Bars to extend the channel forward beyond the last confirmed bar. Projection extrapolates channel slope as a visual reference for potential support/resistance.\n\nLarger \u2192 longer forward view.\nSmaller \u2192 tighter projection.\n\nNo new data consumed \u2014 purely geometric. Default: 7.",
  pjW: "Pixel width of the forward projection lines.",
  pjSty: "Visual style of the forward projection lines.",
  lang: "Dashboard display language.\n\nEN \xB7 TR \xB7 AR \xB7 RU \xB7 IT \xB7 PT-BR \xB7 ZH\n\nCJK (Chinese) renders using the default font of the platform \u2014 no special setup required.",
  showCh: "Toggle all chart-overlay elements: channel lines, projection, fill, markers, and direction label. Dashboard is controlled separately.",
  showFill: "Toggle the semi-transparent fill between channel boundaries. Applies to both the solid channel and the dotted projection segments.",
  showDash: "Toggle the dashboard table (top-right) showing scale periods, per-scale trends, consensus, channel levels, and breakout/retest narrative.",
  dashSz: "Base font size for dashboard text. Header = size \u2212 2, detail rows = size \u2212 4. Also affects diamond markers and direction label. Minimum effective: 6. Default: 12.",
  dashPos: "Screen position of the dashboard table.",
  fillUp: "Fill color between channel boundaries during an uptrend. Independent of channel line color \u2014 allows distinct visual layering.",
  fillDn: "Fill color between channel boundaries during a downtrend. Independent of channel line color.",
  fillRng: "Fill color between channel boundaries during a ranging market. Independent of channel line color.",
  fillTr: "Channel fill transparency.\n\n0 = fully opaque (solid color).\n100 = fully invisible.\n\nValues 80\u201390 provide subtle shading without obscuring price action. Default: 85.",
  showBlk: "Toggle block overlay: colored bands for each structural block, dashed Hi/Lo lines, geometric mean dots, and GM connection line.\n\nBlocks are the foundational units of the trend analysis. This toggle makes them visible on the chart for educational and diagnostic purposes.",
  blkClr1: "Background color for even-numbered blocks (0, 2, 4 ...).",
  blkClr2: "Background color for odd-numbered blocks (1, 3, 5 ...).",
  blkTr: "Transparency of block background bands.\n\n90 = subtle shading.\n100 = invisible (border only).\nDefault: 90.",
  blkHiClr: "Color of the dashed line marking the highest High within each block.",
  blkLoClr: "Color of the dashed line marking the lowest Low within each block.",
  blkGmClr: "Color of the geometric mean markers and the line connecting them across blocks.\n\nGM = exp((ln(blockHi) + ln(blockLo)) / 2)\nThe log-midpoint central tendency of each block.",
  showAng: "Toggle the ICS angle reference line: a straight line from the geometric mean of the oldest block in the monotonic segment to the newest, projected forward by Projection Offset bars.\n\nThis is the line whose slope, divided by \u03C3, produces the displayed ICS angle.",
  angClr: "Color of the angle reference line and its forward projection.",
  showAngLbl: "Toggle the direction and angle label (e.g. \u25BC DN \u22120.8\xB0).\n\nWhen Show Angle Line is ON the label sits at the projection end of the angle line. When Show Angle Line is OFF the label falls back to the channel midpoint.",
  enableAlerts: "Master toggle for 19 alert conditions (D \xB7 B \xB7 R \xB7 S \xB7 A).\n\nREQUIRES Calculation Bar = Live Bar. In Close Bar mode, alerts are auto-suppressed and a warning label is shown on the chart \u2014 because alerts must react to live state, and Close Bar intentionally lags by one bar.\n\nEnable this before creating alerts in the alert dialog. Default: OFF."
};
var defaultInputs = {
  calcBar: "Live Bar",
  period: 13,
  groups: 5,
  thresh: 0.5,
  sigmaLen: 20,
  clrUp: "#26a69a",
  clrDn: "#ef5350",
  clrRng: "#888888",
  chW: 2,
  chSty: "Solid",
  pjOff: 7,
  pjW: 2,
  pjSty: "Dotted",
  lang: "English",
  showCh: true,
  showFill: true,
  showDash: true,
  dashSz: 12,
  dashPos: "Top Right",
  fillUp: "#26a69a",
  fillDn: "#ef5350",
  fillRng: "#888888",
  fillTr: 85,
  showBlk: false,
  blkClr1: "#7F77DD",
  blkClr2: "#1D9E75",
  blkTr: 90,
  blkHiClr: "#E24B4A",
  blkLoClr: "#378ADD",
  blkGmClr: "#EF9F27",
  showAng: false,
  angClr: "#AFA9EC",
  showAngLbl: false,
  enableAlerts: false
};
var GP_CALC = "Calculation";
var GP_CH = "Channel Lines";
var GP_PJ = "Projection Lines";
var GP_DSP = "Display";
var GP_FILL = "Channel Fill";
var GP_BLK = "Block Visualization";
var GP_ALERTS = "Alerts";
var STYLES = ["Solid", "Dashed", "Dotted"];
var inputConfig = [
  {
    id: "calcBar",
    type: "string",
    title: "Calculation Bar",
    defval: "Live Bar",
    options: ["Live Bar", "Close Bar"],
    group: GP_CALC,
    tooltip: TIP.calcBar
  },
  {
    id: "period",
    type: "int",
    title: "Trend Block Period",
    defval: 13,
    min: 5,
    max: 100,
    group: GP_CALC,
    tooltip: TIP.period
  },
  {
    id: "groups",
    type: "int",
    title: "Trend Block Groups",
    defval: 5,
    min: 3,
    max: 5,
    group: GP_CALC,
    tooltip: TIP.groups
  },
  {
    id: "thresh",
    type: "float",
    title: "Range Threshold (\xB0)",
    defval: 0.5,
    min: 0,
    max: 45,
    step: 0.1,
    group: GP_CALC,
    tooltip: TIP.thresh
  },
  {
    id: "sigmaLen",
    type: "int",
    title: "Yang-Zhang Sigma Length",
    defval: 20,
    min: 5,
    max: 100,
    group: GP_CALC,
    tooltip: TIP.sigmaLen
  },
  { id: "clrUp", type: "color", title: "Up Color", defval: "#26a69a", group: GP_CH, tooltip: TIP.clrUp },
  { id: "clrDn", type: "color", title: "Down Color", defval: "#ef5350", group: GP_CH, tooltip: TIP.clrDn },
  { id: "clrRng", type: "color", title: "Range Color", defval: "#888888", group: GP_CH, tooltip: TIP.clrRng },
  { id: "chW", type: "int", title: "Line Width", defval: 2, min: 1, max: 5, group: GP_CH, tooltip: TIP.chW },
  {
    id: "chSty",
    type: "string",
    title: "Line Style",
    defval: "Solid",
    options: STYLES,
    group: GP_CH,
    tooltip: TIP.chSty
  },
  {
    id: "pjOff",
    type: "int",
    title: "Projection Offset",
    defval: 7,
    min: 1,
    max: 100,
    group: GP_PJ,
    tooltip: TIP.pjOff
  },
  { id: "pjW", type: "int", title: "Projection Width", defval: 2, min: 1, max: 5, group: GP_PJ, tooltip: TIP.pjW },
  {
    id: "pjSty",
    type: "string",
    title: "Projection Style",
    defval: "Dotted",
    options: STYLES,
    group: GP_PJ,
    tooltip: TIP.pjSty
  },
  {
    id: "lang",
    type: "string",
    title: "Language",
    defval: "English",
    options: ["English", "T\xFCrk\xE7e", "\u0627\u0644\u0639\u0631\u0628\u064A\u0629", "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", "Italiano", "Portugu\xEAs (BR)", "\u4E2D\u6587"],
    group: GP_DSP,
    tooltip: TIP.lang
  },
  { id: "showCh", type: "bool", title: "Show Channel", defval: true, group: GP_DSP, tooltip: TIP.showCh },
  { id: "showFill", type: "bool", title: "Show Fill", defval: true, group: GP_DSP, tooltip: TIP.showFill },
  { id: "showDash", type: "bool", title: "Show Dashboard", defval: true, group: GP_DSP, tooltip: TIP.showDash },
  {
    id: "dashSz",
    type: "int",
    title: "Dashboard Font Size",
    defval: 12,
    min: 6,
    max: 50,
    group: GP_DSP,
    tooltip: TIP.dashSz
  },
  {
    id: "dashPos",
    type: "string",
    title: "Dashboard Position",
    defval: "Top Right",
    options: [
      "Top Left",
      "Top Center",
      "Top Right",
      "Middle Left",
      "Middle Center",
      "Middle Right",
      "Bottom Left",
      "Bottom Center",
      "Bottom Right"
    ],
    group: GP_DSP,
    tooltip: TIP.dashPos
  },
  { id: "fillUp", type: "color", title: "Fill Up Color", defval: "#26a69a", group: GP_FILL, tooltip: TIP.fillUp },
  { id: "fillDn", type: "color", title: "Fill Down Color", defval: "#ef5350", group: GP_FILL, tooltip: TIP.fillDn },
  {
    id: "fillRng",
    type: "color",
    title: "Fill Range Color",
    defval: "#888888",
    group: GP_FILL,
    tooltip: TIP.fillRng
  },
  {
    id: "fillTr",
    type: "int",
    title: "Fill Transparency",
    defval: 85,
    min: 0,
    max: 100,
    group: GP_FILL,
    tooltip: TIP.fillTr
  },
  { id: "showBlk", type: "bool", title: "Show Blocks", defval: false, group: GP_BLK, tooltip: TIP.showBlk },
  {
    id: "blkClr1",
    type: "color",
    title: "Block Color (Even)",
    defval: "#7F77DD",
    group: GP_BLK,
    tooltip: TIP.blkClr1
  },
  {
    id: "blkClr2",
    type: "color",
    title: "Block Color (Odd)",
    defval: "#1D9E75",
    group: GP_BLK,
    tooltip: TIP.blkClr2
  },
  {
    id: "blkTr",
    type: "int",
    title: "Block Transparency",
    defval: 90,
    min: 50,
    max: 100,
    group: GP_BLK,
    tooltip: TIP.blkTr
  },
  {
    id: "blkHiClr",
    type: "color",
    title: "Block High Color",
    defval: "#E24B4A",
    group: GP_BLK,
    tooltip: TIP.blkHiClr
  },
  {
    id: "blkLoClr",
    type: "color",
    title: "Block Low Color",
    defval: "#378ADD",
    group: GP_BLK,
    tooltip: TIP.blkLoClr
  },
  { id: "blkGmClr", type: "color", title: "GM Color", defval: "#EF9F27", group: GP_BLK, tooltip: TIP.blkGmClr },
  { id: "showAng", type: "bool", title: "Show Angle Line", defval: false, group: GP_BLK, tooltip: TIP.showAng },
  { id: "angClr", type: "color", title: "Angle Line Color", defval: "#AFA9EC", group: GP_BLK, tooltip: TIP.angClr },
  {
    id: "showAngLbl",
    type: "bool",
    title: "Show Angle Label",
    defval: false,
    group: GP_BLK,
    tooltip: TIP.showAngLbl
  },
  {
    id: "enableAlerts",
    type: "bool",
    title: "Enable Alerts",
    defval: false,
    group: GP_ALERTS,
    tooltip: TIP.enableAlerts
  }
];
var plotConfig = [
  { id: "plot0", title: "Angle", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot1", title: "Agreement", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot2", title: "ChannelPos", color: "#2962FF", lineWidth: 1, display: "none" }
];
var alertConditions = [
  { id: "alert0", title: "\u25B2 Uptrend Entry", message: "\u{1F4C8} UPTREND \u2014 trend turned UP" },
  { id: "alert1", title: "\u25BC Downtrend Entry", message: "\u{1F4C9} DOWNTREND \u2014 trend turned DOWN" },
  { id: "alert2", title: "\u25C8 Range Entry", message: "\u25C8 RANGE \u2014 trend went FLAT" },
  { id: "alert3", title: "\u25B2 Breakout Up", message: "\u{1F7E2} BO UP \u2014 price broke above ceiling" },
  { id: "alert4", title: "\u2713 BO Up Confirmed", message: "\u2705 BO UP CONFIRMED \u2014 retested and bounced" },
  { id: "alert5", title: "\u25BC Breakout Down", message: "\u{1F534} BO DN \u2014 price broke below floor" },
  { id: "alert6", title: "\u2713 BO Down Confirmed", message: "\u2705 BO DN CONFIRMED \u2014 retested and bounced" },
  { id: "alert7", title: "\u21BA Retest Up", message: "\u21BA RETEST UP \u2014 price returning to ceiling" },
  { id: "alert8", title: "\u21BA Retest Down", message: "\u21BA RETEST DN \u2014 price returning to floor" },
  { id: "alert9", title: "\u26A1 Gap Up Through", message: "\u26A1 GAP UP \u2014 price crossed entire channel upward" },
  { id: "alert10", title: "\u26A1 Gap Down Through", message: "\u26A1 GAP DN \u2014 price crossed entire channel downward" },
  { id: "alert11", title: "\u2717 Failed Breakout Up", message: "\u2717 FAILED BO UP \u2014 returned inside channel" },
  { id: "alert12", title: "\u2717 Failed Breakout Down", message: "\u2717 FAILED BO DN \u2014 returned inside channel" },
  { id: "alert13", title: "\u21BB Direction Reset", message: "\u21BB DIR RESET \u2014 trend direction changed, state wiped" },
  { id: "alert14", title: "\u{1F535} Full Bull 6/6", message: "\u{1F535} FULL BULL \u2014 all 6 scales agree UP" },
  { id: "alert15", title: "\u{1F535} Strong Bull 5/6", message: "\u{1F535} STRONG BULL \u2014 5 of 6 scales agree UP" },
  { id: "alert16", title: "\u{1F534} Full Bear 6/6", message: "\u{1F534} FULL BEAR \u2014 all 6 scales agree DN" },
  { id: "alert17", title: "\u{1F534} Strong Bear 5/6", message: "\u{1F534} STRONG BEAR \u2014 5 of 6 scales agree DN" },
  { id: "alert18", title: "\u25C8 Range Consensus \u22654/6", message: "\u25C8 RANGE CONSENSUS \u2014 \u22654 of 6 scales in RNG" }
];
var drawingKinds = ["line", "linefill", "label", "box", "table"];
var metadata = {
  title: "Smart Trader, Episode 06, Isotropic Trend Lines",
  shortTitle: "ST-EP06",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !lt(a, b);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !gt(a, b);
var ne = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && Math.abs(a - b) > EPS;
var na = (x) => !Number.isFinite(x);
var nz = (x, d = 0) => na(x) ? d : x;
var DIR_UP = 1;
var DIR_DOWN = -1;
var DIR_FLAT = 0;
var MIN_SIGMA = 1e-10;
var SCALES = [3, 7, 13, 19, 29, 47];
var ST_INSIDE = 0;
var ST_BO_UP = 1;
var ST_RT_UP = 2;
var ST_BO_DN = -1;
var ST_RT_DN = -2;
function icsLine(p1, x1, p2, x2, targetX, sig) {
  let out = p1;
  if (x1 !== x2 && gt(p1, 0) && gt(p2, 0) && gt(sig, MIN_SIGMA)) {
    const y1 = Math.log(p1) / sig;
    const y2 = Math.log(p2) / sig;
    const yT = y1 + (y2 - y1) * (targetX - x1) / (x2 - x1);
    out = Math.exp(yT * sig);
  }
  return out;
}
function icsAngle(p1, x1, p2, x2, sig) {
  let out = 0;
  if (x1 !== x2 && gt(p1, 0) && gt(p2, 0) && gt(sig, MIN_SIGMA)) {
    const y1 = Math.log(p1) / sig;
    const y2 = Math.log(p2) / sig;
    out = Math.atan((y2 - y1) / (x2 - x1)) * 180 / Math.PI;
  }
  return out;
}
function icsPos(p, pLo, pHi, sig) {
  let out = 0.5;
  if (gt(p, 0) && gt(pLo, 0) && gt(pHi, 0) && gt(pHi, pLo) && gt(sig, MIN_SIGMA)) {
    const y = Math.log(p) / sig;
    const yLo = Math.log(pLo) / sig;
    const yHi = Math.log(pHi) / sig;
    out = (y - yLo) / (yHi - yLo);
  }
  return out;
}
function extremes(b, seg) {
  let fHH = NaN, fLH = NaN, fHL = NaN, fLL = NaN;
  let xHH = NaN, xLH = NaN, xHL = NaN, xLL = NaN;
  for (let k = 0; k <= seg; k++) {
    const h = b.hi[k];
    const l = b.lo[k];
    const x = b.cx[k];
    if (na(fHH) || gt(h, fHH)) {
      fHH = h;
      xHH = x;
    }
    if (na(fLH) || lt(h, fLH)) {
      fLH = h;
      xLH = x;
    }
    if (na(fHL) || gt(l, fHL)) {
      fHL = l;
      xHL = x;
    }
    if (na(fLL) || lt(l, fLL)) {
      fLL = l;
      xLL = x;
    }
  }
  return { fHH, fLH, fHL, fLL, xHH, xLH, xHL, xLL };
}
function analyze(b, groups, thresh, sig, now) {
  let d = DIR_FLAT;
  let a = 0;
  let se = 0;
  let cu = NaN;
  let cd = NaN;
  const gm = b.gm;
  if (gm.length >= 2) {
    const g0 = gm[0];
    const g1 = gm[1];
    if (!na(g0) && !na(g1) && ne(g0, g1)) {
      const pd = gt(g0, g1) ? DIR_UP : DIR_DOWN;
      se = 1;
      if (groups > 2) {
        for (let k = 1; k <= groups - 2; k++) {
          if (k + 1 >= gm.length)
            break;
          const gA = gm[k];
          const gB = gm[k + 1];
          if (!na(gA) && !na(gB)) {
            if ((gt(gA, gB) ? DIR_UP : lt(gA, gB) ? DIR_DOWN : DIR_FLAT) === pd)
              se = k + 1;
            else
              break;
          } else {
            break;
          }
        }
      }
      if (gm.length > se)
        a = icsAngle(gm[se], b.cx[se], gm[0], b.cx[0], sig);
      d = le(Math.abs(a), thresh) ? DIR_FLAT : pd;
      if (se >= 1 && b.hi.length > se) {
        const e = extremes(b, se);
        if (d === DIR_UP) {
          cu = icsLine(e.fLH, e.xLH, e.fHH, e.xHH, now, sig);
          cd = icsLine(e.fLL, e.xLL, e.fHL, e.xHL, now, sig);
        } else if (d === DIR_DOWN) {
          cu = icsLine(e.fHH, e.xHH, e.fLH, e.xLH, now, sig);
          cd = icsLine(e.fHL, e.xHL, e.fLL, e.xLL, now, sig);
        } else {
          cu = nz(e.fHH);
          cd = nz(e.fLL);
        }
      }
    }
  }
  return { dir: d, angle: a, segEnd: se, chUpper: cu, chLower: cd };
}
var lineStyle = (s) => s === "Dashed" ? "dashed" : s === "Dotted" ? "dotted" : "solid";
var POSITIONS = {
  "Top Left": "top_left",
  "Top Center": "top_center",
  "Top Right": "top_right",
  "Middle Left": "middle_left",
  "Middle Center": "middle_center",
  "Middle Right": "middle_right",
  "Bottom Left": "bottom_left",
  "Bottom Center": "bottom_center",
  "Bottom Right": "bottom_right"
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const L = I18N[cfg.lang] ?? I18N_EN;
  const mintick = mintickOf(chart);
  const fmt = (x) => str.tostring(x, "mintick", mintick);
  const bgColor = backgroundColorOf(chart);
  const fgColor = foregroundColorOf(chart);
  const anchor = cfg.calcBar === "Live Bar" ? 0 : 1;
  const period = cfg.period;
  const groups = cfg.groups;
  const O = bars.map((b) => b.open);
  const H = bars.map((b) => b.high);
  const Lo = bars.map((b) => b.low);
  const C = bars.map((b) => b.close);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (arr) => Series.fromArray(bars, arr);
  const at = (arr, j) => j >= 0 && j < n ? arr[j] : NaN;
  const yzOR = [];
  const yzCO = [];
  const yzRS = [];
  for (let i = 0; i < n; i++) {
    const o = at(O, i - anchor);
    const h = at(H, i - anchor);
    const l = at(Lo, i - anchor);
    const c = at(C, i - anchor);
    yzOR.push(Math.log(o / nz(at(C, i - anchor - 1), o)));
    yzCO.push(Math.log(c / o));
    const ho = Math.log(h / o);
    const hc = Math.log(h / c);
    const lo = Math.log(l / o);
    const lc = Math.log(l / c);
    yzRS.push(ho * hc + lo * lc);
  }
  const len = cfg.sigmaLen;
  const sqOR = A(ta.variance(S(yzOR), len));
  const sqCO = A(ta.variance(S(yzCO), len));
  const sqRS = A(ta.sma(S(yzRS), len));
  const k = 0.34 / (1.34 + (len + 1) / Math.max(len - 1, 1));
  const sigma = sqOR.map((_, i) => {
    const sq = nz(sqOR[i]) + k * nz(sqCO[i]) + (1 - k) * nz(sqRS[i]);
    return Math.max(Math.sqrt(Math.max(sq, 0)), MIN_SIGMA);
  });
  const highS = S(H);
  const lowS = S(Lo);
  const hhP = A(ta.highest(highS, period));
  const llP = A(ta.lowest(lowS, period));
  const hhK = SCALES.map((p) => A(ta.highest(highS, p)));
  const llK = SCALES.map((p) => A(ta.lowest(lowS, p)));
  const blocksOf = (i, hh, ll, per, grp) => {
    const b = { gm: [], hi: [], lo: [], cx: [] };
    for (let g = 0; g < grp; g++) {
      const off = anchor + g * per;
      const hi = at(hh, i - off);
      const lo = at(ll, i - off);
      b.gm.push(gt(hi, 0) && gt(lo, 0) ? Math.exp((Math.log(hi) + Math.log(lo)) / 2) : NaN);
      b.hi.push(hi);
      b.lo.push(lo);
      b.cx.push(i - off - Math.trunc(per / 2));
    }
    return b;
  };
  const EMPTY = { dir: DIR_FLAT, angle: 0, segEnd: 0, chUpper: NaN, chLower: NaN };
  resetDrawings({ line: 50, label: 50, box: 20 });
  const upLn = varDrawing();
  const loLn = varDrawing();
  const upPj = varDrawing();
  const loPj = varDrawing();
  const chFill = varDrawing();
  const pjFill = varDrawing();
  const lbl = varDrawing();
  const mkUp = varDrawing();
  const mkLo = varDrawing();
  const angLn = varDrawing();
  const angPj = varDrawing();
  const alertWarn = varDrawing();
  let dash;
  let blkBoxes = [];
  let blkHiLns = [];
  let blkLoLns = [];
  let blkGmLbs = [];
  let blkGmLns = [];
  const lastConfirmed = lastBarConfirmedOf(chart);
  const lastHistory = lastConfirmed ? n - 1 : n - 2;
  const tf = chartTimeframe(bars, chart);
  const tfInfo = tf !== "" ? timeframe.info(tf) : void 0;
  const tfS = tfInfo?.isseconds ? "s" : tfInfo?.isminutes ? "m" : "";
  const dClr = (d) => d === DIR_UP ? cfg.clrUp : d === DIR_DOWN ? cfg.clrDn : cfg.clrRng;
  const dStr = (d) => d === DIR_UP ? `\u25B2 ${L.dir_up}` : d === DIR_DOWN ? `\u25BC ${L.dir_dn}` : `\u25C8 ${L.dir_rng}`;
  const fClr = (d) => d === DIR_UP ? cfg.fillUp : d === DIR_DOWN ? cfg.fillDn : cfg.fillRng;
  const bgTransparent = String(color.new(bgColor, 100));
  let boState = ST_INSIDE;
  let boConfirm = false;
  let boDistanced = false;
  let boGapped = false;
  let boPrice = NaN;
  let rtPrice = NaN;
  let prevBDir = DIR_FLAT;
  let retFrom = 0;
  const angPlot = [];
  const agreePlot = [];
  const posPlot = [];
  const hDir = [];
  const hState = [];
  const hConfirm = [];
  const hGapped = [];
  const hRetFrom = [];
  const hReset = [];
  const hUp = [];
  const hDn = [];
  const hFlat = [];
  for (let i = 0; i < n; i++) {
    const trSig = Math.max(nz(sigma[i], MIN_SIGMA), MIN_SIGMA);
    const now = i - anchor;
    const cA = at(C, i - anchor);
    const ok = i >= groups * period + anchor;
    const blk = ok ? blocksOf(i, hhP, llP, period, groups) : { gm: [], hi: [], lo: [], cx: [] };
    const prim = ok ? analyze(blk, groups, cfg.thresh, trSig, now) : EMPTY;
    const dir = prim.dir;
    const ang = prim.angle;
    const seg = prim.segEnd;
    const chUp = prim.chUpper;
    const chLo = prim.chLower;
    const trends = SCALES.map((p, s) => i >= groups * p + anchor ? analyze(blocksOf(i, hhK[s], llK[s], p, groups), groups, cfg.thresh, trSig, now) : EMPTY);
    let cUp = 0;
    let cDn = 0;
    let cFlat = 0;
    for (const t of trends) {
      if (t.dir === DIR_UP)
        cUp += 1;
      else if (t.dir === DIR_DOWN)
        cDn += 1;
      else
        cFlat += 1;
    }
    const extPos = icsPos(nz(cA), chLo, chUp, trSig);
    const distUp = !na(chUp) && gt(nz(cA), 0) && gt(chUp, 0) && gt(trSig, MIN_SIGMA) ? Math.abs(Math.log(nz(cA)) - Math.log(chUp)) / trSig : 0;
    const distDn = !na(chLo) && gt(nz(cA), 0) && gt(chLo, 0) && gt(trSig, MIN_SIGMA) ? Math.abs(Math.log(nz(cA)) - Math.log(chLo)) / trSig : 0;
    let dirReset = false;
    if (ok && !na(chUp) && !na(chLo)) {
      const dirChg = dir !== prevBDir && prevBDir !== DIR_FLAT;
      prevBDir = dir;
      if (dirChg) {
        dirReset = true;
        boState = ST_INSIDE;
        boConfirm = false;
        boDistanced = false;
        boGapped = false;
        boPrice = NaN;
        rtPrice = NaN;
        retFrom = 0;
      } else if (boState === ST_INSIDE) {
        if (gt(extPos, 1)) {
          boState = ST_BO_UP;
          boPrice = chUp;
          boConfirm = false;
          boDistanced = false;
          boGapped = false;
          rtPrice = NaN;
          retFrom = 0;
        } else if (lt(extPos, 0)) {
          boState = ST_BO_DN;
          boPrice = chLo;
          boConfirm = false;
          boDistanced = false;
          boGapped = false;
          rtPrice = NaN;
          retFrom = 0;
        }
      } else if (boState === ST_BO_UP) {
        if (ge(distUp, 1))
          boDistanced = true;
        if (lt(extPos, 0)) {
          boState = ST_BO_DN;
          boPrice = chLo;
          boConfirm = false;
          boDistanced = false;
          boGapped = true;
          rtPrice = NaN;
          retFrom = 0;
        } else if (le(extPos, 1)) {
          boState = ST_INSIDE;
          retFrom = 1;
          boConfirm = false;
          boDistanced = false;
          boGapped = false;
        } else if (boDistanced && lt(distUp, 1)) {
          boState = ST_RT_UP;
          rtPrice = nz(cA);
          boGapped = false;
        }
      } else if (boState === ST_RT_UP) {
        if (lt(extPos, 0)) {
          boState = ST_BO_DN;
          boPrice = chLo;
          boConfirm = false;
          boDistanced = false;
          boGapped = true;
          rtPrice = NaN;
          retFrom = 0;
        } else if (le(extPos, 1)) {
          boState = ST_INSIDE;
          retFrom = 1;
          boConfirm = false;
          boDistanced = false;
          boGapped = false;
        } else if (ge(distUp, 1)) {
          boState = ST_BO_UP;
          boConfirm = true;
          boDistanced = true;
          boGapped = false;
        }
      } else if (boState === ST_BO_DN) {
        if (ge(distDn, 1))
          boDistanced = true;
        if (gt(extPos, 1)) {
          boState = ST_BO_UP;
          boPrice = chUp;
          boConfirm = false;
          boDistanced = false;
          boGapped = true;
          rtPrice = NaN;
          retFrom = 0;
        } else if (ge(extPos, 0)) {
          boState = ST_INSIDE;
          retFrom = -1;
          boConfirm = false;
          boDistanced = false;
          boGapped = false;
        } else if (boDistanced && lt(distDn, 1)) {
          boState = ST_RT_DN;
          rtPrice = nz(cA);
          boGapped = false;
        }
      } else if (boState === ST_RT_DN) {
        if (gt(extPos, 1)) {
          boState = ST_BO_UP;
          boPrice = chUp;
          boConfirm = false;
          boDistanced = false;
          boGapped = true;
          rtPrice = NaN;
          retFrom = 0;
        } else if (ge(extPos, 0)) {
          boState = ST_INSIDE;
          retFrom = -1;
          boConfirm = false;
          boDistanced = false;
          boGapped = false;
        } else if (ge(distDn, 1)) {
          boState = ST_BO_DN;
          boConfirm = true;
          boDistanced = true;
          boGapped = false;
        }
      }
    }
    angPlot.push(ang);
    agreePlot.push(cUp - cDn);
    posPlot.push(extPos * 100);
    hDir.push(dir);
    hState.push(boState);
    hConfirm.push(boConfirm);
    hGapped.push(boGapped);
    hRetFrom.push(retFrom);
    hReset.push(dirReset);
    hUp.push(cUp);
    hDn.push(cDn);
    hFlat.push(cFlat);
    const isLast = i === n - 1;
    if (i !== lastHistory && !isLast)
      continue;
    setDrawingBar(i, isLast, n - 1);
    for (const v of [upLn, loLn, upPj, loPj, angLn, angPj]) {
      if (v.value)
        line.delete(v.value);
      v.value = void 0;
    }
    for (const v of [chFill, pjFill]) {
      if (v.value)
        linefill.delete(v.value);
      v.value = void 0;
    }
    for (const v of [lbl, mkUp, mkLo]) {
      if (v.value)
        label.delete(v.value);
      v.value = void 0;
    }
    for (const bx of blkBoxes)
      box.delete(bx);
    blkBoxes = [];
    for (const ln of blkHiLns)
      line.delete(ln);
    blkHiLns = [];
    for (const ln of blkLoLns)
      line.delete(ln);
    blkLoLns = [];
    for (const lb of blkGmLbs)
      label.delete(lb);
    blkGmLbs = [];
    for (const ln of blkGmLns)
      line.delete(ln);
    blkGmLns = [];
    if (cfg.showBlk && ok && blk.gm.length >= 1) {
      let pvGmY = NaN;
      let pvGmX = NaN;
      const nBlk = Math.min(groups, blk.gm.length);
      for (let g = 0; g < nBlk; g++) {
        const bOff = anchor + g * period;
        const bRight = i - bOff;
        const bLeft = bRight - period + 1;
        const bHi = blk.hi[g];
        const bLo = blk.lo[g];
        const bGm = blk.gm[g];
        const bCx = blk.cx[g];
        if (!na(bHi) && !na(bLo)) {
          const cBlk = g % 2 === 0 ? cfg.blkClr1 : cfg.blkClr2;
          blkBoxes.push(box.new(
            bLeft,
            bHi,
            bRight,
            bLo,
            String(color.new(cBlk, Math.max(cfg.blkTr - 25, 0))),
            1,
            "dashed",
            void 0,
            void 0,
            String(color.new(cBlk, cfg.blkTr))
          ));
          blkHiLns.push(line.new(
            bLeft,
            bHi,
            bRight,
            bHi,
            "bar_index",
            "none",
            String(color.new(cfg.blkHiClr, 40)),
            "dashed",
            1
          ));
          blkLoLns.push(line.new(
            bLeft,
            bLo,
            bRight,
            bLo,
            "bar_index",
            "none",
            String(color.new(cfg.blkLoClr, 40)),
            "dashed",
            1
          ));
        }
        if (!na(bGm) && !na(bCx)) {
          const gmTip = `Block ${str.tostring(g)}
Hi: ${fmt(nz(bHi))}
Lo: ${fmt(nz(bLo))}
GM: ${fmt(bGm)}
Bars: ${str.tostring(bLeft)}..${str.tostring(bRight)}`;
          blkGmLbs.push(label.new(
            bCx,
            bGm,
            "\u25C6",
            "bar_index",
            "price",
            bgTransparent,
            "label_center",
            cfg.blkGmClr,
            Math.max(cfg.dashSz - 2, 6),
            void 0,
            gmTip
          ));
          if (!na(pvGmY) && !na(pvGmX)) {
            blkGmLns.push(line.new(
              bCx,
              bGm,
              pvGmX,
              pvGmY,
              "bar_index",
              "none",
              String(color.new(cfg.blkGmClr, 30)),
              "solid",
              2
            ));
          }
          pvGmY = bGm;
          pvGmX = bCx;
        }
      }
    }
    if (cfg.showCh && ok && seg >= 1 && blk.hi.length > seg) {
      const e = extremes(blk, seg);
      const sLx = blk.cx[seg];
      const sRx = blk.cx[0];
      let uY1, uY2, lY1, lY2;
      if (dir === DIR_UP) {
        uY1 = icsLine(e.fLH, e.xLH, e.fHH, e.xHH, sLx, trSig);
        uY2 = icsLine(e.fLH, e.xLH, e.fHH, e.xHH, sRx, trSig);
        lY1 = icsLine(e.fLL, e.xLL, e.fHL, e.xHL, sLx, trSig);
        lY2 = icsLine(e.fLL, e.xLL, e.fHL, e.xHL, sRx, trSig);
      } else if (dir === DIR_DOWN) {
        uY1 = icsLine(e.fHH, e.xHH, e.fLH, e.xLH, sLx, trSig);
        uY2 = icsLine(e.fHH, e.xHH, e.fLH, e.xLH, sRx, trSig);
        lY1 = icsLine(e.fHL, e.xHL, e.fLL, e.xLL, sLx, trSig);
        lY2 = icsLine(e.fHL, e.xHL, e.fLL, e.xLL, sRx, trSig);
      } else {
        uY1 = nz(e.fHH);
        uY2 = nz(e.fHH);
        lY1 = nz(e.fLL);
        lY2 = nz(e.fLL);
      }
      const chClr = dClr(dir);
      const ax = i - anchor;
      const uYa = icsLine(uY1, sLx, uY2, sRx, ax, trSig);
      const lYa = icsLine(lY1, sLx, lY2, sRx, ax, trSig);
      let seX = ax;
      let pjOk = true;
      if (gt(uY1, lY1) && le(uYa, lYa) && gt(trSig, MIN_SIGMA)) {
        const gsL = Math.log(uY1) / trSig - Math.log(lY1) / trSig;
        const gsR = Math.log(lYa) / trSig - Math.log(uYa) / trSig;
        const gsD = gsL + gsR;
        if (gt(gsD, 1e-10))
          seX = sLx + Math.trunc(math.round(gsL / gsD * (ax - sLx)));
        pjOk = false;
      }
      const uSE = icsLine(uY1, sLx, uY2, sRx, seX, trSig);
      const lSE = icsLine(lY1, sLx, lY2, sRx, seX, trSig);
      if (seX > sLx) {
        upLn.value = line.new(sLx, uY1, seX, uSE, "bar_index", "none", chClr, lineStyle(cfg.chSty), cfg.chW);
        loLn.value = line.new(sLx, lY1, seX, lSE, "bar_index", "none", chClr, lineStyle(cfg.chSty), cfg.chW);
      }
      let eX = ax + cfg.pjOff;
      let uYe = icsLine(uY1, sLx, uY2, sRx, eX, trSig);
      let lYe = icsLine(lY1, sLx, lY2, sRx, eX, trSig);
      if (pjOk) {
        if (gt(uYa, lYa) && lt(uYe, lYe) && gt(trSig, MIN_SIGMA)) {
          const cgA = Math.log(uYa) / trSig - Math.log(lYa) / trSig;
          const cgE = Math.log(uYe) / trSig - Math.log(lYe) / trSig;
          const cgD = cgA - cgE;
          if (gt(cgD, 1e-10)) {
            eX = ax + Math.trunc(math.round(cgA / cgD * cfg.pjOff));
            uYe = icsLine(uY1, sLx, uY2, sRx, eX, trSig);
            lYe = icsLine(lY1, sLx, lY2, sRx, eX, trSig);
          }
        }
        upPj.value = line.new(ax, uYa, eX, uYe, "bar_index", "none", chClr, lineStyle(cfg.pjSty), cfg.pjW);
        loPj.value = line.new(ax, lYa, eX, lYe, "bar_index", "none", chClr, lineStyle(cfg.pjSty), cfg.pjW);
      }
      if (cfg.showFill) {
        const fc = String(color.new(fClr(dir), cfg.fillTr));
        if (upLn.value && loLn.value)
          chFill.value = linefill.new(upLn.value, loLn.value, fc);
        if (upPj.value && loPj.value)
          pjFill.value = linefill.new(upPj.value, loPj.value, fc);
      }
      const extAt1 = icsPos(cA, lYa, uYa, trSig);
      const extPctTip = math.round(extAt1 * 100);
      const extTipSign = gt(extPctTip, 100) ? "+" : "";
      const tip = `${L.lbl_close}[${str.tostring(anchor)}]: ${fmt(cA)}
${L.lbl_ceiling} \u25B2: ${fmt(uYa)}
${L.lbl_floor} \u25BC: ${fmt(lYa)}
${L.lbl_ext}: ${extTipSign}${str.tostring(extPctTip, "#")}%`;
      const mkSize = Math.max(cfg.dashSz - 4, 6);
      mkUp.value = label.new(
        ax,
        uYa,
        "\u25C6",
        "bar_index",
        "price",
        bgTransparent,
        "label_center",
        "#5b9bd5",
        mkSize,
        void 0,
        tip
      );
      mkLo.value = label.new(
        ax,
        lYa,
        "\u25C6",
        "bar_index",
        "price",
        bgTransparent,
        "label_center",
        "#5b9bd5",
        mkSize,
        void 0,
        tip
      );
      const dTxt = dStr(dir);
      const aTxt = `${ge(ang, 0) ? "+" : ""}${str.tostring(ang, "#.#")}\xB0`;
      if (cfg.showAngLbl) {
        let lblX = Math.trunc((sLx + eX) / 2);
        let lblY = gt(uY1, 0) && gt(uYe, 0) ? Math.sqrt(uY1 * uYe) : (uY1 + uYe) / 2;
        if (cfg.showAng && blk.gm.length > seg && seg >= 1) {
          lblX = i - anchor + cfg.pjOff;
          lblY = icsLine(blk.gm[seg], blk.cx[seg], blk.gm[0], blk.cx[0], lblX, trSig);
        }
        lbl.value = label.new(
          lblX,
          lblY,
          `${dTxt} ${aTxt}`,
          "bar_index",
          "price",
          String(color.new(bgColor, 60)),
          "label_down",
          cfg.showAng ? cfg.angClr : chClr,
          Math.max(cfg.dashSz - 2, 6),
          void 0,
          `${L.lbl_trend_tip}: ${dTxt}
${L.lbl_angle}: ${aTxt}
${L.lbl_blocks}: ${str.tostring(seg + 1)}`
        );
      }
    }
    if (cfg.showAng && ok && seg >= 1 && blk.gm.length > seg) {
      const aGmOld = blk.gm[seg];
      const aGmNew = blk.gm[0];
      const aCxOld = blk.cx[seg];
      const aCxNew = blk.cx[0];
      angLn.value = line.new(aCxOld, aGmOld, aCxNew, aGmNew, "bar_index", "none", cfg.angClr, "solid", 2);
      const aPjX = i - anchor + cfg.pjOff;
      const aPjY = icsLine(aGmOld, aCxOld, aGmNew, aCxNew, aPjX, trSig);
      angPj.value = line.new(aCxNew, aGmNew, aPjX, aPjY, "bar_index", "none", cfg.angClr, "dotted", 2);
    }
    if (dash) {
      table.delete(dash);
      dash = void 0;
    }
    if (cfg.showDash) {
      const sz = Math.max(cfg.dashSz, 6);
      const szSm = Math.max(sz - 2, 6);
      const szXs = Math.max(sz - 4, 6);
      const bg = String(color.new(bgColor, 20));
      const bgHd = String(color.new(bgColor, 10));
      const bdr = String(color.new(fgColor, 85));
      const fg = fgColor;
      const fg2 = String(color.new(fgColor, 40));
      const EMPTY_TEXT = "#363A45";
      const t = table.new(POSITIONS[cfg.dashPos] ?? "top_right", 7, 5, bg, bdr, 1, bdr, 1);
      dash = t;
      table.cell(
        t,
        0,
        0,
        `ST-EP06 \xB7 #${tickerOf(chart)} \xB7 ${tf}${tfS}     ${fmt(C[i])} ${currencyOf(chart)}`,
        0,
        0,
        fg,
        "left",
        void 0,
        szSm,
        bgHd,
        L.tip_header
      );
      for (let c = 1; c <= 6; c++)
        table.cell(t, c, 0, "", 0, 0, EMPTY_TEXT, void 0, void 0, void 0, bgHd);
      table.merge_cells(t, 0, 0, 6, 0);
      table.cell(t, 0, 1, L.lbl_period, 0, 0, fg2, "left", void 0, szXs, bg, L.tip_period);
      for (let c = 0; c <= 5; c++) {
        table.cell(t, c + 1, 1, str.tostring(SCALES[c]), 0, 0, "#5b9bd5", "center", void 0, szXs, bg);
      }
      table.cell(t, 0, 2, L.lbl_trend, 0, 0, fg2, "left", void 0, szXs, bg, L.tip_trend);
      for (let c = 0; c <= 5; c++) {
        const tr = trends[c];
        table.cell(t, c + 1, 2, dStr(tr.dir), 0, 0, dClr(tr.dir), "center", void 0, szXs, bg);
      }
      const chUpStr = !na(chUp) ? fmt(chUp) : "\u2014";
      const chLoStr = !na(chLo) ? fmt(chLo) : "\u2014";
      const agCnt = cUp > cDn ? cUp : cDn > cUp ? cDn : cFlat;
      const agDir = cUp > cDn ? L.dir_up : cDn > cUp ? L.dir_dn : L.dir_rng;
      table.cell(
        t,
        0,
        3,
        `${L.lbl_agreement}: ${str.tostring(agCnt)}/6 ${agDir}  \u25B2 ${chUpStr}  \u25BC ${chLoStr}`,
        0,
        0,
        fg2,
        "left",
        void 0,
        szXs,
        bg,
        L.tip_agreement
      );
      for (let c = 1; c <= 6; c++)
        table.cell(t, c, 3, "", 0, 0, EMPTY_TEXT, void 0, void 0, void 0, bg);
      table.merge_cells(t, 0, 3, 6, 3);
      let stLine1 = "";
      let stLine2 = "";
      let stClr = String(color.new("#888888", 0));
      const flPct = math.round(Math.max(0, Math.min(extPos, 1)) * 100);
      const clPct = 100 - flPct;
      const abPct = math.round((extPos - 1) * 100);
      const blPct = math.round(Math.abs(Math.min(extPos, 0)) * 100);
      if (boState === ST_BO_UP) {
        stClr = cfg.clrUp;
        stLine1 = `${L.st_bo_up}${boConfirm ? " \u2713" : ""}${boGapped ? ` ${L.conn_gap}` : ""} ${L.conn_at} ${fmt(nz(boPrice))}`;
        if (boConfirm && !na(rtPrice))
          stLine1 = `${stLine1} ${L.conn_retested} ${fmt(nz(rtPrice))}`;
        stLine2 = `${str.tostring(abPct, "#")}${L.dist_above_ceiling}`;
      } else if (boState === ST_RT_UP) {
        stClr = String(color.new("#EF9F27", 0));
        stLine1 = `${L.st_rt_up_broke_at} ${fmt(nz(boPrice))}`;
        stLine2 = `${L.conn_now} ${fmt(nz(cA))} \xB7 ${str.tostring(abPct, "#")}${L.dist_above_ceiling}`;
      } else if (boState === ST_BO_DN) {
        stClr = cfg.clrDn;
        stLine1 = `${L.st_bo_dn}${boConfirm ? " \u2713" : ""}${boGapped ? ` ${L.conn_gap}` : ""} ${L.conn_at} ${fmt(nz(boPrice))}`;
        if (boConfirm && !na(rtPrice))
          stLine1 = `${stLine1} ${L.conn_retested} ${fmt(nz(rtPrice))}`;
        stLine2 = `${str.tostring(blPct, "#")}${L.dist_below_floor}`;
      } else if (boState === ST_RT_DN) {
        stClr = String(color.new("#EF9F27", 0));
        stLine1 = `${L.st_rt_dn_broke_at} ${fmt(nz(boPrice))}`;
        stLine2 = `${L.conn_now} ${fmt(nz(cA))} \xB7 ${str.tostring(blPct, "#")}${L.dist_below_floor}`;
      } else {
        stClr = retFrom !== 0 || dirReset ? String(color.new("#5b9bd5", 0)) : String(color.new("#888888", 0));
        stLine1 = dirReset ? L.st_inside_dir_ch : retFrom === 1 ? L.st_inside_fail_up : retFrom === -1 ? L.st_inside_fail_dn : L.st_inside;
        stLine2 = `${str.tostring(flPct, "#")}${L.dist_from_floor} \xB7 ${str.tostring(clPct, "#")}${L.dist_to_ceiling}`;
      }
      table.cell(t, 0, 4, `${stLine1} \xB7 ${stLine2}`, 0, 0, stClr, "left", void 0, szXs, bg, L.tip_narrative);
      for (let c = 1; c <= 6; c++)
        table.cell(t, c, 4, "", 0, 0, EMPTY_TEXT, void 0, void 0, void 0, bg);
      table.merge_cells(t, 0, 4, 6, 4);
    }
    if (isLast) {
      if (alertWarn.value)
        label.delete(alertWarn.value);
      alertWarn.value = void 0;
      if (cfg.enableAlerts && anchor !== 0) {
        alertWarn.value = label.new(
          i,
          H[i],
          `\u26A0  ${L.alert_warn}`,
          "bar_index",
          "abovebar",
          String(color.new("#EF9F27", 0)),
          "label_down",
          "#FFFFFF",
          Math.max(cfg.dashSz, 6),
          void 0,
          L.alert_warn_tip
        );
      }
    }
  }
  setDrawingBar(null);
  const active = cfg.enableAlerts && anchor === 0;
  const flags = alertConditions.map(() => []);
  for (let i = 0; i < n; i++) {
    const p = i > 0;
    const f = [
      hDir[i] === DIR_UP && p && hDir[i - 1] !== DIR_UP,
      hDir[i] === DIR_DOWN && p && hDir[i - 1] !== DIR_DOWN,
      hDir[i] === DIR_FLAT && p && hDir[i - 1] !== DIR_FLAT,
      hState[i] === ST_BO_UP && p && hState[i - 1] !== ST_BO_UP,
      hConfirm[i] && !(p && hConfirm[i - 1]) && hState[i] === ST_BO_UP,
      hState[i] === ST_BO_DN && p && hState[i - 1] !== ST_BO_DN,
      hConfirm[i] && !(p && hConfirm[i - 1]) && hState[i] === ST_BO_DN,
      hState[i] === ST_RT_UP && p && hState[i - 1] !== ST_RT_UP,
      hState[i] === ST_RT_DN && p && hState[i - 1] !== ST_RT_DN,
      hGapped[i] && !(p && hGapped[i - 1]) && hState[i] === ST_BO_UP,
      hGapped[i] && !(p && hGapped[i - 1]) && hState[i] === ST_BO_DN,
      hRetFrom[i] === 1 && p && hRetFrom[i - 1] !== 1,
      hRetFrom[i] === -1 && p && hRetFrom[i - 1] !== -1,
      hReset[i],
      hUp[i] === 6 && p && hUp[i - 1] !== 6,
      hUp[i] === 5 && p && hUp[i - 1] !== 5,
      hDn[i] === 6 && p && hDn[i - 1] !== 6,
      hDn[i] === 5 && p && hDn[i - 1] !== 5,
      hFlat[i] >= 4 && p && hFlat[i - 1] < 4
    ];
    f.forEach((v, j) => flags[j].push(active && v));
  }
  const plot = (vals) => vals.map((v, i) => ({ time: bars[i].time, value: na(v) ? NaN : v }));
  const out = drawingOutputs(bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: plot(angPlot), plot1: plot(agreePlot), plot2: plot(posPlot) },
    lines: out.lines ?? [],
    linefills: out.linefills ?? [],
    labels: out.labels ?? [],
    boxes: out.boxes ?? [],
    tables: out.tables ?? [],
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var SmartTraderEpisode06IsotropicTrendLines = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  drawingKinds
};
export {
  SmartTraderEpisode06IsotropicTrendLines,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
