import { createClient } from "@/lib/supabase/server";
import { updateSubject } from "../../actions";

export default async function EditSubjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: subject } = await supabase
    .from("subjects")
    .select("id, name, code, is_core")
    .eq("id", id)
    .single();

  if (!subject) {
    return (
      <p className="text-sm text-muted-foreground">Subject not found.</p>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <form
        action={updateSubject}
        className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
      >
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Edit subject
        </h2>
        <input type="hidden" name="id" value={subject.id} />
        <div>
          <label className="block text-sm text-muted-foreground">Name</label>
          <input
            name="name"
            required
            defaultValue={subject.name}
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
          />
        </div>
        <div>
          <label className="block text-sm text-muted-foreground">
            Code (optional)
          </label>
          <input
            name="code"
            defaultValue={subject.code ?? ""}
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            name="is_core"
            defaultChecked={subject.is_core}
            className="rounded border-border"
          />
          Core subject
        </label>
        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
          >
            Save
          </button>
          <a
            href="/principal/subjects"
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground"
          >
            Cancel
          </a>
        </div>
      </form>
    </div>
  );
}
