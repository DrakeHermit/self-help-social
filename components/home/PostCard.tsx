import { Heart, MessageCircle } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { RichTextView } from "@/components/ui/rich-text-view";
import { timeAgoLabel } from "@/lib/dates";
import { type GlobalPost } from "@/lib/posts";

export type PostCardProps = {
  post: GlobalPost;
  now: string;
};

export function PostCard({ post, now }: PostCardProps) {
  const { author, habit } = post;

  return (
    <article className="rounded-2xl border border-border/70 bg-card px-3 py-4 shadow-sm sm:px-4">
      <header className="flex items-center gap-3">
        <Avatar className="size-10">
          <AvatarFallback className="bg-primary text-xs font-semibold uppercase tracking-wide text-primary-foreground">
            {author.initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col leading-tight">
          <span className="truncate text-sm font-medium text-foreground">
            {author.name}
          </span>
          <span className="truncate font-mono text-xs lowercase text-muted-foreground">
            @{author.handle} · {timeAgoLabel(post.createdAt, now)}
          </span>
        </div>
        {habit ? (
          <Badge
            variant="secondary"
            className="shrink-0 font-mono text-[11px] font-medium lowercase"
          >
            {habit.name} · day {habit.streakDays}
          </Badge>
        ) : null}
      </header>

      <RichTextView note={post.content} format="html" className="mt-3" />

      <footer className="mt-4 flex items-center gap-5 font-mono text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Heart className="size-4" aria-hidden />
          <span className="sr-only">Likes:</span>
          {post.likes}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MessageCircle className="size-4" aria-hidden />
          <span className="sr-only">Comments:</span>
          {post.comments}
        </span>
      </footer>
    </article>
  );
}
