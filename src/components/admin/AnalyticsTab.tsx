"use client";

import React, { useMemo } from "react";
import {
  Activity,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import { getCairoDateKey, getLast7CairoDates } from "@/lib/analytics-client";
import { ActiveCartRecord, DailyAnalytics, Order } from "@/types/nero";

interface AnalyticsTabProps {
  dailyAnalytics: DailyAnalytics[];
  activeCarts: ActiveCartRecord[];
  orders: Order[];
}

export default function AnalyticsTab({
  dailyAnalytics,
  activeCarts,
  orders,
}: AnalyticsTabProps) {
  const todayKey = useMemo(() => getCairoDateKey(), []);
  const last7Dates = useMemo(() => getLast7CairoDates(), []);

  const dailyByDate = useMemo(() => {
    const map = new Map<string, DailyAnalytics>();
    for (const d of dailyAnalytics) {
      map.set(d.date, d);
    }
    return map;
  }, [dailyAnalytics]);

  const todayRecord = dailyByDate.get(todayKey) || {
    date: todayKey,
    pageViews: 0,
    visitorIds: [],
  };

  const todayUniqueVisitors = todayRecord.visitorIds.length;
  const todayPageViews = todayRecord.pageViews;

  const todayCompletedOrders = useMemo(() => {
    return orders.filter((o) => {
      if (o.status === "Canceled") return false;
      const orderDay = getCairoDateKey(new Date(o.createdAt));
      return orderDay === todayKey;
    }).length;
  }, [orders, todayKey]);

  const conversionRate =
    todayUniqueVisitors > 0
      ? Math.min(100, (todayCompletedOrders / todayUniqueVisitors) * 100)
      : 0;

  const nonEmptyCarts = useMemo(
    () => activeCarts.filter((c) => c.itemCount > 0 && c.items.length > 0),
    [activeCarts]
  );

  const totalPotentialRevenue = useMemo(
    () => nonEmptyCarts.reduce((sum, c) => sum + c.totalValue, 0),
    [nonEmptyCarts]
  );

  const mostCartedPerfumes = useMemo(() => {
    const map = new Map<
      string,
      {
        productId: string;
        name: string;
        cartCount: number;
        totalQty: number;
        potentialValue: number;
      }
    >();

    for (const cart of nonEmptyCarts) {
      const seenInCart = new Set<string>();
      for (const item of cart.items) {
        const key = item.productId || item.name;
        const curr = map.get(key) || {
          productId: key,
          name: item.name,
          cartCount: 0,
          totalQty: 0,
          potentialValue: 0,
        };
        if (!seenInCart.has(key)) {
          curr.cartCount += 1;
          seenInCart.add(key);
        }
        curr.totalQty += item.qty;
        curr.potentialValue += item.price * item.qty;
        map.set(key, curr);
      }
    }

    return Array.from(map.values()).sort(
      (a, b) => b.cartCount - a.cartCount || b.potentialValue - a.potentialValue
    );
  }, [nonEmptyCarts]);

  const trafficSeries = useMemo(() => {
    return last7Dates.map((dateStr) => {
      const rec = dailyByDate.get(dateStr);
      const unique = rec ? rec.visitorIds.length : 0;
      const views = rec ? rec.pageViews : 0;
      const label = new Date(`${dateStr}T12:00:00Z`).toLocaleDateString(
        "en-US",
        { weekday: "short", day: "numeric" }
      );
      return {
        date: dateStr,
        label,
        unique,
        views,
      };
    });
  }, [last7Dates, dailyByDate]);

  const maxTraffic = Math.max(1, ...trafficSeries.map((d) => d.unique));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl text-[#1C1917]">
          Marketing &amp; Funnel Analytics
        </h2>
        <p className="text-xs text-[#5C554E] mt-0.5">
          Privacy-friendly storefront traffic &amp; uncompleted cart insights (
          Africa/Cairo • {todayKey})
        </p>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5C554E]">
              Today&apos;s Visitors
            </span>
            <Users className="w-4 h-4 text-[#C5A059]" />
          </div>
          <p className="mt-2 font-serif text-4xl text-[#1C1917]">
            {todayUniqueVisitors.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#5C554E]">
            {todayPageViews.toLocaleString()} total storefront visit
            {todayPageViews === 1 ? "" : "s"} today
          </p>
        </div>

        <div className="rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5C554E]">
              Uncompleted Carts
            </span>
            <ShoppingCart className="w-4 h-4 text-[#C5A059]" />
          </div>
          <p className="mt-2 font-serif text-4xl text-[#1C1917]">
            {nonEmptyCarts.length.toLocaleString()}
          </p>
          <p className="mt-1 text-xs font-semibold text-[#A6823C]">
            {totalPotentialRevenue.toLocaleString()} EGP potential revenue
          </p>
        </div>

        <div className="rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5C554E]">
              Today&apos;s Conversion Rate
            </span>
            <TrendingUp className="w-4 h-4 text-[#C5A059]" />
          </div>
          <p className="mt-2 font-serif text-4xl text-[#1C1917]">
            {conversionRate.toFixed(1)}%
          </p>
          <p className="mt-1 text-xs text-[#5C554E]">
            {todayCompletedOrders} completed order
            {todayCompletedOrders === 1 ? "" : "s"} from {todayUniqueVisitors}{" "}
            visitor{todayUniqueVisitors === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      {/* 7-Day Traffic Overview + Most Carted Perfumes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 7-Day Traffic Overview */}
        <div className="lg:col-span-7 rounded-3xl bg-[#EFEAE2] border border-[#1C1917]/10 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#C5A059]" />
              <h3 className="font-serif text-2xl text-[#1C1917]">
                7-Day Traffic Overview
              </h3>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C554E]">
              Unique Visitors
            </span>
          </div>

          <div className="h-52 flex items-end justify-between gap-2 sm:gap-3 pt-4">
            {trafficSeries.map((day) => {
              const heightPct =
                day.unique > 0
                  ? Math.max(10, Math.round((day.unique / maxTraffic) * 100))
                  : 4;
              const isToday = day.date === todayKey;
              return (
                <div
                  key={day.date}
                  className="flex-1 flex flex-col items-center justify-end h-full gap-2"
                >
                  <span className="text-[11px] font-bold text-[#1C1917]">
                    {day.unique}
                  </span>
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      title={`${day.label}: ${day.unique} unique visitors, ${day.views} visits`}
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[42px] rounded-t-xl transition-all duration-500 ${
                        isToday
                          ? "bg-[#C5A059]"
                          : day.unique > 0
                          ? "bg-[#1C1917]"
                          : "bg-[#1C1917]/15"
                      }`}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-[#5C554E] text-center whitespace-nowrap">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Most Carted / Abandoned Perfumes */}
        <div className="lg:col-span-5 rounded-3xl bg-[#EFEAE2] border border-[#1C1917]/10 p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="font-serif text-2xl text-[#1C1917]">
              Most Carted Perfumes
            </h3>
            <p className="text-xs text-[#5C554E]">
              High-intent scents currently sitting in uncompleted carts
            </p>
          </div>

          {mostCartedPerfumes.length === 0 ? (
            <div className="rounded-2xl bg-[#FAF7F2] border border-[#1C1917]/10 p-6 text-center">
              <p className="text-sm font-medium text-[#1C1917]">
                No active abandoned carts right now
              </p>
              <p className="text-xs text-[#5C554E] mt-1">
                When visitors add scents without checking out, they&apos;ll
                appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {mostCartedPerfumes.map((item, idx) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#1C1917]/10"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-[#1C1917] text-[#C5A059] text-[11px] font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1C1917] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#5C554E]">
                        In {item.cartCount} active cart
                        {item.cartCount === 1 ? "" : "s"} • {item.totalQty}{" "}
                        bottle{item.totalQty === 1 ? "" : "s"}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#A6823C] whitespace-nowrap">
                    {item.potentialValue.toLocaleString()} EGP
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
