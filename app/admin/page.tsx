import { revalidateCache } from "@/lib/data";

// This is a server component, so we can directly access environment variables
export default function AdminPage() {
    const sourceFeeds = process.env.SOURCE_FEEDS?.split(',') || [];
    const cacheDuration = 10; // In minutes, from the hardcoded value in lib/data.ts

    // Note: In a real application, this action would be protected by authentication
    const handleRevalidate = async () => {
        'use server';
        revalidateCache();
        // In a real app, you might want to revalidate the path to reflect changes
        // revalidatePath('/');
    };

    return (
        <main className="container mx-auto px-4 py-8">
            <h1 className="text-4xl font-serif font-bold mb-8 text-charcoal dark:text-white">Admin Panel</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Settings Card */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-soft-light">
                    <h2 className="text-2xl font-serif font-bold mb-4">Current Settings</h2>
                    <div className="space-y-3">
                        <div>
                            <h3 className="font-semibold">News Sources (from .env)</h3>
                            {sourceFeeds.length > 0 ? (
                                <ul className="list-disc pl-5 mt-2 text-sm text-gray-600 dark:text-gray-300">
                                    {sourceFeeds.map((feed, index) => (
                                        <li key={index} className="truncate">{feed}</li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-gray-500">No source feeds configured.</p>
                            )}
                        </div>
                        <div>
                            <h3 className="font-semibold">Cache Refresh Interval</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300">{cacheDuration} minutes</p>
                        </div>
                        {/* A note for future enhancement */}
                        <p className="text-xs text-gray-400 pt-4">
                            To modify these settings, update your <code>.env.local</code> file and restart the server. A more advanced admin panel would allow editing these values directly.
                        </p>
                    </div>
                </div>

                {/* Actions Card */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-soft-light">
                    <h2 className="text-2xl font-serif font-bold mb-4">Actions</h2>
                    <div className="space-y-3">
                        <div>
                            <h3 className="font-semibold">Cache Management</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                                Force the server to clear its cache and fetch fresh news from all sources on the next page load.
                            </p>
                            <form action={handleRevalidate}>
                                <button type="submit" className="bg-primary text-white font-bold py-2 px-4 rounded-full hover:bg-blue-700 transition-colors">
                                    Revalidate Cache
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
