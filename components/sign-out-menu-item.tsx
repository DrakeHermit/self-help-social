"use client";

import { useTransition } from "react";
import { LogOut } from "lucide-react";

import { logout } from "@/actions/logout";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

export function SignOutMenuItem() {
  const [isPending, startTransition] = useTransition();

  return (
    <DropdownMenuItem
      disabled={isPending}
      onSelect={(event) => {
        // Keep the menu mounted until the redirect lands.
        event.preventDefault();
        startTransition(() => logout());
      }}
    >
      <LogOut aria-hidden="true" />
      {isPending ? "Signing out…" : "Sign out"}
    </DropdownMenuItem>
  );
}
