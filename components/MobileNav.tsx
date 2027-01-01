"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Home, Plus, Sprout, Users } from "lucide-react";
import type { ComponentProps } from "react";
import type { LucideIcon } from "lucide-react";

import { QuickCheckIn } from "@/components/check-in/QuickCheckIn";
import { cn } from "@/lib/utils";

type MobileNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  // Loads the whole page, data included, before the user clicks.
  prefetch?: boolean;
};

const MOBILE_NAV_ITEMS: MobileNavItem[] = [
  { label: "Home", href: "/", icon: Home },
  { label: "Find", href: "/discover", icon: Compass },
  { label: "Profile", href: "/profile", icon: Sprout, prefetch: true },
  { label: "Partners", href: "/partners", icon: Users },
];

const isActivePath = (pathname: string, href: string) => {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
};

type MobileNavViewProps = {
  pathname: string;
  // false for visitors; undefined while it's unknown (Suspense fallback).
  signedIn?: boolean;
};

const ITEM_CLASS =
  "flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-inset";

// Receives the trigger props from the dialog (`asChild`), so it must spread them.
const CheckInButton = (props: ComponentProps<"button">) => (
  <button
    type="button"
    {...props}
    className={cn(ITEM_CLASS, "text-primary disabled:opacity-50")}
  >
    <Plus className="h-5 w-5 stroke-[2.25]" aria-hidden="true" />
    <span>Check in</span>
  </button>
);

const MobileNavView = ({ pathname, signedIn }: MobileNavViewProps) => {
  const showCheckIn = signedIn !== false;
  const columns = MOBILE_NAV_ITEMS.length + (showCheckIn ? 1 : 0);
  const [before, after] = [
    MOBILE_NAV_ITEMS.slice(0, 2),
    MOBILE_NAV_ITEMS.slice(2),
  ];

  const renderItem = ({ label, href, icon: Icon, prefetch }: MobileNavItem) => {
    const active = isActivePath(pathname, href);
    return (
      <li key={href} className="flex">
        <Link
          href={href}
          prefetch={prefetch}
          aria-current={active ? "page" : undefined}
          className={cn(
            ITEM_CLASS,
            active ? "text-primary" : "text-[#9a8a78] hover:text-[#f5ece0]",
          )}
        >
          <Icon
            className={cn("h-5 w-5", active ? "stroke-[2.25]" : "stroke-[1.75]")}
            aria-hidden="true"
          />
          <span>{label}</span>
        </Link>
      </li>
    );
  };

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/5 bg-[#2a221b] text-[#f1e7d9] pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul
        className="grid h-16 items-stretch"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {before.map(renderItem)}
        {showCheckIn ? (
          <li className="flex">
            {signedIn ? (
              <QuickCheckIn>
                <CheckInButton />
              </QuickCheckIn>
            ) : (
              <CheckInButton disabled />
            )}
          </li>
        ) : null}
        {after.map(renderItem)}
      </ul>
    </nav>
  );
};

export const MobileNav = ({ signedIn }: { signedIn?: boolean }) => {
  const pathname = usePathname() ?? "/";
  return <MobileNavView pathname={pathname} signedIn={signedIn} />;
};

export const MobileNavFallback = () => <MobileNavView pathname="" />;
