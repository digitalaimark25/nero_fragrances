"use client";

import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  adminDeleteProduct,
  adminSeedSamples,
  adminUpsertProduct,
} from "@/lib/admin-api";
import {
  resolveOrbitNoteAssets,
  SCENT_NOTES_LIBRARY,
} from "@/lib/scentNotesData";
import { trimTransparentPng } from "@/lib/image-trim";
import { uploadProductImage } from "@/lib/store-service";
import {
  FragranceGender,
  Product,
  PyramidIngredient,
  ScentCategory,
  ScentNoteItem,
  StockStatus,
} from "@/types/nero";

interface ProductsTabProps {
  products: Product[];
  scentNotes?: ScentNoteItem[];
  onRefresh?: () => void;
  onProductDeleted?: (productId: string) => void;
}

const CATEGORIES: ScentCategory[] = [
  "Warm & Spicy",
  "Sweet Gourmand",
  "Fresh & Tropical",
  "Woody & Oud",
];

const STOCK_OPTIONS: StockStatus[] = ["In Stock", "Low Stock", "Sold Out"];

function createBlankProduct(): Product {
  const id = `scent-${Date.now()}`;
  return {
    id,
    name: "",
    slug: id,
    subtitle: "",
    concentration: "EXTRAIT DE PARFUM",
    category: "Warm & Spicy",
    gender: "for-him",
    inspiredBy: "",
    price: 1250,
    compareAtPrice: 1500,
    image: "/images/cinnamon-rush.jpg",
    cutoutImage: "/images/cinnamon-rush-cutout.png",
    imageUrl: "/images/cinnamon-rush.jpg",
    galleryImages: [],
    hasTransparentBg: true,
    notes: ["Amber", "Vanilla", "Musk"],
    orbitNotes: ["amber", "vanilla", "cinnamon"],
    pyramid: {
      top: ["Bergamot", "Pink Pepper"],
      heart: ["Warm Amber", "Spiced Honey"],
      base: ["Madagascar Vanilla", "Cedarwood"],
    },
    pyramidIngredients: [],
    description: "",
    longevity: "12+ Hours",
    rating: 4.9,
    reviewCount: 12,
    stockStatus: "In Stock",
    featured: false,
    createdAt: Date.now(),
  };
}

export default function ProductsTab({
  products,
  scentNotes,
  onRefresh,
  onProductDeleted,
}: ProductsTabProps) {
  const availableNotes: ScentNoteItem[] =
    scentNotes && scentNotes.length > 0 ? scentNotes : SCENT_NOTES_LIBRARY;
  const notesById: Record<string, ScentNoteItem> = Object.fromEntries(
    availableNotes.map((n) => [n.id, n])
  );

  const [editing, setEditing] = useState<Product | null>(null);
  const [notesInput, setNotesInput] = useState("");
  const [topInput, setTopInput] = useState("");
  const [heartInput, setHeartInput] = useState("");
  const [baseInput, setBaseInput] = useState("");
  const [activePyramidTier, setActivePyramidTier] = useState<
    "top" | "heart" | "base"
  >("top");
  const [orbitError, setOrbitError] = useState<string | null>(null);
  const [autoRemoveBg, setAutoRemoveBg] = useState(true);
  const [uploadingTarget, setUploadingTarget] = useState<
    "card" | "cutout" | "gallery" | null
  >(null);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type?: "info" | "warning" | "error";
  } | null>(null);

  const showToast = (
    message: string,
    type: "info" | "warning" | "error" = "info"
  ) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const openEditor = (product: Product) => {
    const initialOrbit =
      product.orbitNotes && product.orbitNotes.length > 0
        ? product.orbitNotes
        : resolveOrbitNoteAssets(undefined, product.notes, availableNotes).map(
            (n) => n.id
          );
    const cardImage = product.image || product.imageUrl;
    setEditing({
      ...product,
      gender: product.gender || "for-him",
      inspiredBy: product.inspiredBy || "",
      image: cardImage,
      imageUrl: cardImage,
      cutoutImage: product.cutoutImage || "",
      galleryImages: product.galleryImages || [],
      pyramidIngredients: product.pyramidIngredients || [],
      orbitNotes: initialOrbit,
    });
    setOrbitError(null);
    setUploadError(null);
    setNotesInput(product.notes.join(", "));
    setTopInput(product.pyramid.top.join(", "));
    setHeartInput(product.pyramid.heart.join(", "));
    setBaseInput(product.pyramid.base.join(", "));
  };

  const toggleOrbitNote = (noteId: string) => {
    if (!editing) return;
    setOrbitError(null);
    const current = editing.orbitNotes || [];
    if (current.includes(noteId)) {
      setEditing({
        ...editing,
        orbitNotes: current.filter((id) => id !== noteId),
      });
      return;
    }
    if (current.length >= 3) {
      setOrbitError("You can select up to 3 orbiting notes. Deselect one first.");
      return;
    }
    setEditing({
      ...editing,
      orbitNotes: [...current, noteId],
    });
  };

  const handleSeedSamples = async () => {
    setSeeding(true);
    try {
      const res = await adminSeedSamples();
      showToast(`Seeded ${res.seededCount} sample perfumes & store defaults.`);
      onRefresh?.();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to seed sample products.",
        "error"
      );
    } finally {
      setSeeding(false);
    }
  };

  const generateCutoutFile = async (file: File): Promise<File> => {
    setUploadProgress("Removing background with AI...");
    const { removeBackground } = await import("@imgly/background-removal");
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
    return trimTransparentPng(transparentBlob);
  };

  const handleCardImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploadingTarget("card");
    setUploadProgress("Uploading storefront photo...");
    setUploadError(null);

    try {
      const cardUrl = await uploadProductImage(file);
      setEditing((prev) =>
        prev ? { ...prev, image: cardUrl, imageUrl: cardUrl } : prev
      );

      if (autoRemoveBg) {
        const cutoutFile = await generateCutoutFile(file);
        setUploadProgress("Uploading animation cutout...");
        const cutoutUrl = await uploadProductImage(cutoutFile);
        setEditing((prev) =>
          prev
            ? {
                ...prev,
                image: cardUrl,
                imageUrl: cardUrl,
                cutoutImage: cutoutUrl,
                hasTransparentBg: true,
              }
            : prev
        );
        showToast(
          "Storefront photo & AI transparent cutout uploaded to Vercel Blob."
        );
      } else {
        showToast("Storefront card image uploaded to Vercel Blob.");
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to process or upload bottle image.";
      setUploadError(message);
      showToast(message, "error");
    } finally {
      setUploadingTarget(null);
      setUploadProgress(null);
      e.target.value = "";
    }
  };

  const handleCutoutImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploadingTarget("cutout");
    setUploadProgress(null);
    setUploadError(null);

    try {
      const fileToUpload = autoRemoveBg
        ? await generateCutoutFile(file)
        : file;

      setUploadProgress("Uploading animation cutout...");
      const cutoutUrl = await uploadProductImage(fileToUpload);
      const isTransparent = autoRemoveBg || file.type === "image/png";

      setEditing((prev) =>
        prev
          ? {
              ...prev,
              cutoutImage: cutoutUrl,
              hasTransparentBg: isTransparent,
            }
          : prev
      );

      showToast(
        autoRemoveBg
          ? "Background removed, auto-trimmed & cutout uploaded."
          : "Custom transparent cutout uploaded."
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to process or upload animation cutout.";
      setUploadError(message);
      showToast(message, "error");
    } finally {
      setUploadingTarget(null);
      setUploadProgress(null);
      e.target.value = "";
    }
  };

  const handleGalleryUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !editing) return;
    setUploadingTarget("gallery");
    setUploadProgress(`Uploading ${files.length} gallery photo(s)...`);
    setUploadError(null);

    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const url = await uploadProductImage(file);
        uploadedUrls.push(url);
      }
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              galleryImages: [
                ...(prev.galleryImages || []),
                ...uploadedUrls,
              ],
            }
          : prev
      );
      showToast(`Added ${uploadedUrls.length} gallery photo(s).`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to upload gallery photo(s).";
      setUploadError(message);
      showToast(message, "error");
    } finally {
      setUploadingTarget(null);
      setUploadProgress(null);
      e.target.value = "";
    }
  };

  const moveGalleryImage = (index: number, direction: -1 | 1) => {
    if (!editing) return;
    const list = [...(editing.galleryImages || [])];
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    setEditing({ ...editing, galleryImages: list });
  };

  const removeGalleryImage = (index: number) => {
    if (!editing) return;
    setEditing({
      ...editing,
      galleryImages: (editing.galleryImages || []).filter((_, i) => i !== index),
    });
  };

  const addPyramidIngredient = (note: ScentNoteItem) => {
    if (!editing) return;
    const current = editing.pyramidIngredients || [];
    const existingIdx = current.findIndex((item) => item.noteId === note.id);
    if (existingIdx >= 0) {
      // Update tier if already added
      const next = [...current];
      next[existingIdx] = { ...next[existingIdx], tier: activePyramidTier };
      setEditing({ ...editing, pyramidIngredients: next });
      return;
    }
    const nextItem: PyramidIngredient = {
      noteId: note.id,
      name: note.name,
      imageUrl: note.imageUrl,
      tier: activePyramidTier,
    };
    setEditing({ ...editing, pyramidIngredients: [...current, nextItem] });
  };

  const updatePyramidIngredientTier = (
    noteId: string,
    tier: "top" | "heart" | "base"
  ) => {
    if (!editing) return;
    setEditing({
      ...editing,
      pyramidIngredients: (editing.pyramidIngredients || []).map((item) =>
        item.noteId === noteId ? { ...item, tier } : item
      ),
    });
  };

  const removePyramidIngredient = (noteId: string) => {
    if (!editing) return;
    setEditing({
      ...editing,
      pyramidIngredients: (editing.pyramidIngredients || []).filter(
        (item) => item.noteId !== noteId
      ),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;

    const selectedOrbit = editing.orbitNotes || [];
    if (selectedOrbit.length < 1 || selectedOrbit.length > 3) {
      setOrbitError(
        `Please select 1 to 3 Orbiting Scent Notes (${selectedOrbit.length}/3 selected).`
      );
      return;
    }

    setSaving(true);
    try {
      const parseList = (raw: string) =>
        raw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

      const slug = editing.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      const cardImage = (editing.image || editing.imageUrl || "").trim();
      const cutoutImage = (editing.cutoutImage || "").trim() || cardImage;

      const finalProduct: Product = {
        ...editing,
        image: cardImage,
        imageUrl: cardImage,
        cutoutImage,
        inspiredBy: editing.inspiredBy?.trim() || undefined,
        galleryImages: editing.galleryImages || [],
        pyramidIngredients: editing.pyramidIngredients || [],
        slug: slug || editing.id,
        notes: parseList(notesInput),
        orbitNotes: selectedOrbit,
        pyramid: {
          top: parseList(topInput),
          heart: parseList(heartInput),
          base: parseList(baseInput),
        },
      };

      await adminUpsertProduct(finalProduct);
      setEditing(null);
      showToast(`Saved "${finalProduct.name}".`);
      onRefresh?.();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to save fragrance.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async (p: Product) => {
    setDeletingId(p.id);
    try {
      await adminDeleteProduct(p.id);
      setConfirmDeleteId(null);
      onProductDeleted?.(p.id);
      showToast("Product deleted");
      onRefresh?.();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete fragrance.",
        "error"
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl text-[#1C1917]">
            Products &amp; Inventory
          </h2>
          <p className="text-xs text-[#5C554E] mt-0.5">
            Direct Vercel Blob uploads (`products/`) • Instant storefront sync
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedSamples}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#EFEAE2] hover:bg-[#E6DFD3] border border-[#1C1917]/15 text-xs font-semibold text-[#1C1917] cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
            {seeding ? "Seeding..." : "Seed Sample Products"}
          </button>

          <button
            type="button"
            onClick={() => openEditor(createBlankProduct())}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1C1917] hover:bg-[#2E2926] text-[#FAF7F2] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C5A059]" />
            Add Fragrance
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`px-4 py-2.5 rounded-xl text-xs font-medium ${
            toast.type === "error"
              ? "bg-red-700 text-white"
              : toast.type === "warning"
              ? "bg-amber-900 text-[#FAF7F2]"
              : "bg-[#1C1917] text-[#FAF7F2]"
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {products.map((product) => {
          const isConfirming = confirmDeleteId === product.id;
          const isDeleting = deletingId === product.id;
          return (
            <div
              key={product.id}
              className="rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/3] bg-[#E6DFD3]">
                  <img
                    src={product.image || product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#FAF7F2]/95 text-[10px] font-bold uppercase tracking-[0.12em]">
                    {product.stockStatus}
                  </span>
                  {product.featured && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#1C1917] text-[#C5A059] text-[10px] font-bold uppercase tracking-[0.12em]">
                      Featured
                    </span>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A6823C]">
                      {product.category}
                    </p>
                    <span className="px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#1C1917]/12 text-[10px] font-semibold text-[#1C1917]">
                      {product.gender === "for-her" ? "For Her" : "For Him"}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl text-[#1C1917] mt-0.5">
                    {product.name}
                  </h3>
                  <p className="text-xs text-[#5C554E] mt-1 line-clamp-2">
                    {product.notes.join(" • ")}
                  </p>
                  <p className="mt-3 text-sm font-bold text-[#1C1917]">
                    60ml: {product.price.toLocaleString()} EGP
                  </p>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[#1C1917]/10">
                {isConfirming ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-red-800">
                      Confirm Delete?
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleConfirmDelete(product)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                      >
                        {isDeleting && (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        )}
                        {isDeleting ? "Deleting..." : "Yes, Delete"}
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1.5 rounded-full bg-[#FAF7F2] hover:bg-white border border-[#1C1917]/15 text-xs font-semibold text-[#1C1917] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openEditor(product)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#FAF7F2] hover:bg-white border border-[#1C1917]/15 text-xs font-semibold cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(product.id)}
                      className="p-2 rounded-full bg-[#FAF7F2] hover:bg-red-50 border border-[#1C1917]/15 text-red-800 cursor-pointer"
                      aria-label={`Delete ${product.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Product Add/Edit Modal */}
      {editing && (
        <div
          onClick={() => setEditing(null)}
          className="fixed inset-0 z-50 bg-[#1C1917]/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAF7F2] rounded-3xl p-6 sm:p-8 border border-[#1C1917]/12 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#1C1917]/10">
              <h3 className="font-serif text-3xl text-[#1C1917]">
                {editing.name ? `Edit ${editing.name}` : "Add New Fragrance"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-9 h-9 rounded-full bg-[#EFEAE2] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              {/* Dual Image Uploaders: Storefront Card Image + Animation Cutout */}
              <div className="space-y-3">
                {/* 1. Storefront Card Image (Full Photo) */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10">
                  <div className="w-20 h-24 rounded-xl border border-[#1C1917]/12 overflow-hidden shrink-0 bg-[#E6DFD3]">
                    <img
                      src={editing.image || editing.imageUrl}
                      alt="Storefront card preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2 w-full">
                    <div>
                      <p className="text-xs font-bold text-[#1C1917]">
                        1. Storefront Card Image (Full Photo)
                      </p>
                      <p className="text-[11px] text-[#5C554E]">
                        Displayed on catalog cards, search, and cart.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <label
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1C1917] text-[#FAF7F2] text-xs font-semibold ${
                          uploadingTarget !== null
                            ? "opacity-75 cursor-wait"
                            : "cursor-pointer hover:bg-[#2E2926]"
                        }`}
                      >
                        {uploadingTarget === "card" ? (
                          <Loader2 className="w-3.5 h-3.5 text-[#C5A059] animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5 text-[#C5A059]" />
                        )}
                        {uploadingTarget === "card"
                          ? uploadProgress || "Uploading..."
                          : "Upload Storefront Photo"}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingTarget !== null}
                          onChange={handleCardImageUpload}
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
                    <input
                      type="text"
                      value={editing.image || editing.imageUrl}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          image: e.target.value,
                          imageUrl: e.target.value,
                        })
                      }
                      placeholder="Or paste storefront image URL"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#1C1917]/15 text-xs"
                    />
                  </div>
                </div>

                {/* 2. Animation Cutout (AI Transparent PNG) */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10">
                  <div
                    className="w-20 h-24 rounded-xl border border-[#1C1917]/12 overflow-hidden shrink-0 flex items-center justify-center p-1"
                    style={{
                      backgroundImage:
                        "linear-gradient(45deg, #E2DDD4 25%, transparent 25%), linear-gradient(-45deg, #E2DDD4 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #E2DDD4 75%), linear-gradient(-45deg, transparent 75%, #E2DDD4 75%)",
                      backgroundSize: "14px 14px",
                      backgroundPosition: "0 0, 0 7px, 7px -7px, -7px 0px",
                      backgroundColor: "#FAF7F2",
                    }}
                  >
                    <img
                      src={
                        editing.cutoutImage ||
                        editing.image ||
                        editing.imageUrl
                      }
                      alt="Animation cutout preview"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 space-y-2 w-full">
                    <div>
                      <p className="text-xs font-bold text-[#1C1917]">
                        2. Animation Cutout (AI Transparent PNG)
                      </p>
                      <p className="text-[11px] text-[#5C554E]">
                        Stands on the stone pedestal inside the Product Detail
                        orbit stage.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <label
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FAF7F2] hover:bg-white border border-[#1C1917]/15 text-[#1C1917] text-xs font-semibold ${
                          uploadingTarget !== null
                            ? "opacity-75 cursor-wait"
                            : "cursor-pointer"
                        }`}
                      >
                        {uploadingTarget === "cutout" ? (
                          <Loader2 className="w-3.5 h-3.5 text-[#C5A059] animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5 text-[#C5A059]" />
                        )}
                        {uploadingTarget === "cutout"
                          ? uploadProgress || "Processing Cutout..."
                          : "Upload Cutout PNG"}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingTarget !== null}
                          onChange={handleCutoutImageUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      value={editing.cutoutImage || ""}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          cutoutImage: e.target.value,
                        })
                      }
                      placeholder="Auto-filled by AI or paste transparent PNG URL"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#1C1917]/15 text-xs"
                    />
                    {editing.hasTransparentBg &&
                      editing.cutoutImage &&
                      !uploadError && (
                        <p className="text-[11px] font-semibold text-emerald-800">
                          ✓ Verified transparent cutout — will stand directly on
                          the stone pedestal.
                        </p>
                      )}
                    {uploadError && (
                      <p className="text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
                        {uploadError}
                      </p>
                    )}
                  </div>
                </div>

                {/* 3. Product Gallery Photos (Optional) */}
                <div className="p-4 rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#1C1917]">
                        3. Product Gallery Photos (Optional)
                      </p>
                      <p className="text-[11px] text-[#5C554E]">
                        Extra lifestyle, packaging, or notes photos shown as
                        thumbnails below the 3D Orbit Stage.
                      </p>
                    </div>
                    <label
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FAF7F2] hover:bg-white border border-[#1C1917]/15 text-[#1C1917] text-xs font-semibold ${
                        uploadingTarget !== null
                          ? "opacity-75 cursor-wait"
                          : "cursor-pointer"
                      }`}
                    >
                      {uploadingTarget === "gallery" ? (
                        <Loader2 className="w-3.5 h-3.5 text-[#C5A059] animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5 text-[#C5A059]" />
                      )}
                      {uploadingTarget === "gallery"
                        ? uploadProgress || "Uploading..."
                        : "Add Gallery Photos"}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={uploadingTarget !== null}
                        onChange={handleGalleryUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {(editing.galleryImages?.length || 0) > 0 && (
                    <div className="flex flex-wrap gap-2.5">
                      {(editing.galleryImages || []).map((url, idx) => (
                        <div
                          key={`${url}-${idx}`}
                          className="relative group w-20 rounded-xl bg-[#FAF7F2] border border-[#1C1917]/12 overflow-hidden p-1 space-y-1"
                        >
                          <img
                            src={url}
                            alt={`Gallery ${idx + 1}`}
                            className="w-full h-16 object-cover rounded-lg"
                          />
                          <div className="flex items-center justify-between gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveGalleryImage(idx, -1)}
                              className="p-0.5 rounded bg-[#EFEAE2] disabled:opacity-30 cursor-pointer"
                              aria-label="Move left"
                            >
                              <ChevronLeft className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeGalleryImage(idx)}
                              className="p-0.5 rounded bg-red-50 text-red-700 cursor-pointer"
                              aria-label="Remove gallery photo"
                            >
                              <X className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={
                                idx === (editing.galleryImages?.length || 1) - 1
                              }
                              onClick={() => moveGalleryImage(idx, 1)}
                              className="p-0.5 rounded bg-[#EFEAE2] disabled:opacity-30 cursor-pointer"
                              aria-label="Move right"
                            >
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                    Fragrance Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.name}
                    onChange={(e) =>
                      setEditing({ ...editing, name: e.target.value })
                    }
                    placeholder="e.g. Cinnamon Rush"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                    Category / Vibe
                  </label>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        category: e.target.value as ScentCategory,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                    Price 60ml (EGP) *
                  </label>
                  <input
                    type="number"
                    required
                    value={editing.price}
                    onChange={(e) =>
                      setEditing({ ...editing, price: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                    Compare-At (EGP)
                  </label>
                  <input
                    type="number"
                    value={editing.compareAtPrice || ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        compareAtPrice: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                    Inspired By (Optional)
                  </label>
                  <input
                    type="text"
                    value={editing.inspiredBy || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, inspiredBy: e.target.value })
                    }
                    placeholder="e.g. Stronger With You"
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
                  />
                </div>
              </div>

              {/* Classification (For Him / For Her) */}
              <div>
                <label className="block text-xs font-semibold text-[#5C554E] mb-1.5">
                  Classification
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#EFEAE2] border border-[#1C1917]/10">
                  {(
                    [
                      { id: "for-him", label: "For Him" },
                      { id: "for-her", label: "For Her" },
                    ] as { id: FragranceGender; label: string }[]
                  ).map((option) => {
                    const active = (editing.gender || "for-him") === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() =>
                          setEditing({ ...editing, gender: option.id })
                        }
                        className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? "bg-[#1C1917] text-[#FAF7F2] shadow-xs"
                            : "text-[#1C1917]/75 hover:text-[#1C1917]"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                    Stock Status
                  </label>
                  <select
                    value={editing.stockStatus}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        stockStatus: e.target.value as StockStatus,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
                  >
                    {STOCK_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#EFEAE2] border border-[#1C1917]/10 cursor-pointer self-end">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) =>
                      setEditing({ ...editing, featured: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#1C1917]"
                  />
                  <span className="text-xs font-semibold text-[#1C1917]">
                    Featured Bestseller
                  </span>
                </label>
              </div>

              {/* Flexible 1-to-3 Orbiting Scent Selector */}
              <div className="rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#1C1917]">
                      Orbiting Scent Notes (Select 1 to 3) *
                    </p>
                    <p className="text-[11px] text-[#5C554E]">
                      Select 1, 2, or 3 notes to orbit around the bottle in the
                      Product Detail view.
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      (editing.orbitNotes?.length || 0) >= 1 &&
                      (editing.orbitNotes?.length || 0) <= 3
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {editing.orbitNotes?.length || 0} / 3 selected
                  </span>
                </div>

                {/* Selected preview */}
                {(editing.orbitNotes?.length || 0) > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {(editing.orbitNotes || []).map((id) => {
                      const note = notesById[id];
                      if (!note) return null;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => toggleOrbitNote(id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1C1917] text-[#FAF7F2] text-xs font-semibold cursor-pointer"
                        >
                          <img
                            src={note.imageUrl}
                            alt={note.name}
                            className="w-4 h-4 object-contain"
                          />
                          {note.name}
                          <X className="w-3 h-3 opacity-70" />
                        </button>
                      );
                    })}
                  </div>
                )}

                {orbitError && (
                  <p className="text-xs font-semibold text-red-700">
                    {orbitError}
                  </p>
                )}

                <div className="max-h-52 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2 pr-1">
                  {availableNotes.map((note) => {
                    const selected = (editing.orbitNotes || []).includes(
                      note.id
                    );
                    return (
                      <button
                        key={note.id}
                        type="button"
                        onClick={() => toggleOrbitNote(note.id)}
                        className={`flex items-center gap-2.5 p-2 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                          selected
                            ? "bg-[#1C1917] text-[#FAF7F2] border-[#1C1917]"
                            : "bg-[#FAF7F2] text-[#1C1917] border-[#1C1917]/10 hover:border-[#C5A059]"
                        }`}
                      >
                        <img
                          src={note.imageUrl}
                          alt={note.name}
                          className="w-8 h-8 object-contain shrink-0 rounded-lg bg-[#EFEAE2]/60 p-0.5"
                        />
                        <div className="min-w-0">
                          <span className="block truncate font-semibold">
                            {note.name}
                          </span>
                          <span
                            className={`block truncate text-[10px] ${
                              selected ? "text-[#FAF7F2]/70" : "text-[#5C554E]"
                            }`}
                          >
                            {note.category || "Scent Note"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                  Card Note Pills (comma-separated)
                </label>
                <input
                  type="text"
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Cinnamon, Caramel, Vanilla, Amberwood"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                    Top Notes
                  </label>
                  <input
                    type="text"
                    value={topInput}
                    onChange={(e) => setTopInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#1C1917]/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                    Heart Notes
                  </label>
                  <input
                    type="text"
                    value={heartInput}
                    onChange={(e) => setHeartInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#1C1917]/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                    Base Notes
                  </label>
                  <input
                    type="text"
                    value={baseInput}
                    onChange={(e) => setBaseInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#1C1917]/15 text-xs"
                  />
                </div>
              </div>

              {/* Interactive Pyramid Ingredients Builder (Any Open Number) */}
              <div className="rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#1C1917]">
                      Interactive Pyramid Ingredients (Optional • Unlimited)
                    </p>
                    <p className="text-[11px] text-[#5C554E]">
                      Tap notes below to attach them to Top, Heart, or Base for
                      interactive tap-to-highlight in the modal.
                    </p>
                  </div>
                  <div className="inline-flex p-0.5 rounded-full bg-[#FAF7F2] border border-[#1C1917]/12">
                    {(["top", "heart", "base"] as const).map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setActivePyramidTier(tier)}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.12em] cursor-pointer ${
                          activePyramidTier === tier
                            ? "bg-[#1C1917] text-[#FAF7F2]"
                            : "text-[#5C554E]"
                        }`}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                </div>

                {(editing.pyramidIngredients?.length || 0) > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {(editing.pyramidIngredients || []).map((item) => (
                      <div
                        key={item.noteId}
                        className="inline-flex items-center gap-1.5 pl-2 pr-1.5 py-1 rounded-full bg-[#FAF7F2] border border-[#1C1917]/12 text-[11px]"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-4 h-4 object-contain"
                        />
                        <span className="font-semibold text-[#1C1917]">
                          {item.name}
                        </span>
                        <select
                          value={item.tier}
                          onChange={(e) =>
                            updatePyramidIngredientTier(
                              item.noteId,
                              e.target.value as "top" | "heart" | "base"
                            )
                          }
                          className="px-1.5 py-0.5 rounded bg-[#EFEAE2] text-[10px] font-bold uppercase text-[#A6823C]"
                        >
                          <option value="top">Top</option>
                          <option value="heart">Heart</option>
                          <option value="base">Base</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => removePyramidIngredient(item.noteId)}
                          className="p-0.5 text-red-700 hover:bg-red-50 rounded-full cursor-pointer"
                          aria-label={`Remove ${item.name}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="max-h-36 overflow-y-auto grid grid-cols-3 sm:grid-cols-4 gap-1.5 pr-1">
                  {availableNotes.map((note) => {
                    const added = (editing.pyramidIngredients || []).find(
                      (i) => i.noteId === note.id
                    );
                    return (
                      <button
                        key={`pyr-${note.id}`}
                        type="button"
                        onClick={() => addPyramidIngredient(note)}
                        className={`flex items-center gap-1.5 p-1.5 rounded-xl border text-left text-[11px] cursor-pointer transition-all ${
                          added
                            ? "bg-[#1C1917] text-[#FAF7F2] border-[#1C1917]"
                            : "bg-[#FAF7F2] text-[#1C1917] border-[#1C1917]/10 hover:border-[#C5A059]"
                        }`}
                      >
                        <img
                          src={note.imageUrl}
                          alt={note.name}
                          className="w-5 h-5 object-contain shrink-0"
                        />
                        <span className="truncate font-medium">
                          {note.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                  Editorial Description
                </label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm resize-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-5 py-2.5 rounded-full bg-[#EFEAE2] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-full bg-[#1C1917] text-[#FAF7F2] text-xs font-semibold cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Fragrance"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
