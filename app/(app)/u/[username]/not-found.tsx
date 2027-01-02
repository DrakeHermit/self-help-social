import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function ProfileNotFound() {
  return (
    <div className="flex w-full flex-col items-center gap-3 px-4 py-24 text-center">
      <h1 className="font-serif text-2xl tracking-tight text-foreground">
        nobody here by that name
      </h1>
      <p className="text-sm text-muted-foreground">
        They may have changed their username.
      </p>
      <Button asChild variant="outline" className="mt-2 rounded-full lowercase">
        <Link href="/">back home</Link>
      </Button>
    </div>
  );
}
