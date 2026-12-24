"use client";
import { useState } from "react";
import ChartTV from "../../components/ChartTV";

export default function Page() {
  const [t, setT] = useState("BBCA");
  const [input, setInput] = useState("BBCA");
  return (
    <main style={{ padding: 12 }}>
      <form onSubmit={e => { e.preventDefault(); setT(input.trim().toUpperCase()); }}>
        <input value={input} onChange={e => setInput(e.target.value)} />
        <button type="submit">Lihat</button>
      </form>
      <ChartTV key={t} ticker={t} />
    </main>
  );
}
