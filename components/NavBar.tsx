'use client';

import { useState } from 'react';
import { ThemeToggleButton } from './ThemeToggleButton';
import Link from 'next/link';

export default function NavBar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const categories = ['World', 'Business', 'Technology', 'Science', 'Health'];

  return (
    <header className="sticky top-0 z-50 bg-background/80 dark:bg-charcoal/80 backdrop-blur-md shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <Link href="/" className="text-2xl font-serif font-bold text-primary dark:text-blue-400">
              Gemini News
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            {categories.map((category) => (
              <Link key={category} href={`/category/${category.toLowerCase()}`} className="font-semibold text-charcoal dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition-colors">
                {category}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <input type="search" placeholder="Search..." className="px-4 py-2 text-sm rounded-full border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary" />
            <ThemeToggleButton />
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 rounded-md text-charcoal dark:text-gray-300 hover:text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16m-7 6h7"} />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden px-4 pt-2 pb-4 border-t border-gray-200 dark:border-gray-700">
            <div className="mb-4">
                <input type="search" placeholder="Search..." className="w-full px-4 py-2 text-sm rounded-full border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <nav className="flex flex-col space-y-2">
                {categories.map((category) => (
                    <Link key={category} href={`/category/${category.toLowerCase()}`} className="block px-3 py-2 rounded-md text-base font-semibold text-charcoal dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800">
                    {category}
                    </Link>
                ))}
            </nav>
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
               <div className="flex justify-center">
                <ThemeToggleButton />
               </div>
            </div>
        </div>
      )}
    </header>
  );
}
