'use client';

import { useBookmarks } from '@/hooks/useBookmarks';
import Link from 'next/link';
import Image from 'next/image';
import type { EnrichedArticle } from '@/lib/data';

interface ArticleCardProps {
  article: EnrichedArticle;
}

const BookmarkIcon = ({ filled }: { filled: boolean }) => (
    <svg className={`w-6 h-6 ${filled ? 'text-primary' : 'text-gray-400'}`} fill={filled ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
    </svg>
);

export default function ArticleCard({ article }: ArticleCardProps) {
  const { addBookmark, removeBookmark, isBookmarked } = useBookmarks();
  const articleId = article.guid || article.link!;
  const bookmarked = isBookmarked(articleId);

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent navigation when clicking the bookmark icon
    e.preventDefault();
    if (bookmarked) {
      removeBookmark(articleId);
    } else {
      addBookmark(article);
    }
  };

  const imageUrl = article.enclosure?.url || `https://source.unsplash.com/random/800x600?sig=${article.guid}`;
  const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  const slug = slugify(article.gemini.headline);

  return (
    <Link href={`/article/${article.guid || slug}`} passHref>
      <article className="bg-white dark:bg-gray-800 rounded-xl shadow-soft-light hover:shadow-soft-strong transition-shadow duration-300 ease-in-out overflow-hidden group flex flex-col h-full cursor-pointer">
        <div className="relative overflow-hidden">
          <Image
            src={imageUrl}
            alt={article.gemini.headline}
            width={800}
            height={600}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300 ease-in-out"
          />
           <button
            onClick={handleBookmarkClick}
            className="absolute top-2 right-2 p-2 bg-white/70 dark:bg-black/50 rounded-full hover:bg-white dark:hover:bg-black transition-colors"
            aria-label={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
            >
            <BookmarkIcon filled={bookmarked} />
          </button>
        </div>
        <div className="p-5 flex flex-col flex-grow">
          <p className="text-sm text-primary dark:text-blue-400 font-semibold mb-2">{article.source}</p>
          <h3 className="font-serif text-xl font-bold text-charcoal dark:text-gray-100 mb-3 leading-tight flex-grow">
            {article.gemini.headline}
          </h3>
          <p className="text-gray-600 dark:text-gray-300 text-base mt-auto">
            {article.gemini.subheadline}
          </p>
        </div>
      </article>
    </Link>
  );
}
