import { NextResponse } from "next/server";
import { getArticles, getArticle, revalidateCache } from "@/lib/data";
import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const guid = searchParams.get('guid');
  const noCache = searchParams.get('noCache') === 'true';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);

  try {
    if (noCache) {
      revalidateCache();
    }

    if (guid) {
      const article = await getArticle(guid);
      if (article) {
        return NextResponse.json(article);
      } else {
        return NextResponse.json({ error: "Article not found." }, { status: 404 });
      }
    } else {
      const allArticles = await getArticles();
      const startIndex = (page - 1) * limit;
      const endIndex = page * limit;
      const paginatedItems = allArticles.slice(startIndex, endIndex);

      return NextResponse.json({
        articles: paginatedItems,
        totalArticles: allArticles.length,
        page,
        limit,
        hasNextPage: endIndex < allArticles.length,
      });
    }
  } catch (error) {
    console.error("[API_ERROR] /api/news:", error);
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ error: "An unknown error occurred." }, { status: 500 });
  }
}
