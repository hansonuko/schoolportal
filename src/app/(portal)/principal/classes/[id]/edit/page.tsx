import { createClient } from "@/lib/supabase/server";
import { updateClass } from "../../actions";

export default async function EditClassPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: klass } = await supabase
    .from("classes")
    .select("id, name, class_level")
    .eq("id", id)
    .single();

  if (!klass) {
    return <p className="text-sm text-muted-foreground">Class not found.</p>;
  }

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <form
        action={updateClass}
        className="space-y-4 rounded-xl border border-border bg-surface/60 p-6 shadow-lg backdrop-blur-lg"
      >
        <h2 className="font-display text-lg tracking-tight text-foreground">
          Edit class
        </h2>
        <input type="hidden" name="id" value={klass.id} />
        <div>
          <label className="block text-sm text-muted-foreground">Name</label>
          <input
            name="name"
            required
            defaultValue={klass.name}
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
          />
        </div>
        <div>
          <label className="block text-sm text-muted-foreground">
            Class level (ordering)
          </label>
          <input
            name="class_level"
            type="number"
            required
            defaultValue={klass.class_level}
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary"
          />
        </div>
        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-brand-primary-foreground transition-opacity disabled:opacity-50"
          >
            Save
          </button>
          <a
            href="/principal/classes"
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground"
          >
            Cancel
          </a>
        </div>
      </form>
    </div>
  );
}
