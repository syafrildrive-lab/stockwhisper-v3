'use client';
// Chart Settings StockWhisper: modal, penyimpanan, penerapan ke Lightweight Charts
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const KEY = 'sw_chart_settings_v1';
const BLUE = '#00aaf5', CLEAR = 'rgba(0,0,0,0)';
const STYLE = { Solid: 0, Dotted: 1, Dashed: 2 };
const candle = () => ({ on: true, up: '#12c22c', down: '#e60039' });
export const DEFAULTS = {
  prevClose: false, body: candle(), outline: candle(), wick: candle(),
  terang: { bg: '#ffffff', grid: '#e0e3e6' }, gelap: { bg: '#131722', grid: '#363a45' },
  lines: 'Both', opacity: 60, sessionBreaks: true, textSize: 11, watermark: false,
  lastLine: true, highLow: true, labelNames: true, indValues: true,
  space: 10, cross: '#758087', crossStyle: 'Dashed',
  logo: true, company: true, ohlc: true, volume: true, ret: true, inputs: true, values: true,
};
const merge = (x) => {
  const o = { ...DEFAULTS, ...x };
  ['body', 'outline', 'wick', 'terang', 'gelap'].forEach((k) => { o[k] = { ...DEFAULTS[k], ...x?.[k] }; });
  return o;
};

export function useChartSettings() {
  const [saved, setSaved] = useState(DEFAULTS);
  const [draft, setDraft] = useState(null);
  useEffect(() => { try { setSaved(merge(JSON.parse(localStorage.getItem(KEY)))); } catch {} }, []);
  return {
    s: draft || saved, isOpen: !!draft,
    open: () => setDraft(saved),
    set: (p) => setDraft((d) => ({ ...d, ...p })),
    cancel: () => setDraft(null),
    reset: () => setDraft(DEFAULTS),
    done: () => {
      setSaved(draft);
      try { localStorage.setItem(KEY, JSON.stringify(draft)); } catch {}
      setDraft(null);
    },
  };
}

// Panggil SETELAH effect yang membuat chart dan mengisi data
export function useApplyChartSettings({ chartRef, candleRef, candles, indicatorSeries = [], s, terang, hollow }) {
  const painted = useRef(false);
  const offset = useRef([]);
  useEffect(() => {
    const chart = chartRef.current, series = candleRef.current;
    if (!chart || !series || !candles?.length) return;
    const ts = chart.timeScale(), t = s[terang ? 'terang' : 'gelap'];
    const color = t.grid + Math.round(s.opacity * 2.55).toString(16).padStart(2, '0');
    const cross = { color: s.cross, style: STYLE[s.crossStyle] };
    chart.applyOptions({
      layout: { background: { type: 'solid', color: t.bg }, fontSize: s.textSize },
      grid: {
        horzLines: { color, visible: s.lines === 'Both' || s.lines === 'Horizontal' },
        vertLines: { color, visible: s.lines === 'Both' || s.lines === 'Vertical' },
      },
      crosshair: { vertLine: cross, horzLine: cross },
      ...(offset.current[0] !== candles || offset.current[1] !== s.space ? { timeScale: { rightOffset: s.space } } : {}),
    });
    offset.current = [candles, s.space];
    series.applyOptions({
      upColor: !hollow && s.body.on ? s.body.up : CLEAR, downColor: s.body.on ? s.body.down : CLEAR,
      borderVisible: hollow || s.outline.on, borderUpColor: s.outline.up, borderDownColor: s.outline.down,
      wickVisible: s.wick.on, wickUpColor: s.wick.up, wickDownColor: s.wick.down,
      priceLineVisible: s.lastLine, title: s.labelNames ? 'Last' : '',
    });
    indicatorSeries.forEach((x) => x?.applyOptions({ lastValueVisible: s.indValues }));
    if (["Candlestick", "Bar"].includes(series.seriesType()) && (s.prevClose || painted.current)) {
      series.setData(candles.map((c, i) => {
        if (!s.prevClose) return c;
        const k = c.close >= (i ? candles[i - 1].close : c.open) ? 'up' : 'down';
        return { ...c, color: s.body.on && !(hollow && k === 'up') ? s.body[k] : CLEAR, borderColor: s.outline[k], wickColor: s.wick[k] };
      }));
      painted.current = s.prevClose;
    }
    const lines = [];
    const highLow = () => {
      lines.splice(0).forEach((l) => series.removePriceLine(l));
      const r = ts.getVisibleLogicalRange();
      if (!s.highLow || !r) return;
      const v = candles.slice(Math.max(0, Math.ceil(r.from)), Math.max(0, Math.floor(r.to) + 1));
      if (!v.length) return;
      [['High', Math.max(...v.map((c) => c.high))], ['Low', Math.min(...v.map((c) => c.low))]].forEach(([name, price]) =>
        lines.push(series.createPriceLine({ price, color: '#9aa0a6', lineWidth: 1, lineStyle: 1, axisLabelVisible: true, title: s.labelNames ? name : '' })));
    };
    highLow();
    ts.subscribeVisibleLogicalRangeChange(highLow);
    return () => {
      try { ts.unsubscribeVisibleLogicalRangeChange(highLow); lines.forEach((l) => series.removePriceLine(l)); } catch {}
    };
  }, [s, terang, candles, indicatorSeries.length]);
}

// Taruh di dalam pembungkus chart yang position: relative
export function ChartOverlay({ chartRef, candles, s, terang, symbol }) {
  const [breaks, setBreaks] = useState([]);
  useEffect(() => {
    const ts = chartRef.current?.timeScale();
    if (!ts) return;
    const day = (c) => Math.floor(c.time / 86400);
    const intraday = typeof candles?.[0]?.time === 'number' && candles.some((c, i) => i && day(c) === day(candles[i - 1]));
    const starts = s.sessionBreaks && intraday ? candles.filter((c, i) => i && day(c) !== day(candles[i - 1])) : [];
    const draw = () => setBreaks(starts.map((c) => ts.timeToCoordinate(c.time))
      .filter((x) => x != null).map((x) => x - ts.options().barSpacing / 2));
    draw();
    ts.subscribeVisibleLogicalRangeChange(draw);
    return () => { try { ts.unsubscribeVisibleLogicalRangeChange(draw); } catch {} };
  }, [candles, s.sessionBreaks, s.space]);
  const full = { position: 'absolute', inset: 0 };
  return (
    <div style={{ ...full, pointerEvents: 'none', zIndex: 2, overflow: 'hidden' }}>
      {breaks.map((x, i) => <div key={i} style={{ position: 'absolute', left: x, top: 0, bottom: 26, borderLeft: `1px dashed ${BLUE}66` }} />)}
      {s.watermark && <div style={{ ...full, display: 'grid', placeItems: 'center', font: '700 56px sans-serif', color: terang ? '#0000000f' : '#ffffff12' }}>{symbol}</div>}
    </div>
  );
}

const Icon = ({ d }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

export function ChartSettingsButton({ onClick, className, style }) {
  return (
    <button type="button" aria-label="Chart settings" onClick={onClick} className={className} style={style}>
      <Icon d="M12 2l8.5 5v10L12 22l-8.5-5V7zM12 15a3 3 0 100-6 3 3 0 000 6z" />
    </button>
  );
}

export function ChartSettingsModal({ c, terang }) {
  const [tab, setTab] = useState('Symbol');
  if (!c.isOpen) return null;
  const { s, set } = c;
  const theme = terang ? 'terang' : 'gelap';
  const th = terang
    ? { bg: '#ffffff', fg: '#1b1d21', dim: '#858b94', line: '#e3e5e8', soft: '#e3f6ff' }
    : { bg: '#1e222d', fg: '#e6e8ea', dim: '#8f95a0', line: '#3a3f4b', soft: '#0e3a52' };
  const flex = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 };
  const btn = { border: `1px solid ${th.line}`, borderRadius: 8, padding: '9px 16px', background: 'transparent', color: th.fg };
  const row = (label, control, note) => (
    <div style={{ ...flex, padding: '8px 0' }}>
      <div>{label}{note && <div style={{ fontSize: 11, color: th.dim }}>{note}</div>}</div>
      {control}
    </div>
  );
  const head = (t) => <div style={{ fontSize: 11, fontWeight: 700, color: th.dim, borderBottom: `1px solid ${th.line}`, padding: '14px 0 6px' }}>{t}</div>;
  const sw = (k, label, note) => row(label, (
    <button type="button" role="switch" aria-label={label} aria-checked={s[k]} onClick={() => set({ [k]: !s[k] })}
      style={{ flexShrink: 0, width: 38, height: 22, borderRadius: 11, border: 0, padding: 2, background: s[k] ? BLUE : th.line }}>
      <span style={{ display: 'block', width: 18, height: 18, borderRadius: 9, background: '#fff', transform: `translateX(${s[k] ? 16 : 0}px)`, transition: '.15s' }} />
    </button>
  ), note);
  const seg = (k, options) => (
    <div style={{ display: 'flex', border: `1px solid ${th.line}`, borderRadius: 8, padding: 2 }}>
      {options.map((o) => (
        <button type="button" key={o} onClick={() => set({ [k]: o })}
          style={{ border: 0, borderRadius: 6, padding: '6px 8px', fontSize: 12, background: s[k] === o ? th.soft : 'transparent', color: s[k] === o ? BLUE : th.fg }}>{o}</button>
      ))}
    </div>
  );
  const pick = (value, onChange, label) => <input type="color" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} style={{ width: 34, height: 32, padding: 0, border: 0, background: 'none' }} />;
  const themed = (f) => pick(s[theme][f], (v) => set({ [theme]: { ...s[theme], [f]: v } }), f);
  const range = (k, max, unit = '') => (
    <div style={{ ...flex, gap: 8 }}>
      <input type="range" min="0" max={max} value={s[k]} onChange={(e) => set({ [k]: +e.target.value })} style={{ width: 120, accentColor: BLUE }} />
      <span style={{ fontSize: 12, color: th.dim, width: 34, textAlign: 'right' }}>{s[k]}{unit}</span>
    </div>
  );
  const note = `(${terang ? 'light' : 'dark'} theme)`;
  const pages = {
    Symbol: <>
      {sw('prevClose', 'Colour by the previous close')}
      <div style={{ ...flex, fontSize: 11, fontWeight: 700, color: th.dim, borderBottom: `1px solid ${th.line}`, padding: '14px 0 6px' }}>
        <span style={{ flex: 1 }}>CANDLES</span><span style={{ width: 34 }}>UP</span><span style={{ width: 34 }}>DOWN</span>
      </div>
      {['Body', 'Outline', 'Wick'].map((name) => {
        const k = name.toLowerCase(), put = (p) => set({ [k]: { ...s[k], ...p } });
        return (
          <div key={name} style={{ ...flex, padding: '4px 0' }}>
            <label style={{ flex: 1 }}><input type="checkbox" checked={s[k].on} onChange={(e) => put({ on: e.target.checked })} style={{ accentColor: BLUE, marginRight: 8 }} />{name}</label>
            {pick(s[k].up, (up) => put({ up }), `${name} up`)}
            {pick(s[k].down, (down) => put({ down }), `${name} down`)}
          </div>
        );
      })}
    </>,
    Canvas: <>
      {row('Background', themed('bg'), note)}
      {head('GRID')}
      {row('Lines', seg('lines', ['Both', 'Horizontal', 'Vertical', 'None']))}
      {row('Colour', themed('grid'), note)}
      {row('Opacity', range('opacity', 100, '%'))}
      {sw('sessionBreaks', 'Session breaks', '(intraday)')}
      {head('TEXT')}
      {row('Size', seg('textSize', [10, 11, 12, 13, 14]))}
      {head('WATERMARK')}
      {sw('watermark', 'Symbol')}
    </>,
    'Scales & lines': <>
      {head('PRICE SCALE')}
      {sw('lastLine', 'Last price line')}
      {sw('highLow', 'High and low', 'Of the bars in view, as lines and on the scale')}
      {sw('labelNames', 'Label names', 'High, Low and Last before their price')}
      {sw('indValues', 'Indicator values', "Each indicator's last value on its scale")}
      {head('TIME SCALE')}
      {row('Space after the last bar', range('space', 50), 'Empty room to the right, in bars')}
      {head('CROSSHAIR')}
      {row('Colour', pick(s.cross, (cross) => set({ cross }), 'Crosshair colour'))}
      {row('Line', seg('crossStyle', ['Dashed', 'Dotted', 'Solid']))}
    </>,
    Legend: <>
      {head('THE STOCK')}
      {sw('logo', 'Logo')}
      {sw('company', 'Company name')}
      {sw('ohlc', 'Open, high, low, close')}
      {sw('volume', 'Volume')}
      {sw('ret', 'Return')}
      {head('INDICATORS')}
      {sw('inputs', 'Inputs', 'RSI 14, MA 20 close')}
      {sw('values', 'Values')}
    </>,
  };
  return createPortal((
    <div style={{ position: 'fixed', top: 110, left: 0, right: 0, bottom: 0, zIndex: 1000, background: '#0007', display: 'flex', alignItems: 'flex-end' }}>
      <div role="dialog" aria-label="Chart settings" style={{ width: '100%', maxWidth: 520, margin: '0 auto', height: '78vh', display: 'flex', flexDirection: 'column', background: th.bg, color: th.fg, borderRadius: '14px 14px 0 0', fontSize: 14, colorScheme: terang ? 'light' : 'dark' }}>
        <div style={{ ...flex, padding: '14px 16px 6px', fontWeight: 700 }}>
          <span style={{ ...flex, gap: 8 }}><Icon d="M4 7h10m4 0h2M4 17h2m4 0h10M16 5v4M8 15v4" />Chart settings</span>
          <button type="button" aria-label="Close" onClick={c.cancel} style={{ border: 0, background: 'none', color: th.fg, padding: 4 }}><Icon d="M6 6l12 12M18 6L6 18" /></button>
        </div>
        <div style={{ display: 'flex', overflowX: 'auto', flexShrink: 0, borderBottom: `1px solid ${th.line}` }}>
          {Object.keys(pages).map((t) => (
            <button type="button" key={t} onClick={() => setTab(t)}
              style={{ flex: '1 0 auto', whiteSpace: 'nowrap', border: 0, background: 'none', padding: '10px 12px', borderBottom: `2px solid ${tab === t ? BLUE : 'transparent'}`, color: tab === t ? th.fg : th.dim }}>{t}</button>
          ))}
        </div>
        <div key={tab} style={{ flex: 1, overflowY: 'auto', padding: '6px 16px 16px' }}>{pages[tab]}</div>
        <div style={{ ...flex, padding: '10px 16px calc(10px + env(safe-area-inset-bottom))', borderTop: `1px solid ${th.line}` }}>
          <button type="button" onClick={c.reset} style={btn}>Reset</button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" onClick={c.cancel} style={btn}>Cancel</button>
            <button type="button" onClick={c.done} style={{ ...btn, background: BLUE, borderColor: BLUE, color: '#fff', fontWeight: 700 }}>Done</button>
          </div>
        </div>
      </div>
    </div>
  ), document.body);
}
