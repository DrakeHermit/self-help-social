"use server";

import { runAction, type ActionResult } from "@/lib/action-result";
import { toAuthUserError } from "@/lib/supabase/errors";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, parseInput } from "@/lib/validation";

export async function login(
  email: string,
  password: string,
): Promise<ActionResult> {
  return runAction(async () => {
    const input = parseInput(loginSchema, { email, password });
    const supabase = await createClient();

    const { error } = await supabase.auth.signInWithPassword(input);
    if (error) throw toAuthUserError(error);
  });
}
