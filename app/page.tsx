import NewsGrid from "@/components/NewsGrid";

export default function Home() {
  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-serif font-bold mb-8 text-charcoal dark:text-white">Top Stories</h1>
      <NewsGrid />
    </main>
  );
}
