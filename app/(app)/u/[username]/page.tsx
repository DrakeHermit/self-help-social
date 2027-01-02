import { Suspense } from "react";
import { type Metadata } from "next";
import { notFound } from "next/navigation";

import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileHeaderSkeleton } from "@/components/profile/ProfileSkeleton";
import { getPublicProfile } from "@/lib/user";

type PublicProfilePageProps = {
  params: Promise<{ username: string }>;
};

export async function generateMetadata({
  params,
}: PublicProfilePageProps): Promise<Metadata> {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  return profile ? { title: `${profile.name} (@${profile.username})` } : {};
}

// What anyone can see of a user, signed in or not. It looks the same to
// everyone, so private things like habits and the journal don't belong here.
async function PublicProfile({ params }: PublicProfilePageProps) {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) notFound();

  return (
    <ProfileHeader
      name={profile.name}
      handle={profile.username}
      joinedLabel={profile.joinedLabel}
      initials={profile.initials}
      bio={profile.bio}
    />
  );
}

export default function PublicProfilePage({ params }: PublicProfilePageProps) {
  return (
    <div className="w-full pb-12 pt-8 lg:px-6 lg:pt-4">
      <Suspense fallback={<ProfileHeaderSkeleton />}>
        <PublicProfile params={params} />
      </Suspense>
    </div>
  );
}
