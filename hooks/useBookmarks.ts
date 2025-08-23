'use client';

import { useState, useEffect, useCallback } from 'react';
import type { EnrichedArticle } from '@/lib/data';

const BOOKMARKS_KEY = 'news-app-bookmarks';

function getBookmarksFromStorage(): EnrichedArticle[] {
    if (typeof window === 'undefined') return [];
    try {
        const saved = localStorage.getItem(BOOKMARKS_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch (error) {
        console.error("Failed to parse bookmarks from localStorage", error);
        return [];
    }
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<EnrichedArticle[]>(getBookmarksFromStorage());

  useEffect(() => {
    // This effect ensures state is synced when the component mounts,
    // especially useful in case localStorage was updated in another tab.
    setBookmarks(getBookmarksFromStorage());
  }, []);

  const saveBookmarks = (newBookmarks: EnrichedArticle[]) => {
    // This function now only handles the side-effects
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(newBookmarks));
    // Dispatch a custom event to notify other components/tabs
    window.dispatchEvent(new CustomEvent('bookmarks-updated'));
  };

  const addBookmark = useCallback((article: EnrichedArticle) => {
    setBookmarks(prev => {
        const newBookmarks = [...prev, article];
        saveBookmarks(newBookmarks);
        return newBookmarks;
    });
  }, []);

  const removeBookmark = useCallback((articleId: string) => {
    setBookmarks(prev => {
        const newBookmarks = prev.filter(b => (b.guid || b.link) !== articleId);
        saveBookmarks(newBookmarks);
        return newBookmarks;
    });
  }, []);

  const isBookmarked = useCallback((articleId: string) => {
    return bookmarks.some(b => (b.guid || b.link) === articleId);
  }, [bookmarks]);

  // Listen for our custom event to sync state across the app
  useEffect(() => {
    const syncBookmarks = () => setBookmarks(getBookmarksFromStorage());

    window.addEventListener('bookmarks-updated', syncBookmarks);
    return () => {
      window.removeEventListener('bookmarks-updated', syncBookmarks);
    };
  }, []);

  return { bookmarks, addBookmark, removeBookmark, isBookmarked };
}
