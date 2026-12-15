import { unstable_rethrow } from "next/navigation";

// Next.js hides the message of an error thrown from a server action in
// production builds, so actions return their outcome instead of throwing it.
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string };

// An error whose message is meant to be shown to the user. Anything else is
// treated as unexpected: it is logged on the server and the user only sees a
// generic message, so internals (like database errors) never reach the client.
export class UserError extends Error {}

export const GENERIC_ERROR = "Something went wrong. Try again?";

export async function runAction<T = void>(
  fn: () => Promise<T>,
): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (error) {
    // redirect() and friends signal through exceptions and must pass through.
    unstable_rethrow(error);
    if (error instanceof UserError) return { ok: false, error: error.message };
    console.error(error);
    return { ok: false, error: GENERIC_ERROR };
  }
}
