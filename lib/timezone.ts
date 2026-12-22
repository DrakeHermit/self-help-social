import { cache } from "react";
import { cookies } from "next/headers";

import { dateInTimeZone, isValidTimeZone, TIMEZONE_COOKIE } from "@/lib/dates";

// The visitor's timezone, kept in a cookie by <TimeZoneSync />. Until the
// browser has reported one (or if it's nonsense) the server's own is used.
export const getTimeZone = cache(async (): Promise<string> => {
  const value = (await cookies()).get(TIMEZONE_COOKIE)?.value;
  if (value && isValidTimeZone(value)) return value;
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
});

// Today's date where the user is, which can differ from the server's date.
export async function getToday(): Promise<string> {
  // Read the cookie first: Next.js only allows the current time in a page after
  // request data has been read, otherwise it could be prerendered.
  const timeZone = await getTimeZone();
  return dateInTimeZone(new Date(), timeZone);
}
