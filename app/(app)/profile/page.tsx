import { Suspense } from "react";

import { ProfileSkeleton } from "@/components/profile/ProfileSkeleton";
import { ProfileView } from "@/components/profile/ProfileView";
import { getHabitFolders, getHabitStats } from "@/lib/habits";
import { getJournalEntries } from "@/lib/journal";
import { getTimeZone, getToday } from "@/lib/timezone";
import { requireCurrentUser, requireUserId } from "@/lib/user";

// The nav links preload this page with its data on purpose. Next.js reports that
// as a possible mistake in development, so turn that check off here.
export const instant = false;

const BIO = "trying to read more, scroll less. one small thing a day.";

async function ProfileContent() {
  const userId = await requireUserId();

  const [today, timeZone] = await Promise.all([getToday(), getTimeZone()]);

  const [user, folders, stats, journalEntries] = await Promise.all([
    requireCurrentUser(),
    getHabitFolders(userId, today),
    getHabitStats(userId, today, timeZone),
    getJournalEntries(userId),
  ]);

  const header = {
    name: user.name,
    handle: user.handle,
    joinedLabel: user.joinedLabel,
    initials: user.initials,
    bio: BIO,
  };

  return (
    <ProfileView
      user={header}
      stats={stats}
      folders={folders}
      journalEntries={journalEntries}
      userId={userId}
    />
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}
