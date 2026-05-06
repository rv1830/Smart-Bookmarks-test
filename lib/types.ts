export interface Bookmark {
  id: string;
  user_id: string;
  url: string;
  title: string;
  category: string | null;
  created_at: string;
}

export interface UserMetadata {
  full_name?: string;
  avatar_url?: string;
}
