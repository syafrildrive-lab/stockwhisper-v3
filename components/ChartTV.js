"use client";
import { useEffect, useRef, useState } from "react";

const INDIKATOR = ["ema", "rsi", "macd"];

export default function ChartTV({ ticker }) {
  const kotak = useRef(null);
  const [status, setStatus] = useState("memuat...");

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
          height: 520,
          layout: { background: { color: "transparent" }, textColor: "#c9d1d9" },
          grid: { vertLines: { color: "#21262d" }, horzLines: { color: "#21262d" } },
          timeScale: { timeVisible: false },
        });

        const candle = chart.addSeries(LW.CandlestickSeries, {
          upColor: "#26a69a", downColor: "#ef5350",
          borderVisible: false,
          wickUpColor: "#26a69a", wickDownColor: "#ef5350",
        });
        candle.setData(bars);

        const vol = chart.addSeries(LW.HistogramSeries, {
          priceFormat: { type: "volume" },
          priceScaleId: "",
        });
        vol.priceScale().applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } });
        vol.setData(bars.map(b => ({
          time: b.time, value: b.volume,
          color: b.close >= b.open ? "rgba(38,166,154,.5)" : "rgba(239,83,80,.5)",
        })));

        let pane = 1;
        const terpasang = [];
        for (const id of INDIKATOR) {
          try {
            const entry = await loadIndicator(id);
            if (!entry) { terpasang.push(id + " kosong"); continue; } if (mati) return;
            const result = entry.calculate(bars, {});
            const overlay = !!(result && result.metadata && result.metadata.overlay);
            const renderer = new IndicatorRenderer(chart, { paneIndex: overlay ? 0 : pane });
            renderer.render({ ...entry, overlay }, result, bars);
            if (!overlay) pane++;
            terpasang.push(id);
          } catch (e) {
            terpasang.push(id + " GAGAL: " + e.message);
          }
        }

        chart.timeScale().setVisibleLogicalRange({ from: Math.max(0, bars.length - 120), to: bars.length + 5 });
        setStatus(ticker + " · " + bars.length + " candle · indikator: " + terpasang.join(", "));
      } catch (e) {
        if (!mati) setStatus("gagal: " + e.message);
      }
    })();

    return () => { mati = true; if (chart) chart.remove(); };
  }, [ticker]);

  return (
    <div>
      <div style={{ fontSize: 12, opacity: .7, padding: "6px 2px" }}>{status}</div>
      <div ref={kotak} style={{ width: "100%" }} />
    </div>
  );
}
