"use client";

import { Bookmark } from "@/lib/types";
import { ExternalLink, Trash2, Folder } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

interface BookmarkCardProps {
  bookmark: Bookmark;
  onDelete: (id: string) => Promise<void>;
}

export function BookmarkCard({ bookmark, onDelete }: BookmarkCardProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (isDeleting) return;
    
    if (showConfirm) {
      setIsDeleting(true);
      try {
        await onDelete(bookmark.id);
        // Don't reset states here - let the parent component handle the removal
      } catch (error) {
        // If delete fails, reset states
        setIsDeleting(false);
        setShowConfirm(false);
      }
    } else {
      setShowConfirm(true);
    }
  };

  const cancelDelete = () => {
    setShowConfirm(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className={`group bg-white rounded-xl p-5 shadow-sm border transition-all duration-200 ${
      isDeleting 
        ? "border-gray-200 opacity-60 pointer-events-none" 
        : "border-gray-100 hover:shadow-md hover:border-primary-200"
    }`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <a
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-3 group/link"
          >
            <div className="mt-1 w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0 group-hover/link:bg-primary-100 transition-colors">
              <ExternalLink size={16} className="text-primary-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 truncate group-hover/link:text-primary-600 transition-colors">
                {bookmark.title}
              </h3>
              <p className="text-sm text-gray-500 truncate mt-1">
                {bookmark.url}
              </p>
              {bookmark.category && (
                <div className="flex items-center gap-1 mt-2">
                  <Folder size={12} className="text-primary-400" />
                  <span className="text-xs text-primary-600 font-medium px-2 py-0.5 bg-primary-50 rounded-full">
                    {bookmark.category}
                  </span>
                </div>
              )}
            </div>
          </a>
        </div>

        <div className="flex items-center gap-2">
          {isDeleting ? (
            <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-100">
              <div className="w-4 h-4 border-2 border-gray-600 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-gray-600">Deleting...</span>
            </div>
          ) : (
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className={`p-2 rounded-lg transition-all duration-200 ${
                isDeleting
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : showConfirm
                  ? "bg-red-100 text-red-600 hover:bg-red-200"
                  : "text-gray-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100"
              }`}
              title={isDeleting ? "Deleting..." : showConfirm ? "Click again to confirm" : "Delete bookmark"}
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
      </div>
      
      {/* Confirmation Dialog */}
      <Dialog open={showConfirm && !isDeleting} onOpenChange={setShowConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Bookmark</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{bookmark.title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              onClick={cancelDelete}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="px-4 py-2 text-white bg-red-600 hover:bg-red-700 rounded-lg font-medium transition-colors"
            >
              Delete
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <div className="mt-4 pt-3 border-t border-gray-100">
        <p className="text-xs text-gray-400">
          Added {formatDate(bookmark.created_at)}
        </p>
      </div>
    </div>
  );
}
