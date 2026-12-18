"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@repo/ui/button";
import { Input } from "@repo/ui/input";

import { catalogService } from "@/services/catalog.service";
import type { CatalogEntry } from "@/types";

/** Ubah slug dan sampul katalog. Hanya dirender untuk admin. */
export function CatalogEditor({
  entry,
  onSaved,
}: {
  entry: CatalogEntry;
  onSaved: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await catalogService.updateCatalog(entry.id, {
        slug: String(formData.get("slug")).trim(),
        coverImageUrl: String(formData.get("coverImageUrl")).trim() || null,
      });
      setIsOpen(false);
      onSaved();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal menyimpan katalog."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) {
    return (
      <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
        Edit Slug & Sampul
      </Button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label className="block space-y-1 text-xs text-[#888888]">
        <span>Slug</span>
        <Input name="slug" defaultValue={entry.slug} required />
      </label>
      <label className="block space-y-1 text-xs text-[#888888]">
        <span>URL sampul</span>
        <Input
          name="coverImageUrl"
          type="url"
          defaultValue={entry.coverImageUrl ?? ""}
        />
      </label>
      {errorMessage && (
        <p role="alert" className="text-xs text-[#ff5555]">
          {errorMessage}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={isSaving}>
          {isSaving ? "Menyimpan..." : "Simpan"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsOpen(false)}
        >
          Batal
        </Button>
      </div>
    </form>
  );
}
