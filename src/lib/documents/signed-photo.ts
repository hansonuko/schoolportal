import type { createClient } from "@/lib/supabase/server";

// Generalizes getCurrentUser's resolveAvatarUrl pattern (src/lib/auth/current-user.ts)
// for any private Storage bucket a printable document needs a photo from —
// both `avatars` (the student's own portal upload) and `admission-photos`
// (the passport submitted on the public application, before any avatar
// exists) use this. A short-lived signed URL, minted per request — never a
// public URL, since both buckets are private.
export async function createSignedPhotoUrl(
  supabase: Awaited<ReturnType<typeof createClient>>,
  bucket: "avatars" | "admission-photos",
  path: string | null,
): Promise<string | null> {
  if (!path) return null;
  const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
}
