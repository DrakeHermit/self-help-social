import type { GlobalPost } from "@/lib/posts";

// Dummy data for the home feed. Timestamps are relative to when the module
// loads so the feed always reads as recent.
const ago = (minutes: number) =>
  new Date(Date.now() - minutes * 60_000).toISOString();

const HOUR = 60;
const DAY = 24 * HOUR;

export const MOCK_POSTS: GlobalPost[] = [
  {
    id: "post-1",
    author: { name: "Maya Okafor", handle: "maya", initials: "MO" },
    createdAt: ago(12),
    content:
      "<p>Read for <strong>twenty minutes</strong> before bed instead of scrolling. The phone stayed in the other room and I didn't even miss it.</p>",
    habit: { name: "reading", streakDays: 12 },
    likes: 18,
    comments: 3,
  },
  {
    id: "post-2",
    author: { name: "Tomás Rivera", handle: "tomas", initials: "TR" },
    createdAt: ago(2 * HOUR + 15),
    content:
      "<h2>Week three of morning walks</h2><p>Some things I've noticed:</p><ul><li>the first ten minutes are the hardest</li><li>I think more clearly when I leave my headphones at home</li><li>the neighbour's dog now waits for me at the gate</li></ul>",
    habit: { name: "morning walk", streakDays: 21 },
    likes: 46,
    comments: 9,
  },
  {
    id: "post-3",
    author: { name: "Priya Nair", handle: "priya", initials: "PN" },
    createdAt: ago(5 * HOUR + 40),
    content:
      "<p>Missed yesterday. Not going to pretend I didn't.</p><blockquote><p>The streak is a tool, not a judge.</p></blockquote><p>Back at it today, <em>one small thing</em>.</p>",
    habit: { name: "journaling", streakDays: 1 },
    likes: 73,
    comments: 14,
  },
  {
    id: "post-4",
    author: { name: "Jonas Weber", handle: "jonasw", initials: "JW" },
    createdAt: ago(DAY + 3 * HOUR),
    content:
      "<p>Drank <strong>eight glasses</strong> of water for the first time this month. Small, but I'll take it.</p>",
    habit: { name: "hydration", streakDays: 4 },
    likes: 9,
    comments: 1,
  },
  {
    id: "post-5",
    author: { name: "Aiko Tanaka", handle: "aiko", initials: "AT" },
    createdAt: ago(2 * DAY + 6 * HOUR),
    content:
      "<h2>What helped me stick with meditation</h2><ol><li>Same cushion, same corner, every day</li><li>Five minutes, not thirty</li><li>No rating the session afterwards</li></ol><p>That last one changed everything.</p>",
    habit: { name: "meditation", streakDays: 38 },
    likes: 112,
    comments: 27,
  },
  {
    id: "post-6",
    author: { name: "Sam Whitfield", handle: "samw", initials: "SW" },
    createdAt: ago(4 * DAY),
    content:
      "<p>No habit to report today. Just a quiet day, and that's allowed too.</p>",
    habit: null,
    likes: 31,
    comments: 5,
  },
];
