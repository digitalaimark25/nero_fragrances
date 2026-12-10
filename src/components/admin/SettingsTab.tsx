"use client";

import React, { useState } from "react";
import { Gift, Plus, RefreshCw, Save, Sparkles, Tag, Trash2, Truck } from "lucide-react";
import { DEFAULT_PERKS_BANNER, GOVERNORATES } from "@/lib/seed-data";
import {
  adminDeletePromo,
  adminUpdateSettings,
  adminUpsertPromo,
} from "@/lib/admin-api";
import {
  Governorate,
  PerkIcon,
  PerkItem,
  PromoCode,
  StoreSettings,
} from "@/types/nero";

interface SettingsTabProps {
  settings: StoreSettings;
  promoCodes: PromoCode[];
  onRefresh?: () => void;
}

export default function SettingsTab({
  settings,
  promoCodes,
  onRefresh,
}: SettingsTabProps) {
  const [draft, setDraft] = useState<Partial<StoreSettings>>({});
  const form: StoreSettings = {
    ...settings,
    ...draft,
    shippingRates: {
      ...settings.shippingRates,
      ...(draft.shippingRates || {}),
    },
    perksBanner:
      draft.perksBanner ??
      (settings.perksBanner && settings.perksBanner.length > 0
        ? settings.perksBanner
        : DEFAULT_PERKS_BANNER),
  };
  const setForm = (next: StoreSettings) => setDraft(next);

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [newCode, setNewCode] = useState("");
  const [newType, setNewType] = useState<"percent" | "fixed">("percent");
  const [newValue, setNewValue] = useState(10);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminUpdateSettings(form);
      setDraft({});
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2200);
      onRefresh?.();
    } finally {
      setSaving(false);
    }
  };

  const handleAddPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCode.trim().toUpperCase();
    if (!clean) return;
    await adminUpsertPromo({
      id: clean.toLowerCase(),
      code: clean,
      type: newType,
      value: Number(newValue),
      active: true,
    });
    setNewCode("");
    onRefresh?.();
  };

  const handleTogglePromo = async (promo: PromoCode) => {
    await adminUpsertPromo({ ...promo, active: !promo.active });
    onRefresh?.();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl text-[#1C1917]">
          Store Settings &amp; Marketing
        </h2>
        <p className="text-xs text-[#5C554E] mt-0.5">
          Control announcement marquee, governorate shipping fees, and promo
          codes
        </p>
      </div>

      {/* Storefront & Shipping Form */}
      <form
        onSubmit={handleSaveSettings}
        className="rounded-3xl bg-[#EFEAE2] border border-[#1C1917]/10 p-5 sm:p-7 space-y-6"
      >
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#1C1917] mb-2">
            Top Announcement Marquee Text
          </label>
          <input
            type="text"
            value={form.marqueeText}
            onChange={(e) => setForm({ ...form, marqueeText: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-white border border-[#1C1917]/15 text-sm text-[#1C1917]"
          />
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1C1917] mb-3">
            Governorate Shipping Rates (EGP)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {GOVERNORATES.map((gov: Governorate) => (
              <div key={gov}>
                <label className="block text-xs font-medium text-[#5C554E] mb-1">
                  {gov}
                </label>
                <input
                  type="number"
                  value={form.shippingRates[gov] ?? 60}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      shippingRates: {
                        ...form.shippingRates,
                        [gov]: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#1C1917]/15 text-sm font-semibold"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#5C554E] mb-1">
              InstaPay Handle
            </label>
            <input
              type="text"
              value={form.instapayHandle}
              onChange={(e) =>
                setForm({ ...form, instapayHandle: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C554E] mb-1">
              Vodafone Cash Number
            </label>
            <input
              type="text"
              value={form.vodafoneCashNumber}
              onChange={(e) =>
                setForm({ ...form, vodafoneCashNumber: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
            />
          </div>
        </div>

        {/* Storefront Perks Banner Editor */}
        <div className="pt-2 border-t border-[#1C1917]/10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1C1917]">
                Storefront Perks Banner (Product Detail Modal)
              </p>
              <p className="text-[11px] text-[#5C554E]">
                Displayed inside the product detail modal above the Scent
                Pyramid.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  perksBanner: [
                    ...(form.perksBanner || []),
                    {
                      id: `perk-${Date.now()}`,
                      icon: "sparkles",
                      text: "",
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF7F2] hover:bg-white border border-[#1C1917]/15 text-xs font-semibold text-[#1C1917] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#C5A059]" />
              Add Line
            </button>
          </div>

          <div className="space-y-2.5">
            {(form.perksBanner || []).map((perk: PerkItem, index: number) => {
              const IconPreview =
                perk.icon === "gift"
                  ? Gift
                  : perk.icon === "truck"
                  ? Truck
                  : perk.icon === "refresh"
                  ? RefreshCw
                  : Sparkles;
              return (
                <div
                  key={perk.id}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2.5 rounded-2xl bg-[#FAF7F2] border border-[#1C1917]/10"
                >
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="w-8 h-8 rounded-full bg-[#EFEAE2] flex items-center justify-center text-[#A6823C]">
                      <IconPreview className="w-4 h-4" />
                    </span>
                    <select
                      value={perk.icon}
                      onChange={(e) => {
                        const next = [...(form.perksBanner || [])];
                        next[index] = {
                          ...perk,
                          icon: e.target.value as PerkIcon,
                        };
                        setForm({ ...form, perksBanner: next });
                      }}
                      className="px-2.5 py-2 rounded-xl bg-white border border-[#1C1917]/15 text-xs font-medium"
                    >
                      <option value="gift">Gift</option>
                      <option value="truck">Truck</option>
                      <option value="refresh">Refresh</option>
                      <option value="sparkles">Sparkles</option>
                    </select>
                  </div>

                  <input
                    type="text"
                    value={perk.text}
                    onChange={(e) => {
                      const next = [...(form.perksBanner || [])];
                      next[index] = { ...perk, text: e.target.value };
                      setForm({ ...form, perksBanner: next });
                    }}
                    placeholder="e.g. Free 5 ml tester included"
                    className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#1C1917]/15 text-xs"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      const next = (form.perksBanner || []).filter(
                        (item) => item.id !== perk.id
                      );
                      setForm({ ...form, perksBanner: next });
                    }}
                    className="p-2 rounded-xl bg-white hover:bg-red-50 border border-[#1C1917]/10 text-red-800 cursor-pointer self-end sm:self-center"
                    aria-label="Remove perk line"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          {savedNotice ? (
            <span className="text-xs font-semibold text-[#A6823C]">
              Settings saved and live on storefront.
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C1917] hover:bg-[#2E2926] text-[#FAF7F2] text-xs font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4 text-[#C5A059]" />
            {saving ? "Saving..." : "Save Store Settings"}
          </button>
        </div>
      </form>

      {/* Promo Codes Section */}
      <div className="rounded-3xl bg-[#EFEAE2] border border-[#1C1917]/10 p-5 sm:p-7 space-y-5">
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#C5A059]" />
          <h3 className="font-serif text-2xl text-[#1C1917]">Promo Codes</h3>
        </div>

        <form
          onSubmit={handleAddPromo}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5"
        >
          <input
            type="text"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            placeholder="Code (e.g. EID20)"
            className="sm:col-span-5 px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-xs uppercase font-semibold"
          />
          <select
            value={newType}
            onChange={(e) =>
              setNewType(e.target.value as "percent" | "fixed")
            }
            className="sm:col-span-3 px-3 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-xs"
          >
            <option value="percent">Percentage (%)</option>
            <option value="fixed">Fixed (EGP)</option>
          </select>
          <input
            type="number"
            min={1}
            value={newValue}
            onChange={(e) => setNewValue(Number(e.target.value))}
            className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-xs font-semibold"
          />
          <button
            type="submit"
            className="sm:col-span-2 inline-flex items-center justify-center gap-1 py-2.5 px-4 rounded-xl bg-[#1C1917] text-[#FAF7F2] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#C5A059]" />
            Add
          </button>
        </form>

        <div className="space-y-2">
          {promoCodes.map((promo) => (
            <div
              key={promo.id}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#1C1917]/10"
            >
              <div>
                <p className="text-sm font-bold text-[#1C1917]">
                  {promo.code}{" "}
                  <span className="text-xs font-medium text-[#A6823C] ml-1.5">
                    {promo.type === "percent"
                      ? `${promo.value}% OFF`
                      : `${promo.value} EGP OFF`}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleTogglePromo(promo)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                    promo.active
                      ? "bg-emerald-100 text-emerald-900"
                      : "bg-stone-200 text-stone-600"
                  }`}
                >
                  {promo.active ? "Active" : "Paused"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await adminDeletePromo(promo.id);
                    onRefresh?.();
                  }}
                  className="p-1.5 rounded-full hover:bg-red-50 text-red-700 cursor-pointer"
                  aria-label={`Delete ${promo.code}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
