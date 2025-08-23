export default function ArticleCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-soft-light overflow-hidden animate-pulse">
      <div className="w-full h-48 bg-gray-200 dark:bg-gray-700" />
      <div className="p-5">
        <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded mb-4" />
        <div className="h-6 w-3/4 bg-gray-200 dark:bg-gray-700 rounded mb-3" />
        <div className="h-5 w-full bg-gray-200 dark:bg-gray-700 rounded mb-2" />
        <div className="h-5 w-5/6 bg-gray-200 dark:bg-gray-700 rounded" />
      </div>
    </div>
  );
}
