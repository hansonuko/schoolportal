import Link from "next/link";
import { brandingConfig } from "@/lib/branding.config";
import { GlassCard, CardContent } from "@/components/portal/glass-card";
import { RevealGroup, RevealItem } from "@/components/portal/reveal";
import { Button } from "@/components/ui/button";
import { AnimatedBackground } from "@/components/portal/animated-background";
import { SchoolCrest } from "@/components/portal/school-crest";

export default function Home() {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden p-8">
      <AnimatedBackground />
      <RevealGroup className="w-full max-w-md">
        <RevealItem>
          <GlassCard>
            <CardContent className="space-y-6 text-center">
              <SchoolCrest />

              <div>
                <h1 className="font-display text-3xl tracking-tight text-foreground">
                  {brandingConfig.schoolName}
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {brandingConfig.schoolMotto ??
                    `${brandingConfig.schoolName} management portal`}
                </p>
              </div>

              <Button asChild size="lg" className="w-full">
                <Link href="/login">Sign in</Link>
              </Button>

              {brandingConfig.featureFlags.admissionsModule && (
                <Button asChild variant="outline" size="lg" className="w-full">
                  <Link href="/apply">Apply for admission</Link>
                </Button>
              )}
            </CardContent>
          </GlassCard>
        </RevealItem>
      </RevealGroup>
    </main>
  );
}
