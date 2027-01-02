"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Eye, Plus, Settings } from "lucide-react";

import { updateProfile } from "@/actions/profile";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BIO_MAX, NAME_MAX, USERNAME_MAX } from "@/lib/limits";

export type ProfileActionsProps = {
  profile: { name: string; username: string; bio: string | null };
};

// The buttons on your own profile.
export function ProfileActions({ profile }: ProfileActionsProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        asChild
        variant="outline"
        size="icon"
        className="shrink-0 rounded-full"
      >
        <Link
          href={`/u/${profile.username}`}
          aria-label="See your public profile"
          title="See your public profile"
        >
          <Eye strokeWidth={1.75} aria-hidden />
        </Link>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="flex-1 rounded-full lowercase sm:flex-none"
          >
            <Settings strokeWidth={1.75} aria-hidden />
            edit
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>
              Anyone can see these. Your habits and journal stay private.
            </DialogDescription>
          </DialogHeader>
          <ProfileForm profile={profile} onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
      <Button
        type="button"
        className="flex-[2] rounded-full lowercase sm:flex-none"
      >
        <Plus strokeWidth={2.25} aria-hidden />
        share streak
      </Button>
    </>
  );
}

function ProfileForm({
  profile,
  onClose,
}: ProfileActionsProps & { onClose: () => void }) {
  const id = useId();
  const [name, setName] = useState(profile.name);
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError(null);
    setSaving(true);
    try {
      const result = await updateProfile({ name, username, bio });
      if (result.ok) onClose();
      else setError(result.error);
    } catch {
      setError("That didn't save. Try again?");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-name`} className="lowercase text-foreground">
          name
        </Label>
        <Input
          id={`${id}-name`}
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={NAME_MAX}
          autoComplete="name"
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${id}-username`} className="lowercase text-foreground">
          username
        </Label>
        <Input
          id={`${id}-username`}
          value={username}
          onChange={(event) => setUsername(event.target.value.toLowerCase())}
          maxLength={USERNAME_MAX}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby={`${id}-username-hint`}
          required
        />
        <p
          id={`${id}-username-hint`}
          className="text-xs text-muted-foreground"
        >
          Letters, numbers and underscores. Changing it also changes the link to
          your profile.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${id}-bio`} className="lowercase text-foreground">
          bio
        </Label>
        <Textarea
          id={`${id}-bio`}
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          maxLength={BIO_MAX}
          placeholder="a line or two about you"
        />
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="mt-auto flex gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          disabled={saving}
          onClick={onClose}
          className="flex-1 rounded-full lowercase"
        >
          cancel
        </Button>
        <Button
          type="submit"
          disabled={saving || !name.trim() || !username.trim()}
          className="flex-1 rounded-full lowercase"
        >
          {saving ? "saving…" : "save"}
        </Button>
      </div>
    </form>
  );
}
