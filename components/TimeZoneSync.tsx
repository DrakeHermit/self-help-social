"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { TIMEZONE_COOKIE } from "@/lib/dates";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

// Tells the server which timezone the user is in, so "today" is their today.
export function TimeZoneSync() {
  const router = useRouter();

  useEffect(() => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!timeZone) return;

    const cookie = `${TIMEZONE_COOKIE}=${encodeURIComponent(timeZone)}`;
    if (document.cookie.split("; ").includes(cookie)) return;

    document.cookie = `${cookie}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
    // The page was rendered with another timezone, so render it again.
    router.refresh();
  }, [router]);

  return null;
}
