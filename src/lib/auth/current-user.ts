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
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, email, school_id, user_roles(role, division_id)")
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
  };
}
