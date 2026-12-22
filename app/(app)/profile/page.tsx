import { Suspense } from "react";

import { ProfileSkeleton } from "@/components/profile/ProfileSkeleton";
import { ProfileView } from "@/components/profile/ProfileView";
import { getHabitFolders, getHabitStats } from "@/lib/habits";
import { getJournalEntries } from "@/lib/journal";
import { getTimeZone, getToday } from "@/lib/timezone";
import { requireCurrentUser } from "@/lib/user";

const BIO = "trying to read more, scroll less. one small thing a day.";

async function ProfileContent() {
  const user = await requireCurrentUser();

  const [today, timeZone] = await Promise.all([getToday(), getTimeZone()]);

  const [folders, stats, journalEntries] = await Promise.all([
    getHabitFolders(user.id, today),
    getHabitStats(user.id, today, timeZone),
    getJournalEntries(user.id),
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
      userId={user.id}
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
