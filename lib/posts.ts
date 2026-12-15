import { MOCK_POSTS } from "@/lib/mock-posts";

export type PostAuthor = {
  name: string;
  handle: string;
  initials: string;
};

export type GlobalPost = {
  id: string;
  author: PostAuthor;
  // ISO timestamp.
  createdAt: string;
  // HTML from the rich text editor.
  content: string;
  // The habit the post is about, with the author's streak on it.
  habit: { name: string; streakDays: number } | null;
  likes: number;
  comments: number;
};

// The single place the home feed loads posts from. It reads the mock data for
// now; swap the body for a database query when posts are persisted.
export async function getGlobalPosts(): Promise<GlobalPost[]> {
  return [...MOCK_POSTS].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
