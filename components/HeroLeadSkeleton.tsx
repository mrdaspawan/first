export default function HeroLeadSkeleton() {
  return (
    <section className="mb-12 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Lead Story Skeleton */}
        <div className="lg:col-span-3">
          <div className="w-full h-[500px] bg-gray-200 dark:bg-gray-700 rounded-xl" />
        </div>

        {/* Secondary Stories Skeleton */}
        <div className="lg:col-span-2 flex flex-col justify-between space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="p-4 rounded-xl h-24 bg-gray-100 dark:bg-gray-800 flex flex-col justify-center">
              <div className="h-6 w-3/4 bg-gray-200 dark:bg-gray-700 rounded mb-3" />
              <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
