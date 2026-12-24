import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

type Role = Database["public"]["Enums"]["app_role"];

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  schoolId: string;
  roles: { role: Role; divisionId: string | null }[];
  isSuperAdmin: boolean;
  avatarUrl: string | null;
}

// The avatars bucket is private, so avatar_path (a storage object path, not
// a public URL) only becomes displayable via a short-lived signed URL
// minted per request.
async function resolveAvatarUrl(
  supabase: Awaited<ReturnType<typeof createClient>>,
  avatarPath: string | null,
): Promise<string | null> {
  if (!avatarPath) return null;
  const { data } = await supabase.storage
    .from("avatars")
    .createSignedUrl(avatarPath, 3600);
  return data?.signedUrl ?? null;
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, email, school_id, avatar_path, user_roles(role, division_id)")
    .eq("id", user.id)
    .single();

  if (!profile) return null;

  const roles = (profile.user_roles ?? []).map((r) => ({
    role: r.role,
    divisionId: r.division_id,
  }));

  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    schoolId: profile.school_id,
    roles,
    isSuperAdmin: roles.some((r) => r.role === "super_admin"),
    avatarUrl: await resolveAvatarUrl(supabase, profile.avatar_path),
  };
}
