"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  Database,
  Droplets,
  LineChart,
  Lock,
  LogOut,
  Package,
  RefreshCw,
  Settings,
  ShoppingBag,
} from "lucide-react";
import AnalyticsTab from "@/components/admin/AnalyticsTab";
import OrdersTab from "@/components/admin/OrdersTab";
import ProductsTab from "@/components/admin/ProductsTab";
import ReportsTab from "@/components/admin/ReportsTab";
import ScentNotesTab from "@/components/admin/ScentNotesTab";
import SettingsTab from "@/components/admin/SettingsTab";
import { fetchAdminStore } from "@/lib/admin-api";
import { readLocalAnalytics } from "@/lib/analytics-client";
import { isFirebaseConfigured } from "@/lib/firebase";
import { SCENT_NOTES_LIBRARY } from "@/lib/scentNotesData";
import {
  DEFAULT_PROMO_CODES,
  DEFAULT_SETTINGS,
  SAMPLE_PRODUCTS,
} from "@/lib/seed-data";
import {
  getBackendMode,
  subscribeOrders,
  subscribeProducts,
  subscribePromoCodes,
  subscribeScentNotes,
  subscribeSettings,
} from "@/lib/store-service";
import {
  ActiveCartRecord,
  DailyAnalytics,
  Order,
  Product,
  PromoCode,
  ScentNoteItem,
  StoreSettings,
} from "@/types/nero";

type AdminTab =
  | "orders"
  | "products"
  | "notes"
  | "analytics"
  | "reports"
  | "settings";

export default function AdminDashboardPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [usingDefaultPin, setUsingDefaultPin] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>(SAMPLE_PRODUCTS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [promoCodes, setPromoCodes] =
    useState<PromoCode[]>(DEFAULT_PROMO_CODES);
  const [scentNotes, setScentNotes] =
    useState<ScentNoteItem[]>(SCENT_NOTES_LIBRARY);
  const [dailyAnalytics, setDailyAnalytics] = useState<DailyAnalytics[]>([]);
  const [activeCarts, setActiveCarts] = useState<ActiveCartRecord[]>([]);
  const [backendMode, setBackendMode] = useState<"firebase" | "demo">("demo");
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadAdminData = useCallback(async () => {
    if (!isFirebaseConfigured()) {
      const local = readLocalAnalytics();
      setDailyAnalytics(local.dailyAnalytics);
      setActiveCarts(local.activeCarts);
      return;
    }
    setRefreshing(true);
    try {
      const data = await fetchAdminStore();
      setOrders(data.orders);
      setProducts(data.products);
      setSettings(data.settings);
      setPromoCodes(data.promoCodes);
      if (data.scentNotes) setScentNotes(data.scentNotes);
      if (data.dailyAnalytics) setDailyAnalytics(data.dailyAnalytics);
      if (data.activeCarts) setActiveCarts(data.activeCarts);
      setFirestoreError(null);
    } catch (err) {
      setFirestoreError(
        err instanceof Error
          ? err.message
          : "Failed to load admin data from Firestore."
      );
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((data: { authenticated?: boolean; usingDefaultPin?: boolean }) => {
        setBackendMode(getBackendMode());
        setAuthenticated(Boolean(data.authenticated));
        setUsingDefaultPin(Boolean(data.usingDefaultPin));
      })
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (!authenticated) return;

    if (isFirebaseConfigured()) {
      void Promise.resolve().then(() => loadAdminData());
      const poll = setInterval(() => {
        void loadAdminData();
      }, 15000);
      return () => clearInterval(poll);
    }

    void Promise.resolve().then(() => {
      const local = readLocalAnalytics();
      setDailyAnalytics(local.dailyAnalytics);
      setActiveCarts(local.activeCarts);
    });

    const u1 = subscribeOrders(setOrders);
    const u2 = subscribeProducts(setProducts);
    const u3 = subscribeSettings(setSettings);
    const u4 = subscribePromoCodes(setPromoCodes);
    const u5 = subscribeScentNotes(setScentNotes);
    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
    };
  }, [authenticated, loadAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setAuthError(data.error || "Invalid password.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center">
        <p className="text-xs tracking-[0.2em] uppercase text-[#5C554E]">
          Verifying Atelier Session...
        </p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl bg-[#EFEAE2] border border-[#1C1917]/12 p-7 sm:p-9 shadow-xl">
          <div className="flex flex-col items-center text-center">
            <img
              src="/images/nero-logo.png"
              alt="Nero Fragrances"
              className="h-12 w-auto object-contain mb-5"
            />
            <div className="w-11 h-11 rounded-full bg-[#FAF7F2] border border-[#C5A059]/40 flex items-center justify-center mb-3">
              <Lock className="w-5 h-5 text-[#A6823C]" />
            </div>
            <h1 className="font-serif text-3xl text-[#1C1917]">
              Atelier Admin Portal
            </h1>
            <p className="mt-1.5 text-xs text-[#5C554E]">
              Enter your Nero Admin password or PIN to manage orders, inventory,
              and shipping.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter ADMIN_PASSWORD"
              className="w-full px-4 py-3 rounded-xl bg-white border border-[#1C1917]/15 text-sm text-[#1C1917] focus:outline-none focus:border-[#C5A059]"
            />

            {authError && (
              <p className="text-xs text-red-700 text-center">{authError}</p>
            )}

            {usingDefaultPin && (
              <p className="text-[11px] text-[#5C554E] text-center bg-[#FAF7F2] rounded-xl px-3 py-2 border border-[#1C1917]/8">
                `ADMIN_PASSWORD` is not set in `.env.local` — local dev default
                PIN is <code className="font-bold">nero2026</code>.
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3.5 rounded-full bg-[#1C1917] hover:bg-[#2E2926] text-[#FAF7F2] text-xs font-semibold tracking-[0.16em] uppercase cursor-pointer"
            >
              {loggingIn ? "Unlocking..." : "Enter Dashboard"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#5C554E] hover:text-[#1C1917]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/92 backdrop-blur-md border-b border-[#1C1917]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C554E] hover:text-[#1C1917]"
            >
              <ArrowLeft className="w-4 h-4" />
              Storefront
            </Link>
            <span className="text-[#1C1917]/20">|</span>
            <span className="font-serif text-xl sm:text-2xl text-[#1C1917]">
              Nero Atelier Admin
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {backendMode === "firebase" && (
              <button
                type="button"
                onClick={() => void loadAdminData()}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EFEAE2] hover:bg-[#E6DFD3] text-xs font-semibold cursor-pointer"
                title="Refresh Firestore data"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            )}

            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border ${
                backendMode === "firebase"
                  ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                  : "bg-[#EFEAE2] text-[#5C554E] border-[#1C1917]/12"
              }`}
            >
              <Database className="w-3 h-3" />
              {backendMode === "firebase"
                ? "Firebase Live"
                : "Local Preview Mode"}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EFEAE2] hover:bg-[#E6DFD3] text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        <div className="inline-flex flex-wrap p-1 rounded-2xl sm:rounded-full bg-[#EFEAE2] border border-[#1C1917]/10 gap-1">
          {[
            {
              id: "orders" as AdminTab,
              label: `Orders (${orders.length})`,
              icon: Package,
            },
            {
              id: "products" as AdminTab,
              label: `Products (${products.length})`,
              icon: ShoppingBag,
            },
            {
              id: "notes" as AdminTab,
              label: `Scent Notes (${scentNotes.length})`,
              icon: Droplets,
            },
            {
              id: "analytics" as AdminTab,
              label: "Analytics",
              icon: LineChart,
            },
            {
              id: "reports" as AdminTab,
              label: "Reports",
              icon: BarChart3,
            },
            {
              id: "settings" as AdminTab,
              label: "Settings & Marketing",
              icon: Settings,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-[#1C1917] text-[#FAF7F2]"
                    : "text-[#1C1917]/75 hover:text-[#1C1917]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#C5A059]" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {firestoreError && (
          <div className="rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3 text-xs text-amber-950">
            <p className="font-bold">Firestore Admin Setup: {firestoreError}</p>
            <p className="mt-1 text-amber-900">
              In Firebase Console → Project Settings → Service Accounts →{" "}
              <strong>Generate new private key</strong>, then paste the JSON
              into Vercel Environment Variables as{" "}
              <code>FIREBASE_SERVICE_ACCOUNT_KEY</code> and redeploy.
            </p>
          </div>
        )}
        {activeTab === "orders" && (
          <OrdersTab orders={orders} onRefresh={loadAdminData} />
        )}
        {activeTab === "products" && (
          <ProductsTab
            products={products}
            scentNotes={scentNotes}
            onRefresh={loadAdminData}
            onProductDeleted={(productId) =>
              setProducts((prev) => prev.filter((item) => item.id !== productId))
            }
          />
        )}
        {activeTab === "notes" && (
          <ScentNotesTab
            scentNotes={scentNotes}
            onRefresh={loadAdminData}
            onNoteDeleted={(noteId) =>
              setScentNotes((prev) => prev.filter((item) => item.id !== noteId))
            }
          />
        )}
        {activeTab === "analytics" && (
          <AnalyticsTab
            dailyAnalytics={dailyAnalytics}
            activeCarts={activeCarts}
            orders={orders}
          />
        )}
        {activeTab === "reports" && <ReportsTab orders={orders} />}
        {activeTab === "settings" && (
          <SettingsTab
            settings={settings}
            promoCodes={promoCodes}
            onRefresh={loadAdminData}
          />
        )}
      </main>
    </div>
  );
}
