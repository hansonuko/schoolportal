import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/current-user";
import { AvatarUploadForm } from "./avatar-upload-form";
import {
  GlassCard,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) return null; // (portal) layout already redirects to /login

  return (
    <RevealGroup className="mx-auto max-w-2xl space-y-6 p-8">
      <RevealItem>
        <h1 className="font-display text-3xl tracking-tight text-foreground">
          Profile settings
        </h1>
      </RevealItem>

      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle>Photo</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Shown next to your name across the portal.
            </p>
          </CardHeader>
          <CardContent>
            <AvatarUploadForm
              userId={user.id}
              fullName={user.fullName}
              avatarUrl={user.avatarUrl}
            />
          </CardContent>
        </GlassCard>
      </RevealItem>

      <RevealItem>
        <GlassCard>
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p className="text-foreground">{user.fullName}</p>
            <p className="text-muted-foreground">{user.email}</p>
            <p className="text-muted-foreground">
              {user.roles.map((r) => r.role).join(", ") || "no roles assigned"}
            </p>
          </CardContent>
        </GlassCard>
      </RevealItem>

      {user.roles.some((r) => r.role === "student") && (
        <RevealItem>
          <Link
            href="/id-card"
            className="inline-block text-sm text-brand-primary hover:underline"
          >
            Download my ID card →
          </Link>
        </RevealItem>
      )}
    </RevealGroup>
  );
}
