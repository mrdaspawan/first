import { getArticle } from '@/lib/data';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import ArticleActions from '@/components/ArticleActions';
import Image from 'next/image';

export async function generateMetadata(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { params }: any
): Promise<Metadata> {
  const article = await getArticle(params.slug);

  if (!article) {
    return {
      title: 'Article Not Found',
    }
  }

  const imageUrl = article.enclosure?.url || `https://source.unsplash.com/random/1200x800?sig=${article.guid}`;

  return {
    title: article.gemini.headline,
    description: article.gemini.subheadline,
    openGraph: {
      title: article.gemini.headline,
      description: article.gemini.subheadline,
      url: article.link,
      siteName: 'Gemini News',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
        },
      ],
      locale: 'en_US',
      type: 'article',
      publishedTime: article.isoDate,
      authors: [article.source],
    },
    twitter: {
        card: 'summary_large_image',
        title: article.gemini.headline,
        description: article.gemini.subheadline,
        images: [imageUrl],
    },
  }
}

const timeAgo = (dateString: string | undefined): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    let interval = seconds / 3600;
    if (interval > 24) return new Date(dateString).toLocaleDateString();
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default async function ArticlePage({ params }: any) {
  const article = await getArticle(params.slug);

  if (!article) {
    notFound();
  }

  const { gemini, source, isoDate, link } = article;
  const imageUrl = article.enclosure?.url || `https://source.unsplash.com/random/1200x800?sig=${article.guid}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: gemini.headline,
    image: [imageUrl],
    datePublished: isoDate,
    dateModified: isoDate,
    author: [{
        '@type': 'Organization',
        name: source,
    }]
  };

  return (
    <main className="container mx-auto px-4 py-8">
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <article className="max-w-4xl mx-auto">
            <header className="mb-8">
                <div className="flex justify-between items-start gap-4">
                    <h1 className="font-serif text-4xl md:text-5xl font-bold text-charcoal dark:text-white leading-tight">{gemini.headline}</h1>
                    <ArticleActions article={article} />
                </div>
                <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mt-4 mb-6">{gemini.subheadline}</p>
                <div className="flex flex-wrap items-center text-sm text-gray-500 dark:text-gray-400 gap-x-4 gap-y-2">
                    <span className="font-semibold">By {source}</span>
                    <span>{timeAgo(isoDate)}</span>
                    <span className="bg-secondary dark:bg-gray-700 text-charcoal dark:text-gray-200 px-2 py-1 rounded-full text-xs font-semibold">{gemini.readingTime} min read</span>
                    {gemini.paywalled && <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-semibold">Paywalled</span>}
                </div>
            </header>

            <Image src={imageUrl} alt={gemini.headline} width={1200} height={800} className="w-full h-auto md:h-[500px] object-cover rounded-xl shadow-lg mb-8" />

            <div className="prose dark:prose-invert lg:prose-xl max-w-none">
                <p className="lead">{gemini.summary}</p>
                <div className="bg-gray-100 dark:bg-gray-800 not-prose p-6 rounded-xl my-8">
                    <h3 className="text-2xl font-serif font-bold mb-4 text-charcoal dark:text-white">Key Points</h3>
                    <ul className="space-y-2">
                        {gemini.bulletPoints.map((point: string, index: number) => (
                            <li key={index} className="flex items-start">
                                <span className="text-primary dark:text-blue-400 mr-3 mt-1">&#10003;</span>
                                <span>{point}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <footer className="mt-12 pt-8 border-t dark:border-gray-700">
                <div className="flex flex-wrap gap-2 mb-8">
                    {gemini.tags.map((tag: string) => (
                        <span key={tag} className="bg-secondary dark:bg-gray-700 text-charcoal dark:text-gray-200 px-3 py-1 rounded-full text-sm font-medium">{tag}</span>
                    ))}
                </div>
                <a href={link} target="_blank" rel="noopener noreferrer" className="text-primary dark:text-blue-400 hover:underline">
                    Read original article at {source} &rarr;
                </a>
            </footer>
        </article>
    </main>
  );
}
