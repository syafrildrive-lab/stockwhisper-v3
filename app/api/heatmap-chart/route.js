export async function GET(req) {
  const t = (new URL(req.url).searchParams.get("ticker") || "").toUpperCase();
  if (!/^[A-Z0-9]{4}$/.test(t)) return Response.json({ points: [] });
  for (const host of ["query1", "query2"]) {
    try {
      const r = await fetch(
        `https://${host}.finance.yahoo.com/v8/finance/chart/${t}.JK?range=2y&interval=1wk`,
        { headers: { "User-Agent": "Mozilla/5.0" }, next: { revalidate: 3600 } }
      );
      if (!r.ok) continue;
      const j = await r.json();
      const close = j?.chart?.result?.[0]?.indicators?.quote?.[0]?.close || [];
      const points = close.filter((v) => typeof v === "number");
      if (points.length) return Response.json({ points });
    } catch (e) {}
  }
  return Response.json({ points: [] });
}
