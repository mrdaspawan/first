'use client';

import { useState, useEffect, useCallback } from 'react';
import { useInView } from 'react-intersection-observer';
import type { EnrichedArticle } from '@/lib/data';
import ArticleCard from './ArticleCard';
import ArticleCardSkeleton from './ArticleCardSkeleton';
import HeroLead from './HeroLead';
import HeroLeadSkeleton from './HeroLeadSkeleton';

const NEWS_PAGE_SIZE = 9;

export default function NewsGrid() {
  const [articles, setArticles] = useState<EnrichedArticle[]>([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [loading, setLoading] = useState(true); // For initial load
  const [loadingMore, setLoadingMore] = useState(false); // For subsequent loads
  const [error, setError] = useState<string | null>(null);

  const { ref, inView } = useInView({
    threshold: 0,
    triggerOnce: false,
  });

  const loadNews = useCallback(async (pageNum: number) => {
    if (pageNum === 1) {
        setLoading(true);
    } else {
        setLoadingMore(true);
    }

    try {
      const response = await fetch(`/api/news?page=${pageNum}&limit=${NEWS_PAGE_SIZE}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch news');
      }
      const data = await response.json();

      setArticles(prev => (pageNum === 1 ? data.articles : [...prev, ...data.articles]));
      setHasNextPage(data.hasNextPage);

    } catch (err) {
      console.error(`Error fetching page ${pageNum}:`, err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unknown error occurred.");
      }
    } finally {
        if (pageNum === 1) {
            setLoading(false);
        } else {
            setLoadingMore(false);
        }
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadNews(1);
  }, [loadNews]);

  // Infinite scroll trigger
  useEffect(() => {
    if (inView && hasNextPage && !loading && !loadingMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      loadNews(nextPage);
    }
  }, [inView, hasNextPage, loading, loadingMore, page, loadNews]);

  if (loading) {
    return (
      <>
        <HeroLeadSkeleton />
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 6 }).map((_, index) => (
            <ArticleCardSkeleton key={index} />
          ))}
        </div>
      </>
    );
  }

  if (error) {
    return <p className="text-center text-red-500">Error loading news: {error}</p>;
  }

  if (articles.length === 0) {
    return <p className="text-center text-gray-500">No articles found.</p>;
  }

  const heroArticles = articles.slice(0, 5);
  // The grid should show all articles after the hero, not just from the first page
  const gridArticles = articles.slice(5);

  return (
    <>
      {heroArticles.length > 0 && <HeroLead articles={heroArticles} />}

      {gridArticles.length > 0 && (
        <>
            <h2 className="text-3xl font-serif font-bold my-8 text-charcoal dark:text-white border-b-2 border-primary pb-2">
                More Stories
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {gridArticles.map((article) => (
                    <ArticleCard key={article.guid || article.link} article={article} />
                ))}
            </div>
        </>
      )}

      {/* Sentinel for infinite scroll */}
      <div ref={ref} className="h-10" />

      {loadingMore && (
         <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, index) => (
                <ArticleCardSkeleton key={index} />
            ))}
        </div>
      )}

      {!hasNextPage && articles.length > NEWS_PAGE_SIZE && (
        <p className="text-center text-gray-500 mt-8">You&apos;ve reached the end.</p>
      )}
    </>
  );
}
