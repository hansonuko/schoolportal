"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { roleRequiresDivision, type AppRole } from "./roles";

const PATH = "/super-admin/users";

// Invite needs the service role (auth.admin.inviteUserByEmail) — same shape
// as principal/admissions/actions.ts#approveApplication's thin-forward to
// an Edge Function, since a plain Server Action can't create auth.users
// rows.
async function invokeAdminManageUser(
  supabase: Awaited<ReturnType<typeof createClient>>,
  body: Record<string, unknown>,
) {
  const { error } = await supabase.functions.invoke("admin-manage-user", { body });
  if (!error) return null;

  let message = error.message;
  try {
    const responseBody = await (error as { context?: Response }).context?.json?.();
    if (responseBody?.error) message = responseBody.error;
  } catch {
    // Fall back to error.message above.
  }
  return message;
}

export async function createUser(formData: FormData) {
  const supabase = await createClient();
  const role = String(formData.get("role"));
  const divisionId = String(formData.get("divisionId") ?? "");
  const password = String(formData.get("password") ?? "");

  if (roleRequiresDivision(role) && !divisionId) {
    redirect(`${PATH}/new?error=${encodeURIComponent("Division is required for this role")}`);
  }

  const message = await invokeAdminManageUser(supabase, {
    action: "invite",
    email: String(formData.get("email")),
    fullName: String(formData.get("fullName")),
    role,
    divisionId: roleRequiresDivision(role) ? divisionId : null,
    // Omitted entirely (rather than sent as "") when blank — the Edge
    // Function branches on whether a password was supplied at all to
    // decide invite-by-email vs. create-with-password.
    password: password || undefined,
  });

  if (message) {
    redirect(`${PATH}/new?error=${encodeURIComponent(message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}

// Name/role/division are plain RLS-scoped writes (profiles_update_super_admin
// and the existing user_roles_*_super_admin policies already cover these);
// only an email change needs the Edge Function's service-role path.
export async function updateUserProfile(formData: FormData) {
  const supabase = await createClient();
  const profileId = String(formData.get("profileId"));
  const editPath = `${PATH}/${profileId}/edit`;
  const role = String(formData.get("role")) as AppRole;
  const divisionId = String(formData.get("divisionId") ?? "");
  const email = String(formData.get("email"));
  const currentEmail = String(formData.get("currentEmail"));

  if (roleRequiresDivision(role) && !divisionId) {
    redirect(`${editPath}?error=${encodeURIComponent("Division is required for this role")}`);
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({ full_name: String(formData.get("fullName")) })
    .eq("id", profileId);

  if (profileError) {
    redirect(`${editPath}?error=${encodeURIComponent(profileError.message)}`);
  }

  const { error: deleteRoleError } = await supabase
    .from("user_roles")
    .delete()
    .eq("profile_id", profileId);

  if (deleteRoleError) {
    redirect(`${editPath}?error=${encodeURIComponent(deleteRoleError.message)}`);
  }

  const { error: roleError } = await supabase.from("user_roles").insert({
    profile_id: profileId,
    role,
    division_id: roleRequiresDivision(role) ? divisionId : null,
  });

  if (roleError) {
    redirect(`${editPath}?error=${encodeURIComponent(roleError.message)}`);
  }

  if (email !== currentEmail) {
    const message = await invokeAdminManageUser(supabase, {
      action: "update-email",
      profileId,
      email,
    });
    if (message) {
      redirect(`${editPath}?error=${encodeURIComponent(message)}`);
    }
  }

  revalidatePath(PATH);
  redirect(PATH);
}

export async function resetPassword(formData: FormData) {
  const supabase = await createClient();
  const profileId = String(formData.get("profileId"));
  const editPath = `${PATH}/${profileId}/edit`;
  const password = String(formData.get("newPassword") ?? "");

  if (!password) {
    redirect(`${editPath}?error=${encodeURIComponent("New password is required")}`);
  }

  const message = await invokeAdminManageUser(supabase, {
    action: "reset-password",
    profileId,
    password,
  });

  if (message) {
    redirect(`${editPath}?error=${encodeURIComponent(message)}`);
  }

  redirect(`${editPath}?passwordReset=1`);
}

export async function suspendUser(formData: FormData) {
  const supabase = await createClient();
  const profileId = String(formData.get("profileId"));

  const message = await invokeAdminManageUser(supabase, { action: "suspend", profileId });
  if (message) {
    redirect(`${PATH}?error=${encodeURIComponent(message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}

export async function unsuspendUser(formData: FormData) {
  const supabase = await createClient();
  const profileId = String(formData.get("profileId"));

  const message = await invokeAdminManageUser(supabase, { action: "unsuspend", profileId });
  if (message) {
    redirect(`${PATH}?error=${encodeURIComponent(message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}

export async function deleteUser(formData: FormData) {
  const supabase = await createClient();
  const profileId = String(formData.get("profileId"));

  const message = await invokeAdminManageUser(supabase, { action: "delete", profileId });
  if (message) {
    redirect(`${PATH}/${profileId}/delete?error=${encodeURIComponent(message)}`);
  }

  revalidatePath(PATH);
  redirect(PATH);
}
