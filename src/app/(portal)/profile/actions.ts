"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// Only the storage path (a short string) crosses this Server Action — the
// image bytes go straight from the browser to Supabase Storage, never
// through this Next.js server (Workers CPU limit, root CLAUDE.md #4).
export async function setAvatarPath(
  avatarPath: string,
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const { error } = await supabase
    .from("profiles")
    .update({ avatar_path: avatarPath })
    .eq("id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  return {};
}
