import 'server-only';
import { processArticleWithGemini, ProcessedContent } from "@/lib/gemini";
import Parser from "rss-parser";

export type EnrichedArticle = Parser.Item & {
  source: string;
  gemini: ProcessedContent
};

// In-memory cache
let cachedNews: EnrichedArticle[] = [];
let lastFetchTime: number = 0;
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

async function ensureCacheIsFresh() {
    const now = Date.now();
    if (now - lastFetchTime < CACHE_DURATION && cachedNews.length > 0) {
        return;
    }

    console.log("Data layer: Cache is stale, fetching fresh news...");
    const feedUrls = process.env.SOURCE_FEEDS?.split(',') || [];
    if (feedUrls.length === 0) {
        cachedNews = [];
        return;
    }

    const parser = new Parser();

    const allFeeds = await Promise.all(feedUrls.map(async (url) => {
        try {
            const feed = await parser.parseURL(url.trim());
            if (feed.items) {
                return feed.items.map(item => ({...item, source: feed.title || url}));
            }
        } catch {
            console.warn(`Data layer: Failed to fetch or parse feed: ${url}`);
        }
        return []; // Return empty array on failure
    }));

    const allItems = allFeeds.flat();

    const processingPromises = allItems.map(async (item) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const content: string = (item as any)['content:encoded'] || item.content;
        if (content) {
            const geminiData = await processArticleWithGemini(content);
            if (geminiData) {
                return { ...item, gemini: geminiData } as EnrichedArticle;
            }
        }
        return null;
    });

    const processedItems = (await Promise.all(processingPromises)).filter((item): item is EnrichedArticle => item !== null);
    processedItems.sort((a, b) => {
        const dateA = a.isoDate ? new Date(a.isoDate).getTime() : 0;
        const dateB = b.isoDate ? new Date(b.isoDate).getTime() : 0;
        return dateB - dateA;
    });

    cachedNews = processedItems;
    lastFetchTime = now;
    console.log(`Data layer: Fetched and processed ${processedItems.length} articles.`);
}

export async function getArticles(): Promise<EnrichedArticle[]> {
    await ensureCacheIsFresh();
    return cachedNews;
}

export async function getArticle(guid: string): Promise<EnrichedArticle | undefined> {
    await ensureCacheIsFresh();
    return cachedNews.find(item => item.guid === guid);
}

export function revalidateCache() {
    console.log("Data layer: Cache revalidation requested.");
    lastFetchTime = 0;
}
