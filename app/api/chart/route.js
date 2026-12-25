export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const ticker = (searchParams.get("ticker") || "BBCA").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const symbol = (ticker==="IHSG"||ticker==="COMPOSITE"||ticker==="JKSE") ? "%5EJKSE" : ticker + ".JK";
  const period2 = Math.floor(Date.now() / 1000);
  const url = (host) =>
    `https://${host}/v8/finance/chart/${symbol}?period1=0&period2=${period2}&interval=1d&includePrePost=false`;

  let lastError = "gagal ambil data";
  for (const host of ["query1.finance.yahoo.com", "query2.finance.yahoo.com"]) {
    try {
      const r = await fetch(url(host), {
        headers: { "User-Agent": "Mozilla/5.0" },
        next: { revalidate: 300 },
      });
      if (!r.ok) { lastError = "Yahoo " + r.status; continue; }
      const j = await r.json();
      const hasil = j?.chart?.result?.[0];
      const ts = hasil?.timestamp || [];
      const q = hasil?.indicators?.quote?.[0] || {};
      const candles = ts
        .map((t, i) => ({ t, o: q.open?.[i], h: q.high?.[i], l: q.low?.[i], c: q.close?.[i], v: q.volume?.[i] || 0 }))
        .filter((c) => c.o != null && c.h != null && c.l != null && c.c != null);
      if (!candles.length) { lastError = "candle kosong"; continue; }
      return Response.json({ ticker, candles });
    } catch (e) {
      lastError = e.message;
    }
  }
  return Response.json({ error: lastError }, { status: 502 });
}
