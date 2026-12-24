"use client";
import { useEffect, useRef, useState } from "react";

const DAFTAR = [
  "ema","sma","bb","ichimoku","keltner","donchian","parabolic-sar",
  "supertrend","williams-alligator","envelope","ma-cross","ma-ribbon",
  "zigzag","vwap","hull-suite","ssl-channel","alpha-trend","half-trend",
  "ut-bot","chandelier-exit","rsi","macd","stoch","stoch-rsi","adx",
  "atr","cci","mfi","obv","momentum","roc","williams-r",
  "awesome-oscillator","dmi","aroon","vortex","tsi","squeeze-momentum",
  "wavetrend","qqe-mod","macd-4c","rvol","chaikin-mf","bb-percent-b",
  "connors-rsi","relative-volume-at-time"
];

function fmt(v) {
  if (v == null || isNaN(v)) return "-";
  if (Math.abs(v) >= 1000) return v.toFixed(0);
  if (Math.abs(v) >= 10) return v.toFixed(2);
  return v.toFixed(3);
}

export default function ChartTV({ ticker }) {
  const kotak = useRef(null);
  const [status, setStatus] = useState("");
  const [legenda, setLegenda] = useState([]);
  const [buka, setBuka] = useState(false);
  const [cari, setCari] = useState("");
  const [aktif, setAktif] = useState(() => {
    try {
      const s = localStorage.getItem("swIndikatorTV");
      if (s) return JSON.parse(s);
    } catch (e) {}
    return ["ema", "rsi", "macd"];
  });

  function toggle(id) {
    setAktif(prev => {
      const baru = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      try { localStorage.setItem("swIndikatorTV", JSON.stringify(baru)); } catch (e) {}
      return baru;
    });
  }

  useEffect(() => {
    let chart = null;
    let mati = false;
    (async () => {
      try {
        const r = await fetch("/api/chart?ticker=" + ticker);
        const j = await r.json();
        if (j.error) throw new Error(j.error);
        const bars = (j.candles || [])
          .filter(c => c && c.o != null && c.h != null && c.l != null && c.c != null)
          .map(c => ({
            time: Math.floor(c.t > 1e12 ? c.t / 1000 : c.t),
            open: c.o, high: c.h, low: c.l, close: c.c,
            volume: c.v || 0,
          }))
          .sort((a, b) => a.time - b.time)
          .filter((c, i, a) => i === 0 || c.time !== a[i - 1].time);
        if (!bars.length) throw new Error("candle kosong");
        if (mati || !kotak.current) return;
        const LW = await import("lightweight-charts");
        const { loadIndicator } = await import("lightweight-charts-indicators/loader");
        const { IndicatorRenderer } = await import("lightweight-charts-indicators/render");
        if (mati || !kotak.current) return;
        chart = LW.createChart(kotak.current, {
          height: 460,
        layout: { background: { color: "#131722" }, textColor: "#d1d4dc", fontSize: 11 },
        grid: { vertLines: { color: "#1e222d" }, horzLines: { color: "#1e222d" } },
          timeScale: { timeVisible: false }, handleScale: { axisPressedMouseMove: { price: true, time: true }, pinch: true }, handleScroll: { vertTouchDrag: true, horzTouchDrag: true, pressedMouseMove: true },
        });
    const onResize = () => { if (kotak.current) chart.applyOptions({ width: kotak.current.clientWidth, height: window.innerWidth > window.innerHeight ? Math.max(280, window.innerHeight - 130) : Math.max(440, window.innerHeight - 230), timeScale: { rightOffset: 3 }, rightPriceScale: { minimumWidth: 44 } }); }; window.addEventListener("resize", onResize); const candle = chart.addSeries(LW.CandlestickSeries, {
          upColor: "#26a69a", downColor: "#ef5350",
          borderVisible: false,
          wickUpColor: "#26a69a", wickDownColor: "#ef5350", priceFormat: { type: "price", precision: 0, minMove: 1 },
        });
        candle.setData(bars);
        const vol = chart.addSeries(LW.HistogramSeries, {
          priceFormat: { type: "volume" },
          priceScaleId: "",
          lastValueVisible: false,
          priceLineVisible: false,
        });
        vol.priceScale().applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } });
        vol.setData(bars.map(b => ({
          time: b.time, value: b.volume,
          color: b.close >= b.open ? "rgba(38,166,154,.5)" : "rgba(239,83,80,.5)",
        })));

        const peta = new Map();
        peta.set(candle, ticker);
        let pane = 1;
        const masalah = [];
        for (const id of aktif) {
          try {
            const entry = await loadIndicator(id);
            if (!entry) { masalah.push(id + " kosong"); continue; }
            if (mati) return;
            const sebelum = new Set();
            chart.panes().forEach(p => p.getSeries().forEach(s => sebelum.add(s)));
            const result = entry.calculate(bars, {});
            const overlay = !!(result && result.metadata && result.metadata.overlay);
            const renderer = new IndicatorRenderer(chart, { paneIndex: overlay ? 0 : pane });
            renderer.render({ ...entry, overlay }, result, bars);
            chart.panes().forEach(p => p.getSeries().forEach(s => {
              if (!sebelum.has(s)) { peta.set(s, id); if (!peta.pertama) peta.pertama = {}; if (!peta.pertama[id]) { peta.pertama[id] = 1; try { s.applyOptions({ lastValueVisible: true, priceLineVisible: false }); } catch (e) {} } }
            }));
            if (!overlay) pane++;
          } catch (e) {
            masalah.push(id + " GAGAL: " + e.message);
          }
        }

        chart.subscribeCrosshairMove(param => {
          if (!param || !param.time || !param.seriesData) return;
          const perNama = {};
          param.seriesData.forEach((data, series) => {
            const nama = peta.get(series);
            if (!nama || !data) return;
            const nilai = data.close != null ? data.close : data.value;
            if (nilai == null) return;
            if (!perNama[nama]) perNama[nama] = [];
            if (perNama[nama].length < 1) perNama[nama].push(fmt(nilai));
          });
          const tgl = new Date(param.time * 1000).toLocaleDateString("id-ID", {
            day: "2-digit", month: "short", year: "2-digit",
          });
          const baris = [tgl];
          if (perNama[ticker]) baris.push(ticker + " " + perNama[ticker][0]);
          for (const id of aktif) {
            if (perNama[id]) baris.push(id + " " + perNama[id].join(" · "));
          }
          setLegenda(baris);
        });

        chart.applyOptions({ height: 360 + (pane - 1) * 110 }); onResize();
        chart.timeScale().setVisibleLogicalRange({
          from: Math.max(0, bars.length - 120),
          to: bars.length + 5,
        });
        const akhir = bars[bars.length - 1];
        setLegenda([ticker + " " + fmt(akhir.close)]);
        setStatus(masalah.join(", "));
      } catch (e) {
        if (!mati) setStatus("gagal: " + e.message);
      }
    })();
    return () => { mati = true; if (chart) chart.remove(); };
  }, [ticker, aktif.join(",")]);

  const tampil = DAFTAR.filter(id => id.includes(cari.trim().toLowerCase()));

  return (
    <div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "6px 2px" }}>
        <button
          onClick={() => setBuka(!buka)}
          style={{
            background: "#161b22", color: "#c9d1d9",
            border: "1px solid #30363d", borderRadius: 8,
            padding: "6px 12px", fontSize: 13,
          }}
        >
          Indikator {aktif.length}/{DAFTAR.length}
        </button>
        {status && <span style={{ fontSize: 12, color: "#f85149" }}>{status}</span>}
      </div>
      {buka && (
        <div style={{
          border: "1px solid #30363d", borderRadius: 8,
          padding: 8, marginBottom: 8, background: "#0d1117",
        }}>
          <input
            value={cari}
            onChange={e => setCari(e.target.value)}
            placeholder="Cari indikator..."
            style={{
              width: "100%", marginBottom: 8, boxSizing: "border-box",
              background: "#161b22", color: "#c9d1d9",
              border: "1px solid #30363d", borderRadius: 6, padding: "6px 8px",
            }}
          />
          <div style={{ maxHeight: 260, overflowY: "auto" }}>
            {tampil.map(id => (
              <label key={id} style={{ display: "block", padding: "4px 2px", color: "#c9d1d9" }}>
                <input
                  type="checkbox"
                  checked={aktif.includes(id)}
                  onChange={() => toggle(id)}
                />{" "}{id}
              </label>
            ))}
            {!tampil.length && <div style={{ opacity: .6 }}>nggak ketemu</div>}
          </div>
        </div>
      )}
      <div style={{ position: "relative", background: "#131722", borderRadius: 8, overflow: "hidden", margin: "0 -10px" }} >
        <div style={{
          position: "absolute", top: 4, right: 58, textAlign: "right", zIndex: 3,
          fontSize: 10, lineHeight: 1.45, color: "#c9d1d9",
          background: "rgba(13,17,23,.55)", borderRadius: 6,
          padding: "3px 7px", pointerEvents: "none",
          fontFamily: "monospace", whiteSpace: "nowrap",
        }}>
          {legenda.map((b, i) => (
            <div key={i} style={i === 1 ? { fontWeight: 700 } : null}>{b}</div>
          ))}
        </div>
        <div ref={kotak} style={{ width: "100%" }} />
      </div>
    </div>
  );
}
