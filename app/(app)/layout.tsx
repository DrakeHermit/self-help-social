import { Suspense } from "react";

import { MainContent } from "@/components/MainContent";
import { MobileNav, MobileNavFallback } from "@/components/MobileNav";
import { NavBar, NavBarFallback } from "@/components/NavBar";
import { SideBar } from "@/components/SideBar";
import { getCurrentUser } from "@/lib/user";

async function NavBarWithUser() {
  const user = await getCurrentUser();
  return <NavBar initials={user?.initials} signedIn={!!user} />;
}

async function SideBarWithUser() {
  const user = await getCurrentUser();
  return (
    <SideBar
      name={user?.name}
      handle={user?.username}
      initials={user?.initials}
      signedIn={!!user}
    />
  );
}

async function MobileNavWithUser() {
  const user = await getCurrentUser();
  return <MobileNav signedIn={!!user} />;
}

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<NavBarFallback />}>
        <NavBarWithUser />
      </Suspense>
      <div className="flex flex-1">
        <Suspense fallback={<SideBar />}>
          <SideBarWithUser />
        </Suspense>
        <MainContent>{children}</MainContent>
      </div>
      <Suspense fallback={<MobileNavFallback />}>
        <MobileNavWithUser />
      </Suspense>
    </div>
  );
}
