import { Suspense } from "react";
import { connection } from "next/server";

import { HomeAside, HomeAsideSkeleton } from "@/components/home/HomeAside";
import { HomeFeed } from "@/components/home/HomeFeed";
import { RightAside } from "@/components/RightAside";
import { getGlobalPosts } from "@/lib/posts";
import { getCurrentUser } from "@/lib/user";

async function HomeFeedLoader() {
  await connection();
  const [posts, user] = await Promise.all([
    getGlobalPosts(),
    getCurrentUser(),
  ]);

  return (
    <HomeFeed
      initialPosts={posts}
      now={new Date().toISOString()}
      author={
        user
          ? {
              name: user.name,
              handle: user.username,
              initials: user.initials,
            }
          : null
      }
    />
  );
}

function HomeFeedSkeleton() {
  return (
    <div className="space-y-3" aria-hidden>
      <div className="h-56 w-full animate-pulse rounded-2xl bg-muted" />
      <div className="h-40 w-full animate-pulse rounded-2xl bg-muted" />
      <div className="h-40 w-full animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}

export default function Home() {
  return (
    <div className="flex w-full justify-center gap-6 px-2 pb-12 pt-4 sm:px-3 lg:pt-6">
      <div className="w-full min-w-0 max-w-6xl">
        <h1 className="sr-only">Home</h1>
        <Suspense fallback={<HomeFeedSkeleton />}>
          <HomeFeedLoader />
        </Suspense>
      </div>
      <RightAside>
        <Suspense fallback={<HomeAsideSkeleton />}>
          <HomeAside />
        </Suspense>
      </RightAside>
    </div>
  );
}
