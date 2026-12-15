"use client";

import { useState } from "react";
import Link from "next/link";

import { PostCard } from "@/components/home/PostCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { type GlobalPost, type PostAuthor } from "@/lib/posts";

export type HomeFeedProps = {
  initialPosts: GlobalPost[];
  // Server time, so every post's "x ago" label matches on first render.
  now: string;
  // null when the visitor isn't signed in.
  author: PostAuthor | null;
};

export function HomeFeed({ initialPosts, now, author }: HomeFeedProps) {
  const [posts, setPosts] = useState(initialPosts);
  const [html, setHtml] = useState("");
  const [editorKey, setEditorKey] = useState(0);

  // Posts are only kept in memory for now; nothing is saved to the database.
  function publish() {
    if (!author || !html) return;
    setPosts((current) => [
      {
        id: `local-${Date.now()}`,
        author,
        createdAt: new Date().toISOString(),
        content: html,
        habit: null,
        likes: 0,
        comments: 0,
      },
      ...current,
    ]);
    setHtml("");
    setEditorKey((key) => key + 1);
  }

  return (
    <div className="space-y-3">
      <Card className="rounded-2xl border-border/70 px-3 py-4 shadow-sm sm:px-4">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            publish();
          }}
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            share with everyone
          </p>
          <h2 className="mt-1.5 font-serif text-xl tracking-tight text-foreground">
            what&apos;s growing today?
          </h2>
          <p className="mt-1 max-w-prose text-sm leading-relaxed text-muted-foreground">
            a small win, a slip, or something you noticed. a sentence is plenty.
          </p>

          <RichTextEditor
            key={editorKey}
            onChange={setHtml}
            disabled={!author}
            placeholder="start writing…"
            aria-label="Write a post"
            className="mt-4"
            contentClassName="min-h-[7rem]"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="mr-auto font-mono text-[10px] lowercase text-muted-foreground">
              {author
                ? "posts here are public, anyone can read them"
                : "anyone can read the feed, sign in to join in"}
            </span>
            {author ? (
              <Button
                type="submit"
                disabled={!html}
                className="rounded-full lowercase"
              >
                post
              </Button>
            ) : (
              <Button asChild className="rounded-full lowercase">
                <Link href="/auth/login">sign in to post</Link>
              </Button>
            )}
          </div>
        </form>
      </Card>

      <ul className="space-y-3">
        {posts.map((post) => (
          <li key={post.id}>
            <PostCard post={post} now={now} />
          </li>
        ))}
      </ul>
    </div>
  );
}
