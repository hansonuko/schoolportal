"use client";

// The one form in this app that is a Client Component calling the anon
// browser client directly, instead of a hand-rolled authenticated Server
// Action — there is no session to carry server-side for an anonymous
// applicant, and the anon key is already public, so doing the Storage
// upload + admission-submit invoke from the browser introduces no new
// trust boundary. Don't "fix" this back to a Server Action.

import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { brandingConfig } from "@/lib/branding.config";
import { AnimatedBackground } from "@/components/portal/animated-background";
import { SchoolCrest } from "@/components/portal/school-crest";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ClassOption {
  id: string;
  name: string;
  class_level: number;
  division_id: string;
  divisions: { name: string; division_type: string } | null;
}

export default function ApplyPage() {
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("classes")
      .select("id, name, class_level, division_id, divisions(name, division_type)")
      .order("class_level", { ascending: true })
      .then(({ data }) => {
        setClasses((data ?? []) as unknown as ClassOption[]);
        setLoadingClasses(false);
      });
  }, []);

  const classesByDivision = classes.reduce<Record<string, ClassOption[]>>((acc, c) => {
    const key = c.divisions?.name ?? "Classes";
    acc[key] = acc[key] ? [...acc[key], c] : [c];
    return acc;
  }, {});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const classId = String(formData.get("applyingForClassId") ?? "");
    const selectedClass = classes.find((c) => c.id === classId);

    if (!selectedClass) {
      setError("Please choose a class.");
      return;
    }
    if (!photoFile) {
      setError("Please attach a passport photograph.");
      return;
    }

    setSubmitting(true);

    const supabase = createClient();
    const applicationId = crypto.randomUUID();
    const extension = photoFile.name.split(".").pop() || "jpg";
    const photoPath = `${selectedClass.division_id}/${applicationId}/passport.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("admission-photos")
      .upload(photoPath, photoFile, { contentType: photoFile.type });

    if (uploadError) {
      setSubmitting(false);
      setError(uploadError.message);
      return;
    }

    const { error: invokeError } = await supabase.functions.invoke("admission-submit", {
      body: {
        divisionId: selectedClass.division_id,
        applyingForClassId: classId,
        studentFullName: String(formData.get("studentFullName") ?? ""),
        studentDateOfBirth: String(formData.get("studentDateOfBirth") ?? ""),
        studentGender: String(formData.get("studentGender") ?? ""),
        previousSchool: String(formData.get("previousSchool") ?? ""),
        homeAddress: String(formData.get("homeAddress") ?? ""),
        guardianFullName: String(formData.get("guardianFullName") ?? ""),
        guardianRelationship: String(formData.get("guardianRelationship") ?? ""),
        guardianPhone: String(formData.get("guardianPhone") ?? ""),
        guardianEmail: String(formData.get("guardianEmail") ?? ""),
        passportPhotoPath: photoPath,
        company: String(formData.get("company") ?? ""),
      },
    });

    setSubmitting(false);

    if (invokeError) {
      let message = invokeError.message;
      try {
        const body = await (invokeError as { context?: Response }).context?.json?.();
        if (body?.error) message = body.error;
      } catch {
        // Fall back to invokeError.message above.
      }
      setError(message);
      return;
    }

    setSubmitted(true);
  }

  return (
    <main className="relative flex-1 overflow-x-hidden px-4 py-12 sm:p-8">
      <AnimatedBackground />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
        className="glass-panel mx-auto w-full max-w-2xl space-y-6 rounded-xl p-8"
      >
        <div className="text-center">
          <SchoolCrest size="md" />
          <h1 className="mt-4 font-display text-2xl tracking-tight text-foreground">
            Admission Application
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {brandingConfig.schoolName}
          </p>
        </div>

        {submitted ? (
          <div className="space-y-2 text-center">
            <p className="text-base font-medium text-foreground">
              Application received.
            </p>
            <p className="text-sm text-muted-foreground">
              Our admissions team will review your application and contact
              you using the guardian details you provided.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Honeypot — real applicants never see or fill this. */}
            <input
              type="text"
              name="company"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
            />

            <section className="space-y-4">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Class applying for
              </h2>
              <div className="space-y-1.5">
                <Label htmlFor="applyingForClassId">Class</Label>
                <select
                  id="applyingForClassId"
                  name="applyingForClassId"
                  required
                  disabled={loadingClasses}
                  defaultValue=""
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                >
                  <option value="" disabled>
                    {loadingClasses ? "Loading classes…" : "Select a class"}
                  </option>
                  {Object.entries(classesByDivision).map(([divisionName, divisionClasses]) => (
                    <optgroup key={divisionName} label={divisionName}>
                      {divisionClasses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Student details
              </h2>
              <div className="space-y-1.5">
                <Label htmlFor="studentFullName">Student full name</Label>
                <Input id="studentFullName" name="studentFullName" required />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="studentDateOfBirth">Date of birth</Label>
                  <Input id="studentDateOfBirth" name="studentDateOfBirth" type="date" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="studentGender">Gender</Label>
                  <select
                    id="studentGender"
                    name="studentGender"
                    required
                    defaultValue=""
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                  >
                    <option value="" disabled>Select</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="previousSchool">Previous school (if any)</Label>
                <Input id="previousSchool" name="previousSchool" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="homeAddress">Home address</Label>
                <Textarea id="homeAddress" name="homeAddress" required rows={2} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="passportPhoto">Passport photograph</Label>
                <input
                  id="passportPhoto"
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground file:mr-3 file:rounded-md file:border-0 file:bg-brand-primary file:px-3 file:py-1.5 file:text-sm file:text-brand-primary-foreground"
                />
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Parent / guardian details
              </h2>
              <div className="space-y-1.5">
                <Label htmlFor="guardianFullName">Guardian full name</Label>
                <Input id="guardianFullName" name="guardianFullName" required />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="guardianRelationship">Relationship to student</Label>
                  <select
                    id="guardianRelationship"
                    name="guardianRelationship"
                    required
                    defaultValue=""
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
                  >
                    <option value="" disabled>Select</option>
                    <option value="mother">Mother</option>
                    <option value="father">Father</option>
                    <option value="guardian">Guardian</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="guardianPhone">Phone number</Label>
                  <Input id="guardianPhone" name="guardianPhone" type="tel" required />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="guardianEmail">Email address</Label>
                <Input id="guardianEmail" name="guardianEmail" type="email" required />
                <p className="text-xs text-muted-foreground">
                  If admitted, the student&apos;s portal login will be set up
                  using this email address.
                </p>
              </div>
            </section>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button type="submit" disabled={submitting} size="lg" className="w-full">
              {submitting ? "Submitting…" : "Submit application"}
            </Button>
          </form>
        )}
      </motion.div>
    </main>
  );
}
