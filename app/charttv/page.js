"use client";
import ChartTV from "../../components/ChartTV";

export default function Page() {
  return (
    <main style={{ padding: 12 }}>
      <ChartTV ticker="IHSG" />
    </main>
  );
}
