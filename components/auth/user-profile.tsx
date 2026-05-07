"use client";

import { User } from "@supabase/supabase-js";
import { useState } from "react";

interface UserProfileProps {
  user: User;
}

export function UserProfile({ user }: UserProfileProps) {
  const displayName = user.user_metadata?.full_name || user.email?.split("@")[0] || "User";
  const avatarUrl = user.user_metadata?.avatar_url;
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex items-center gap-3">
      {avatarUrl && !imgError ? (
        <img
          src={avatarUrl}
          alt={displayName}
          onError={() => setImgError(true)}
          className="w-10 h-10 rounded-full object-cover border-2 border-primary-200"
        />
      ) : (
        <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold">
          {displayName[0]?.toUpperCase()}
        </div>
      )}
      <div className="hidden sm:block">
        <p className="text-sm font-medium text-gray-900">{displayName}</p>
        <p className="text-xs text-gray-500">{user.email}</p>
      </div>
    </div>
  );
}
