"use client";

import { Bookmark } from "@/lib/types";
import { BookmarkCard } from "./bookmark-card";
import { EmptyState } from "./empty-state";
import { Folder, List } from "lucide-react";
import { BookmarkSkeleton } from "@/components/ui/skeleton";

interface BookmarkListProps {
  bookmarks: Bookmark[];
  onDelete: (id: string) => Promise<void>;
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
  isLoading?: boolean;
}

export function BookmarkList({
  bookmarks,
  onDelete,
  selectedCategory,
  onSelectCategory,
  isLoading = false,
}: BookmarkListProps) {
  // Group bookmarks by category
  const grouped = bookmarks.reduce((acc, bookmark) => {
    const category = bookmark.category || "Uncategorized";
    if (!acc[category]) acc[category] = [];
    acc[category].push(bookmark);
    return acc;
  }, {} as Record<string, Bookmark[]>);

  // Sort categories: Uncategorized last, then alphabetically
  const sortedCategories = Object.keys(grouped).sort((a, b) => {
    if (a === "Uncategorized") return 1;
    if (b === "Uncategorized") return -1;
    return a.localeCompare(b);
  });

  // Filter bookmarks by selected category
  const filteredBookmarks = selectedCategory
    ? grouped[selectedCategory] || []
    : bookmarks;

  if (isLoading && bookmarks.length === 0) {
    return <BookmarkSkeleton />;
  }

  if (bookmarks.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-6">
      {/* Category Filter */}
      {sortedCategories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onSelectCategory(null)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === null
                ? "bg-primary-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            <List size={14} />
            All ({bookmarks.length})
          </button>
          {sortedCategories.map((category) => (
            <button
              key={category}
              onClick={() => onSelectCategory(category)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? "bg-primary-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              <Folder size={14} />
              {category} ({grouped[category].length})
            </button>
          ))}
        </div>
      )}

      {/* Bookmarks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading && filteredBookmarks.length === 0 ? (
          <BookmarkSkeleton count={6} />
        ) : (
          filteredBookmarks.map((bookmark) => (
            <BookmarkCard
              key={bookmark.id}
              bookmark={bookmark}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}
