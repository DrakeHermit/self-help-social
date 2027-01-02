-- Paste this whole file into the Supabase SQL editor instead of running
-- "drizzle-kit push": push would ask whether "email" should be renamed to
-- "username". Afterwards push should report no changes.
ALTER TABLE "profiles" DROP CONSTRAINT IF EXISTS "profiles_email_unique";--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "username" text DEFAULT ('user_'::text || substr(md5((random())::text), 1, 8)) NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "bio" text;--> statement-breakpoint
CREATE UNIQUE INDEX "profiles_username_idx" ON "profiles" USING btree ("username");--> statement-breakpoint
ALTER TABLE "profiles" DROP COLUMN "email";--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_username_format" CHECK ("profiles"."username" ~ '^[a-z0-9_]{3,20}$');--> statement-breakpoint
DROP POLICY IF EXISTS "users can view their own profile" ON "profiles" CASCADE;--> statement-breakpoint
CREATE POLICY "anyone can view profiles" ON "profiles" AS PERMISSIVE FOR SELECT TO "anon", "authenticated" USING (true);--> statement-breakpoint
-- Same as before, minus the email. The username comes from the column default.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data ->> 'name', ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
-- The app expects every user to have a profile, so add any that are missing.
INSERT INTO public.profiles (id, name)
SELECT u.id, COALESCE(u.raw_user_meta_data ->> 'name', '')
FROM auth.users u
ON CONFLICT (id) DO NOTHING;
