'use client';

import ArticleCard from '@/components/ArticleCard';
import Link from 'next/link';
import { useBookmarks } from '@/hooks/useBookmarks';

export default function SavedPage() {
  const { bookmarks } = useBookmarks();

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-serif font-bold mb-8 text-charcoal dark:text-white">Saved Articles</h1>

      {bookmarks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {bookmarks.map((article) => (
            <ArticleCard key={article.guid || article.link} article={article} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-lg text-gray-500 mb-4">You haven&apos;t saved any articles yet.</p>
          <Link href="/" className="text-primary hover:underline font-semibold">
            Find articles to save
          </Link>
        </div>
      )}
    </main>
  );
}
