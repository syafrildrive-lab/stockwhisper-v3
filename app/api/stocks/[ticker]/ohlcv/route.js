const MAP = { "1D": ["5d","5m"], "1W": ["1mo","1d"], "1M": ["3mo","1d"],
  "3M": ["6mo","1d"], "6M": ["1y","1wk"], "1Y": ["2y","1wk"] };
export async function GET(req, { params }) {
  const { ticker } = await params;
  const t = String(ticker || "").toUpperCase();
  const range = (new URL(req.url).searchParams.get("range") || "1D").toUpperCase();
  if (!/^[A-Z0-9]{4}$/.test(t)) return Response.json({ mode: "LIVE", candles: [] });
  const [rg, iv] = MAP[range] || MAP["1D"];
  for (const host of ["query1", "query2"]) {
    try {
      const r = await fetch(
        `https://${host}.finance.yahoo.com/v8/finance/chart/${t}.JK?range=${rg}&interval=${iv}`,
        { headers: { "User-Agent": "Mozilla/5.0" }, next: { revalidate: 300 } });
      if (!r.ok) continue;
      const res = (await r.json())?.chart?.result?.[0];
      const ts = res?.timestamp || [], q = res?.indicators?.quote?.[0] || {};
      const candles = ts.map((time, i) => ({ time, open: q.open?.[i], high: q.high?.[i],
        low: q.low?.[i], close: q.close?.[i], volume: q.volume?.[i] || 0 }))
        .filter((c) => c.open != null && c.close != null);
      if (candles.length) return Response.json({ mode: "LIVE", ticker: t, range, candles });
    } catch (e) {}
  }
  return Response.json({ mode: "LIVE", ticker: t, range, candles: [] });
}
