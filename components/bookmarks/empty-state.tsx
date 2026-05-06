import { BookmarkPlus, Sparkles } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="relative">
        <div className="w-24 h-24 bg-primary-50 rounded-full flex items-center justify-center">
          <BookmarkPlus size={40} className="text-primary-400" />
        </div>
        <div className="absolute -top-1 -right-1 w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
          <Sparkles size={16} className="text-yellow-600" />
        </div>
      </div>
      <h3 className="mt-6 text-xl font-semibold text-gray-900">
        No bookmarks yet
      </h3>
      <p className="mt-2 text-gray-500 text-center max-w-sm">
        Get started by adding your first bookmark above. You can save your favorite websites and organize them by category.
      </p>
    </div>
  );
}
