import AiChat from "@/components/AiChat";

export const metadata = { title: "AI Chat · StockWhisper" };

export default function Page() {
  return (
    <>
      <header className="pagehead">
        <h1>
          AI Chat <span className="live">PIN</span>
        </h1>
      </header>
      <AiChat />
    </>
  );
}
