"use client";

import { useRef, useState, useTransition, type ChangeEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { setAvatarPath } from "./actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

export function AvatarUploadForm({
  userId,
  fullName,
  avatarUrl,
}: {
  userId: string;
  fullName: string;
  avatarUrl: string | null;
}) {
  const [preview, setPreview] = useState<string | null>(avatarUrl);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const initial = fullName.trim().charAt(0).toUpperCase() || "?";

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Please choose a PNG, JPEG, or WebP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Image must be smaller than 5MB.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    startTransition(async () => {
      const supabase = createClient();
      const extension = file.name.split(".").pop() || "jpg";
      // Owner-scoped path — the avatars bucket's RLS policies only allow
      // writes under "{auth.uid()}/...", enforced server-side regardless of
      // what this client sends.
      const path = `${userId}/avatar.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, cacheControl: "3600" });

      if (uploadError) {
        setError(uploadError.message);
        return;
      }

      const result = await setAvatarPath(path);
      if (result.error) {
        setError(result.error);
        return;
      }

      window.location.reload();
    });
  }

  return (
    <div className="flex items-center gap-5">
      <Avatar className="size-20">
        {preview ? <AvatarImage src={preview} alt={fullName} /> : null}
        <AvatarFallback className="bg-gradient-to-br from-brand-primary to-brand-accent text-xl font-semibold text-brand-primary-foreground">
          {initial}
        </AvatarFallback>
      </Avatar>

      <div className="space-y-2">
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          className="hidden"
          onChange={handleFileChange}
        />
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => inputRef.current?.click()}
        >
          {pending ? "Uploading…" : "Upload photo"}
        </Button>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <p className="text-xs text-muted-foreground">
          PNG, JPEG, or WebP. Max 5MB.
        </p>
      </div>
    </div>
  );
}
