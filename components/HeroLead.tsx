'use client';

import type { EnrichedArticle } from '@/lib/data';
import Link from 'next/link';
import Image from 'next/image';

interface HeroLeadProps {
  articles: EnrichedArticle[];
}

export default function HeroLead({ articles }: HeroLeadProps) {
  if (!articles || articles.length === 0) {
    return null; // Don't render anything if there are no articles
  }

  const [leadStory, ...secondaryStories] = articles;

  if (!leadStory) {
    return null;
  }

  const leadImageUrl = leadStory.enclosure?.url || `https://source.unsplash.com/random/1200x800?sig=${leadStory.guid}`;

  // A simple slug generator for the URL
  const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  const leadStorySlug = slugify(leadStory.gemini.headline);


  return (
    <section className="mb-12">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Lead Story */}
        <div className="lg:col-span-3">
          <Link href={`/article/${leadStory.guid || leadStorySlug}`} passHref>
            <div className="block group relative overflow-hidden rounded-xl shadow-soft-strong cursor-pointer">
              <Image src={leadImageUrl} alt={leadStory.gemini.headline} width={1200} height={800} className="w-full h-full md:h-[500px] object-cover transform group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
              <div className="absolute bottom-0 left-0 p-6 md:p-8">
                <span className="text-sm font-semibold text-white bg-primary py-1 px-3 rounded-full mb-2 inline-block">{leadStory.source}</span>
                <h2 className="font-serif text-3xl md:text-4xl font-bold text-white leading-tight">
                  {leadStory.gemini.headline}
                </h2>
                <p className="text-gray-200 mt-2 hidden sm:block">{leadStory.gemini.subheadline}</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Secondary Stories */}
        <div className="lg:col-span-2 flex flex-col justify-between space-y-4">
          {secondaryStories.slice(0, 4).map((story, index) => {
             const storySlug = slugify(story.gemini.headline);
             return (
                <Link key={story.guid || index} href={`/article/${story.guid || storySlug}`} passHref>
                    <div className="block group p-4 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 cursor-pointer">
                        <h3 className="font-serif text-xl font-bold text-charcoal dark:text-white group-hover:text-primary dark:group-hover:text-blue-400">
                        {story.gemini.headline}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">{story.source}</p>
                    </div>
                </Link>
             )
          })}
        </div>
      </div>
    </section>
  );
}
