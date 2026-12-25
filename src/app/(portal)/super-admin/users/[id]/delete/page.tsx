import { createClient } from "@/lib/supabase/server";
import { deleteUser } from "../../actions";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";

export default async function DeleteUserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, user_roles(role)")
    .eq("id", id)
    .single();

  if (!profile) {
    return <p className="text-sm text-muted-foreground">User not found.</p>;
  }

  const isStudent = (profile.user_roles ?? []).some((r) => r.role === "student");
  const { count: enrollmentCount } = isStudent
    ? await supabase
        .from("student_class_enrollments")
        .select("*", { count: "exact", head: true })
        .eq("profile_id", id)
    : { count: 0 };

  return (
    <RevealGroup className="space-y-6">
      {error && (
        <RevealItem>
          <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        </RevealItem>
      )}

      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle className="text-destructive">
              Delete &quot;{profile.full_name}&quot;?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-foreground">
              This permanently deletes the login (Supabase Auth account) and
              profile.{" "}
              {enrollmentCount
                ? `This will also remove ${enrollmentCount} class enrollment(s).`
                : ""}
            </p>
            <p className="text-sm text-muted-foreground">
              If this account has other recorded history (grades, attendance,
              payments, authored records, a promotion, etc.), the delete will
              be blocked outright by the database rather than silently
              destroying anything — you&apos;ll see the error here if that
              happens.
            </p>

            <form action={deleteUser} className="flex gap-3">
              <input type="hidden" name="profileId" value={profile.id} />
              <Button type="button" variant="outline" asChild>
                <a href="/super-admin/users">Cancel</a>
              </Button>
              <Button type="submit" variant="destructive">
                Delete anyway
              </Button>
            </form>
          </CardContent>
        </GlassCard>
      </RevealItem>
    </RevealGroup>
  );
}
