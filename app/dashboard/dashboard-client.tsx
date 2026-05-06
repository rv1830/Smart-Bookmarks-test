"use client";

import { useEffect, useState, useCallback } from "react";
import { User } from "@supabase/supabase-js";
import { Bookmark } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { BookmarkForm } from "@/components/bookmarks/bookmark-form";
import { BookmarkList } from "@/components/bookmarks/bookmark-list";
import { UserProfile } from "@/components/auth/user-profile";
import { LogoutButton } from "@/components/auth/logout-button";
import { BookmarkIcon, Loader2 } from "lucide-react";

interface DashboardClientProps {
  user: User;
  initialBookmarks: Bookmark[];
}

export function DashboardClient({ user, initialBookmarks }: DashboardClientProps) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteMessage, setDeleteMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const supabase = createClient();

  // Extract unique categories
  const categories = Array.from(
    new Set(bookmarks.map((b) => b.category).filter(Boolean))
  ) as string[];

  // Add bookmark handler
  const handleAddBookmark = async (url: string, title: string, category: string) => {
    const { error } = await supabase.from("bookmarks").insert({
      user_id: user.id,
      url,
      title,
      category: category || null,
    });

    if (error) throw error;
  };

  // Delete bookmark handler
  const handleDeleteBookmark = async (id: string) => {
    // Optimistic update: remove bookmark from UI immediately
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
    
    try {
      const { error } = await supabase.from("bookmarks").delete().eq("id", id);
      if (error) {
        // If delete fails, add the bookmark back
        setDeleteMessage({ type: 'error', text: 'Failed to delete bookmark' });
        setTimeout(() => setDeleteMessage(null), 3000);
        throw error;
      } else {
        setDeleteMessage({ type: 'success', text: 'Bookmark deleted successfully!' });
        setTimeout(() => setDeleteMessage(null), 3000);
      }
    } catch (error) {
      // If there's an error, we need to refetch the bookmarks to restore the correct state
      const { data: bookmarks } = await supabase
        .from("bookmarks")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      
      if (bookmarks) {
        setBookmarks(bookmarks);
      }
    }
  };

  // Real-time subscription setup
  useEffect(() => {
    // Subscribe to bookmarks changes
    const channel = supabase
      .channel("bookmarks_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookmarks",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setBookmarks((prev) => [payload.new as Bookmark, ...prev]);
          } else if (payload.eventType === "DELETE") {
            setBookmarks((prev) =>
              prev.filter((b) => b.id !== payload.old.id)
            );
          } else if (payload.eventType === "UPDATE") {
            setBookmarks((prev) =>
              prev.map((b) =>
                b.id === payload.new.id ? (payload.new as Bookmark) : b
              )
            );
          }
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setIsLoading(false);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user.id, supabase]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-primary-600 text-white p-2 rounded-lg">
                <BookmarkIcon size={24} />
              </div>
              <h1 className="text-xl font-bold text-gray-900 hidden sm:block">
                Smart Bookmarks
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <UserProfile user={user} />
              <div className="hidden sm:block">
                <LogoutButton />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Add Bookmark Form */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              <BookmarkForm 
                onSubmit={handleAddBookmark} 
                categories={categories}
              />
              
              {/* Stats */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-primary-600">
                      {bookmarks.length}
                    </p>
                    <p className="text-sm text-gray-600">Bookmarks</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-primary-600">
                      {categories.length}
                    </p>
                    <p className="text-sm text-gray-600">Categories</p>
                  </div>
                </div>
              </div>

              {/* Mobile Logout */}
              <div className="sm:hidden">
                <LogoutButton />
              </div>
            </div>
          </div>

          {/* Right Column - Bookmark List */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Your Bookmarks
              </h2>
              {isLoading && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Loader2 size={16} className="animate-spin" />
                  Syncing...
                </div>
              )}
            </div>
            
            {/* Delete Message */}
            {deleteMessage && (
              <div className={`mb-4 p-3 rounded-lg text-sm ${
                deleteMessage.type === 'success' 
                  ? 'bg-green-50 border border-green-200 text-green-600'
                  : 'bg-red-50 border border-red-200 text-red-600'
              }`}>
                {deleteMessage.text}
              </div>
            )}
            
            <BookmarkList
              bookmarks={bookmarks}
              onDelete={handleDeleteBookmark}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              isLoading={isLoading}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
