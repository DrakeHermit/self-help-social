import { isAuthRetryableFetchError, type AuthError } from "@supabase/supabase-js";

import { UserError } from "@/lib/action-result";

// Supabase auth messages ("Invalid login credentials", ...) are written for
// the user and pass through. Network failures ("fetch failed") are not, so
// they get a friendlier message.
export function toAuthUserError(error: AuthError): UserError {
  if (isAuthRetryableFetchError(error)) {
    return new UserError(
      "Can't reach the sign-in service right now. Try again in a moment.",
    );
  }
  return new UserError(error.message);
}
