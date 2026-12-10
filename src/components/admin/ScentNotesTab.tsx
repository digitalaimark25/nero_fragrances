"use client";

import React, { useState } from "react";
import { Loader2, Plus, Sparkles, Trash2, Upload } from "lucide-react";
import { adminDeleteScentNote, adminUpsertScentNote } from "@/lib/admin-api";
import { trimTransparentPng } from "@/lib/image-trim";
import { uploadProductImage } from "@/lib/store-service";
import { ScentNoteItem } from "@/types/nero";

interface ScentNotesTabProps {
  scentNotes: ScentNoteItem[];
  onRefresh?: () => void;
  onNoteDeleted?: (noteId: string) => void;
}

const NOTE_CATEGORIES = [
  "Warm & Spicy",
  "Sweet & Gourmand",
  "Woody & Resinous",
  "Fresh & Fruity",
  "Floral & Musk",
];

export default function ScentNotesTab({
  scentNotes,
  onRefresh,
  onNoteDeleted,
}: ScentNotesTabProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Warm & Spicy");
  const [imageUrl, setImageUrl] = useState("");
  const [autoRemoveBg, setAutoRemoveBg] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type?: "info" | "error";
  } | null>(null);

  const showToast = (message: string, type: "info" | "error" = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  const handleUploadCutout = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadProgress(null);

    try {
      let fileToUpload: File = file;

      if (autoRemoveBg) {
        setUploadProgress("Removing background with AI...");
        const { removeBackground } = await import(
          "@imgly/background-removal"
        );
        const transparentBlob = await removeBackground(file, {
          publicPath:
            "https://staticimgly.com/@imgly/background-removal-data/1.7.0/dist/",
          model: "isnet_fp16",
          output: { format: "image/png" },
          progress: (_key: string, current: number, total: number) => {
            if (total > 0) {
              const pct = Math.min(100, Math.round((current / total) * 100));
              setUploadProgress(`Removing background with AI... ${pct}%`);
            } else {
              setUploadProgress("Removing background with AI...");
            }
          },
        });
        setUploadProgress("Trimming & verifying cutout...");
        fileToUpload = await trimTransparentPng(transparentBlob);
      }

      setUploadProgress("Uploading cutout...");
      const url = await uploadProductImage(fileToUpload);
      setImageUrl(url);
      showToast("Ingredient cutout uploaded.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to upload note image.",
        "error"
      );
    } finally {
      setUploading(false);
      setUploadProgress(null);
      e.target.value = "";
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanUrl = imageUrl.trim();
    if (!cleanName || !cleanUrl) {
      showToast("Enter a note name and upload a cutout image.", "error");
      return;
    }

    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const id = slug || `note-${Date.now()}`;

    setSaving(true);
    try {
      await adminUpsertScentNote({
        id,
        name: cleanName,
        imageUrl: cleanUrl,
        category,
        subtitle: "Artisanal Extrait Note",
        accentColor: "#C5A059",
      });
      setName("");
      setImageUrl("");
      showToast(`Added "${cleanName}" to Scent Notes Library.`);
      onRefresh?.();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to save scent note.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async (note: ScentNoteItem) => {
    setDeletingId(note.id);
    try {
      await adminDeleteScentNote(note.id);
      setConfirmDeleteId(null);
      onNoteDeleted?.(note.id);
      showToast(`Deleted "${note.name}".`);
      onRefresh?.();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete scent note.",
        "error"
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl text-[#1C1917]">
          Scent Notes Library ({scentNotes.length})
        </h2>
        <p className="text-xs text-[#5C554E] mt-0.5">
          Add unlimited botanical &amp; gourmand ingredient cutouts for the 3D
          Orbit Stage and Olfactory Scent Pyramid
        </p>
      </div>

      {toast && (
        <div
          className={`px-4 py-2.5 rounded-xl text-xs font-medium ${
            toast.type === "error"
              ? "bg-red-700 text-white"
              : "bg-[#1C1917] text-[#FAF7F2]"
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Add New Note Form */}
      <form
        onSubmit={handleAddNote}
        className="rounded-3xl bg-[#EFEAE2] border border-[#1C1917]/10 p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#C5A059]" />
          <h3 className="font-serif text-2xl text-[#1C1917]">
            + Add New Note
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          {/* Checkerboard Preview */}
          <div
            className="w-20 h-20 rounded-2xl border border-[#1C1917]/12 overflow-hidden shrink-0 flex items-center justify-center p-1.5"
            style={{
              backgroundImage:
                "linear-gradient(45deg, #E2DDD4 25%, transparent 25%), linear-gradient(-45deg, #E2DDD4 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #E2DDD4 75%), linear-gradient(-45deg, transparent 75%, #E2DDD4 75%)",
              backgroundSize: "12px 12px",
              backgroundPosition: "0 0, 0 6px, 6px -6px, -6px 0px",
              backgroundColor: "#FAF7F2",
            }}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={name || "Note preview"}
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="text-[10px] text-[#5C554E] text-center">
                PNG Preview
              </span>
            )}
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            <div>
              <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                Note Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Saffron, Tonka Bean"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
              >
                {NOTE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-2.5">
              <label
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1C1917] text-[#FAF7F2] text-xs font-semibold ${
                  uploading
                    ? "opacity-75 cursor-wait"
                    : "cursor-pointer hover:bg-[#2E2926]"
                }`}
              >
                {uploading ? (
                  <Loader2 className="w-3.5 h-3.5 text-[#C5A059] animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5 text-[#C5A059]" />
                )}
                {uploading
                  ? uploadProgress || "Uploading..."
                  : "Upload Transparent PNG"}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={handleUploadCutout}
                  className="hidden"
                />
              </label>

              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FAF7F2] border border-[#1C1917]/12 text-[11px] font-semibold text-[#1C1917] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoRemoveBg}
                  onChange={(e) => setAutoRemoveBg(e.target.checked)}
                  className="w-3.5 h-3.5 accent-[#1C1917] cursor-pointer"
                />
                <span>⚡ Auto-Remove Background (Free AI)</span>
              </label>
            </div>

            <div className="sm:col-span-2 flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Or paste transparent PNG URL"
                className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#1C1917]/15 text-xs"
              />
              <button
                type="submit"
                disabled={saving || uploading}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1C1917] hover:bg-[#2E2926] text-[#FAF7F2] text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5 text-[#C5A059]" />
                {saving ? "Saving..." : "Save Note"}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Notes Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
        {scentNotes.map((note) => {
          const isConfirming = confirmDeleteId === note.id;
          const isDeleting = deletingId === note.id;
          return (
            <div
              key={note.id}
              className="rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10 p-3 flex flex-col justify-between gap-2.5"
            >
              <div className="flex flex-col items-center text-center">
                <div
                  className="w-16 h-16 rounded-xl border border-[#1C1917]/10 flex items-center justify-center p-1.5 mb-2"
                  style={{
                    backgroundImage:
                      "linear-gradient(45deg, #E2DDD4 25%, transparent 25%), linear-gradient(-45deg, #E2DDD4 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #E2DDD4 75%), linear-gradient(-45deg, transparent 75%, #E2DDD4 75%)",
                    backgroundSize: "10px 10px",
                    backgroundPosition: "0 0, 0 5px, 5px -5px, -5px 0px",
                    backgroundColor: "#FAF7F2",
                  }}
                >
                  <img
                    src={note.imageUrl}
                    alt={note.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="text-xs font-bold text-[#1C1917] leading-tight">
                  {note.name}
                </p>
                {note.category && (
                  <p className="text-[10px] text-[#5C554E] mt-0.5">
                    {note.category}
                  </p>
                )}
              </div>

              {isConfirming ? (
                <div className="flex items-center justify-center gap-1.5 pt-1 border-t border-[#1C1917]/10">
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => handleConfirmDelete(note)}
                    className="px-2.5 py-1 rounded-full bg-red-700 text-white text-[10px] font-semibold cursor-pointer"
                  >
                    {isDeleting ? "..." : "Yes"}
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-2.5 py-1 rounded-full bg-[#FAF7F2] text-[#1C1917] text-[10px] font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(note.id)}
                  className="inline-flex items-center justify-center gap-1 py-1.5 rounded-full bg-[#FAF7F2] hover:bg-red-50 border border-[#1C1917]/10 text-[11px] font-semibold text-red-800 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Remove
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
