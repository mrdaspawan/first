'use client';

import { useBookmarks } from '@/hooks/useBookmarks';
import type { EnrichedArticle } from '@/lib/data';

const BookmarkIcon = ({ filled }: { filled: boolean }) => (
    <svg className={`w-5 h-5 ${filled ? 'text-white' : 'text-primary'}`} fill={filled ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
    </svg>
);

interface ArticleActionsProps {
    article: EnrichedArticle;
}

export default function ArticleActions({ article }: ArticleActionsProps) {
    const { addBookmark, removeBookmark, isBookmarked } = useBookmarks();
    const articleId = article.guid || article.link!;
    const bookmarked = isBookmarked(articleId);

    const handleBookmarkClick = () => {
        if (bookmarked) {
            removeBookmark(articleId);
        } else {
            addBookmark(article);
        }
    };

    return (
        <button
            onClick={handleBookmarkClick}
            className={`flex-shrink-0 p-3 rounded-full transition-colors ${bookmarked ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300'}`}
            aria-label={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
        >
            <BookmarkIcon filled={bookmarked} />
        </button>
    );
}
