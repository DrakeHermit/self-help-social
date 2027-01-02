import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export type ProfileHeaderProps = {
  name: string;
  handle: string;
  joinedLabel: string;
  initials: string;
  bio: string | null;
  // Buttons for the owner; left out on the public profile.
  actions?: React.ReactNode;
};

export function ProfileHeader({
  name,
  handle,
  joinedLabel,
  initials,
  bio,
  actions,
}: ProfileHeaderProps) {
  return (
    <header className="-mt-12 overflow-hidden rounded-none border border-border/70 border-x-0 border-t-0 bg-card shadow-sm lg:mt-0 lg:rounded-3xl lg:border-x lg:border-t">
      <div className="h-28 bg-gradient-to-r from-[#f1e2d3] via-[#efe7db] to-[#dfe3d6]" />

      <div className="px-4 pb-5 md:px-5 sm:px-6 sm:pb-6">
        <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex min-w-0 items-end gap-4">
            <Avatar className="size-20 shrink-0 ring-4 ring-card sm:size-24">
              <AvatarFallback className="bg-primary font-serif text-2xl font-medium uppercase tracking-wide text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="mt-6 min-w-0 sm:pb-1">
              <h1 className="break-words font-serif text-2xl leading-none tracking-tight text-foreground sm:text-3xl">
                {name}
              </h1>
              <p className="mt-1.5 truncate font-mono text-xs lowercase text-muted-foreground">
                @{handle} · {joinedLabel}
              </p>
            </div>
          </div>

          {actions ? (
            <div className="flex w-full items-center gap-2 sm:w-auto sm:shrink-0">
              {actions}
            </div>
          ) : null}
        </div>

        {bio ? (
          <p className="mt-4 max-w-xl break-words text-sm leading-relaxed text-muted-foreground">
            {bio}
          </p>
        ) : null}
      </div>
    </header>
  );
}
