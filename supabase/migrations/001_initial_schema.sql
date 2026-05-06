-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create bookmarks table
CREATE TABLE bookmarks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    title TEXT NOT NULL,
    category TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries by user
CREATE INDEX idx_bookmarks_user_id ON bookmarks(user_id);
CREATE INDEX idx_bookmarks_category ON bookmarks(category);

-- Enable Row Level Security
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only see their own bookmarks
CREATE POLICY "Users can only view their own bookmarks" 
    ON bookmarks 
    FOR SELECT 
    TO authenticated 
    USING (auth.uid() = user_id);

-- RLS Policy: Users can only insert their own bookmarks
CREATE POLICY "Users can only insert their own bookmarks" 
    ON bookmarks 
    FOR INSERT 
    TO authenticated 
    WITH CHECK (auth.uid() = user_id);

-- RLS Policy: Users can only update their own bookmarks
CREATE POLICY "Users can only update their own bookmarks" 
    ON bookmarks 
    FOR UPDATE 
    TO authenticated 
    USING (auth.uid() = user_id) 
    WITH CHECK (auth.uid() = user_id);

-- RLS Policy: Users can only delete their own bookmarks
CREATE POLICY "Users can only delete their own bookmarks" 
    ON bookmarks 
    FOR DELETE 
    TO authenticated 
    USING (auth.uid() = user_id);

-- Function to automatically update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to update updated_at on bookmark update
CREATE TRIGGER update_bookmarks_updated_at 
    BEFORE UPDATE ON bookmarks 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Enable Realtime for bookmarks table
ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;
