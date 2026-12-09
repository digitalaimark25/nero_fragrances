"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Calendar,
  Download,
  RotateCcw,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { formatAddressLine } from "@/lib/address";
import { Order, OrderStatus } from "@/types/nero";

interface ReportsTabProps {
  orders: Order[];
}

type Timeframe = "day" | "week" | "month" | "year";

const STATUS_BADGE: Record<OrderStatus, string> = {
  New: "bg-amber-100 text-amber-900 border-amber-300",
  Confirmed: "bg-blue-100 text-blue-900 border-blue-300",
  Dispatched: "bg-purple-100 text-purple-900 border-purple-300",
  Delivered: "bg-emerald-100 text-emerald-900 border-emerald-300",
  Refunded: "bg-rose-100 text-rose-900 border-rose-300",
  Canceled: "bg-stone-200 text-stone-700 border-stone-300",
};

function toLocalYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function toLocalYm(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function parseYmdLocal(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

function csvEscape(val: string | number | undefined): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export default function ReportsTab({ orders }: ReportsTabProps) {
  const now = useMemo(() => new Date(), []);
  const [timeframe, setTimeframe] = useState<Timeframe>("day");
  const [selectedDay, setSelectedDay] = useState<string>(() => toLocalYmd(now));
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    toLocalYm(now)
  );
  const [selectedYear, setSelectedYear] = useState<number>(() =>
    now.getFullYear()
  );

  const availableYears = useMemo(() => {
    const years = new Set<number>([now.getFullYear(), now.getFullYear() - 1]);
    for (const o of orders) {
      years.add(new Date(o.createdAt).getFullYear());
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [orders, now]);

  // Compute exact [startMs, endMs) window and human label
  const { startMs, endMs, periodLabel } = useMemo(() => {
    if (timeframe === "day") {
      const start = parseYmdLocal(selectedDay);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      return {
        startMs: start.getTime(),
        endMs: end.getTime(),
        periodLabel: start.toLocaleDateString(undefined, {
          weekday: "short",
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
      };
    }

    if (timeframe === "week") {
      const anchor = parseYmdLocal(selectedDay);
      const dayOfWeek = anchor.getDay(); // 0 = Sun
      const start = new Date(anchor);
      start.setDate(anchor.getDate() - dayOfWeek);
      const end = new Date(start);
      end.setDate(start.getDate() + 7);
      const endInclusive = new Date(end.getTime() - 1);
      return {
        startMs: start.getTime(),
        endMs: end.getTime(),
        periodLabel: `${start.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        })} – ${endInclusive.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}`,
      };
    }

    if (timeframe === "month") {
      const [y, m] = selectedMonth.split("-").map(Number);
      const start = new Date(y, (m || 1) - 1, 1, 0, 0, 0, 0);
      const end = new Date(y, m || 1, 1, 0, 0, 0, 0);
      return {
        startMs: start.getTime(),
        endMs: end.getTime(),
        periodLabel: start.toLocaleDateString(undefined, {
          month: "long",
          year: "numeric",
        }),
      };
    }

    const start = new Date(selectedYear, 0, 1, 0, 0, 0, 0);
    const end = new Date(selectedYear + 1, 0, 1, 0, 0, 0, 0);
    return {
      startMs: start.getTime(),
      endMs: end.getTime(),
      periodLabel: String(selectedYear),
    };
  }, [timeframe, selectedDay, selectedMonth, selectedYear]);

  const periodOrders = useMemo(
    () =>
      orders
        .filter((o) => o.createdAt >= startMs && o.createdAt < endMs)
        .sort((a, b) => b.createdAt - a.createdAt),
    [orders, startMs, endMs]
  );

  // KPIs
  const kpis = useMemo(() => {
    const nonCanceled = periodOrders.filter((o) => o.status !== "Canceled");
    const refunded = periodOrders.filter((o) => o.status === "Refunded");

    const grossSales = nonCanceled.reduce((acc, o) => acc + o.total, 0);
    const refundsValue = refunded.reduce((acc, o) => acc + o.total, 0);
    const netRevenue = grossSales - refundsValue;
    const totalOrders = nonCanceled.length;
    const aov = totalOrders > 0 ? Math.round(grossSales / totalOrders) : 0;

    return {
      grossSales,
      refundsValue,
      refundsCount: refunded.length,
      netRevenue,
      totalOrders,
      aov,
    };
  }, [periodOrders]);

  // Chart Buckets
  const chartBuckets = useMemo(() => {
    const nonCanceled = periodOrders.filter((o) => o.status !== "Canceled");

    if (timeframe === "day") {
      // 6 four-hour blocks: 00-04, 04-08, 08-12, 12-16, 16-20, 20-24
      const labels = ["12a", "4a", "8a", "12p", "4p", "8p"];
      const buckets = labels.map((label) => ({ label, gross: 0, refunded: 0 }));
      for (const o of nonCanceled) {
        const hr = new Date(o.createdAt).getHours();
        const idx = Math.min(5, Math.floor(hr / 4));
        if (o.status === "Refunded") {
          buckets[idx].refunded += o.total;
        } else {
          buckets[idx].gross += o.total;
        }
      }
      return buckets;
    }

    if (timeframe === "week") {
      const start = new Date(startMs);
      const buckets = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return {
          label: d.toLocaleDateString(undefined, { weekday: "short" }),
          gross: 0,
          refunded: 0,
        };
      });
      for (const o of nonCanceled) {
        const idx = Math.min(
          6,
          Math.max(0, Math.floor((o.createdAt - startMs) / 86400000))
        );
        if (o.status === "Refunded") {
          buckets[idx].refunded += o.total;
        } else {
          buckets[idx].gross += o.total;
        }
      }
      return buckets;
    }

    if (timeframe === "month") {
      const daysInMonth = Math.round((endMs - startMs) / 86400000);
      const buckets = Array.from({ length: daysInMonth }, (_, i) => ({
        label: String(i + 1),
        gross: 0,
        refunded: 0,
      }));
      for (const o of nonCanceled) {
        const dayIdx = new Date(o.createdAt).getDate() - 1;
        if (buckets[dayIdx]) {
          if (o.status === "Refunded") {
            buckets[dayIdx].refunded += o.total;
          } else {
            buckets[dayIdx].gross += o.total;
          }
        }
      }
      return buckets;
    }

    // Year: 12 months
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const buckets = monthNames.map((label) => ({
      label,
      gross: 0,
      refunded: 0,
    }));
    for (const o of nonCanceled) {
      const mIdx = new Date(o.createdAt).getMonth();
      if (o.status === "Refunded") {
        buckets[mIdx].refunded += o.total;
      } else {
        buckets[mIdx].gross += o.total;
      }
    }
    return buckets;
  }, [periodOrders, timeframe, startMs, endMs]);

  const maxBucketValue = useMemo(() => {
    const maxVal = Math.max(
      ...chartBuckets.map((b) => b.gross + b.refunded),
      100
    );
    return maxVal;
  }, [chartBuckets]);

  // Top-Selling Fragrances for selected period
  const topFragrances = useMemo(() => {
    const map = new Map<
      string,
      { name: string; units: number; revenue: number }
    >();
    for (const o of periodOrders) {
      if (o.status === "Canceled" || o.status === "Refunded") continue;
      for (const item of o.items) {
        const prev = map.get(item.name) || {
          name: item.name,
          units: 0,
          revenue: 0,
        };
        prev.units += item.quantity;
        prev.revenue += item.unitPrice * item.quantity;
        map.set(item.name, prev);
      }
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [periodOrders]);

  const handleExportReportCsv = () => {
    const headers = [
      "Order ID",
      "Date",
      "Customer",
      "Mobile",
      "Governorate",
      "Address",
      "Items",
      "Payment Method",
      "Status",
      "Refund Reason",
      "Subtotal (EGP)",
      "Discount (EGP)",
      "Shipping (EGP)",
      "Total (EGP)",
    ];

    const rows = periodOrders.map((o) =>
      [
        o.orderNumber,
        new Date(o.createdAt).toLocaleString(),
        o.customerName,
        o.phone,
        o.governorate,
        formatAddressLine(o.address),
        o.items.map((i) => `${i.name} (${i.size}) x${i.quantity}`).join(" | "),
        o.paymentMethod,
        o.status,
        o.refundReason || "",
        o.subtotal,
        o.discount,
        o.shippingFee,
        o.total,
      ]
        .map(csvEscape)
        .join(",")
    );

    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `nero-sales-report-${timeframe}-${periodLabel
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header + Timeframe Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl text-[#1C1917]">
            Sales &amp; Revenue Reports
          </h2>
          <p className="text-xs text-[#5C554E] mt-0.5">
            Showing live Firestore orders for{" "}
            <span className="font-semibold text-[#1C1917]">{periodLabel}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quick Toggle Tabs */}
          <div className="inline-flex p-1 rounded-full bg-[#EFEAE2] border border-[#1C1917]/10">
            {(["day", "week", "month", "year"] as Timeframe[]).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-all cursor-pointer ${
                  timeframe === tf
                    ? "bg-[#1C1917] text-[#FAF7F2]"
                    : "text-[#1C1917]/75 hover:text-[#1C1917]"
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Exact Date / Month / Year Picker */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#1C1917]/15 text-xs">
            <Calendar className="w-3.5 h-3.5 text-[#C5A059]" />
            {(timeframe === "day" || timeframe === "week") && (
              <input
                type="date"
                aria-label="Select date"
                value={selectedDay}
                onChange={(e) => {
                  if (e.target.value) setSelectedDay(e.target.value);
                }}
                className="bg-transparent text-xs font-semibold text-[#1C1917] focus:outline-none"
              />
            )}
            {timeframe === "month" && (
              <input
                type="month"
                aria-label="Select month"
                value={selectedMonth}
                onChange={(e) => {
                  if (e.target.value) setSelectedMonth(e.target.value);
                }}
                className="bg-transparent text-xs font-semibold text-[#1C1917] focus:outline-none"
              />
            )}
            {timeframe === "year" && (
              <select
                aria-label="Select year"
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="bg-transparent text-xs font-semibold text-[#1C1917] focus:outline-none"
              >
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            )}
          </div>

          <button
            type="button"
            onClick={handleExportReportCsv}
            disabled={periodOrders.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1C1917] hover:bg-[#2E2926] text-[#FAF7F2] text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#C5A059]" />
            Export Report (CSV)
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10 p-4 sm:p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#5C554E]">
            Gross Sales
          </p>
          <p className="mt-2 font-serif text-3xl text-[#1C1917]">
            {kpis.grossSales.toLocaleString()}{" "}
            <span className="text-sm font-sans font-semibold text-[#5C554E]">
              EGP
            </span>
          </p>
          <p className="mt-1 text-[11px] text-[#5C554E]">
            All non-canceled orders
          </p>
        </div>

        <div className="rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10 p-4 sm:p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-rose-800 flex items-center gap-1">
            <RotateCcw className="w-3 h-3" />
            Refunds
          </p>
          <p className="mt-2 font-serif text-3xl text-rose-900">
            {kpis.refundsValue.toLocaleString()}{" "}
            <span className="text-sm font-sans font-semibold text-rose-700">
              EGP
            </span>
          </p>
          <p className="mt-1 text-[11px] text-[#5C554E]">
            {kpis.refundsCount} refunded order{kpis.refundsCount === 1 ? "" : "s"}
          </p>
        </div>

        <div className="rounded-2xl bg-[#1C1917] text-[#FAF7F2] border border-[#C5A059]/35 p-4 sm:p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C5A059] flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            Net Revenue
          </p>
          <p className="mt-2 font-serif text-3xl text-[#FAF7F2]">
            {kpis.netRevenue.toLocaleString()}{" "}
            <span className="text-sm font-sans font-semibold text-[#C5A059]">
              EGP
            </span>
          </p>
          <p className="mt-1 text-[11px] text-[#FAF7F2]/70">
            Gross minus Refunds
          </p>
        </div>

        <div className="rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10 p-4 sm:p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#5C554E]">
            Orders &amp; AOV
          </p>
          <p className="mt-2 font-serif text-3xl text-[#1C1917]">
            {kpis.totalOrders}{" "}
            <span className="text-sm font-sans font-semibold text-[#5C554E]">
              orders
            </span>
          </p>
          <p className="mt-1 text-[11px] text-[#A6823C] font-semibold">
            Avg. {kpis.aov.toLocaleString()} EGP / order
          </p>
        </div>
      </div>

      {/* Chart + Top-Selling Fragrances */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Lightweight Responsive Bar Chart */}
        <div className="lg:col-span-8 rounded-3xl bg-[#EFEAE2] border border-[#1C1917]/10 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A6823C] flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5" />
                Sales Breakdown
              </p>
              <h3 className="font-serif text-2xl text-[#1C1917] mt-0.5">
                {periodLabel}
              </h3>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-[#5C554E]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#1C1917]" />
                Net Sales
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#C5A059]" />
                Refunded
              </span>
            </div>
          </div>

          <div className="h-52 flex items-end gap-1 sm:gap-2 pt-4 border-b border-[#1C1917]/12">
            {chartBuckets.map((bucket, idx) => {
              const netHeightPct = Math.round(
                (bucket.gross / maxBucketValue) * 100
              );
              const refundHeightPct = Math.round(
                (bucket.refunded / maxBucketValue) * 100
              );
              const totalBucket = bucket.gross + bucket.refunded;
              return (
                <div
                  key={`${bucket.label}-${idx}`}
                  className="flex-1 h-full flex flex-col justify-end items-center group relative"
                  title={`${bucket.label}: ${bucket.gross.toLocaleString()} EGP net${
                    bucket.refunded > 0
                      ? `, ${bucket.refunded.toLocaleString()} EGP refunded`
                      : ""
                  }`}
                >
                  <div className="w-full max-w-[32px] h-full flex flex-col justify-end gap-0.5">
                    {bucket.refunded > 0 && (
                      <div
                        className="w-full rounded-t-sm bg-[#C5A059] transition-all"
                        style={{ height: `${Math.max(4, refundHeightPct)}%` }}
                      />
                    )}
                    <div
                      className={`w-full ${
                        bucket.refunded > 0 ? "rounded-b-xs" : "rounded-t-sm"
                      } bg-[#1C1917] group-hover:bg-[#A6823C] transition-all`}
                      style={{
                        height:
                          totalBucket > 0
                            ? `${Math.max(4, netHeightPct)}%`
                            : "2px",
                        opacity: totalBucket > 0 ? 1 : 0.15,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-1 sm:gap-2 pt-2">
            {chartBuckets.map((bucket, idx) => (
              <div
                key={`lbl-${bucket.label}-${idx}`}
                className="flex-1 text-center text-[9px] sm:text-[10px] text-[#5C554E] truncate"
              >
                {timeframe === "month" && idx % 2 !== 0 ? "" : bucket.label}
              </div>
            ))}
          </div>
        </div>

        {/* Top-Selling Fragrances */}
        <div className="lg:col-span-4 rounded-3xl bg-[#EFEAE2] border border-[#1C1917]/10 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A6823C] flex items-center gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5" />
              Top-Selling Fragrances
            </p>
            <h3 className="font-serif text-2xl text-[#1C1917] mt-0.5">
              Best Performers
            </h3>

            {topFragrances.length === 0 ? (
              <p className="mt-6 text-xs text-[#5C554E]">
                No completed or active fragrance sales in this timeframe.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {topFragrances.map((item, idx) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF7F2] border border-[#1C1917]/8"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1C1917] truncate">
                        {idx + 1}. {item.name}
                      </p>
                      <p className="text-[11px] text-[#5C554E]">
                        {item.units} unit{item.units === 1 ? "" : "s"} sold
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#1C1917] shrink-0">
                      {item.revenue.toLocaleString()} EGP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Period Orders List */}
      <div className="rounded-3xl bg-[#EFEAE2] border border-[#1C1917]/10 p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif text-2xl text-[#1C1917]">
            Orders in Period ({periodOrders.length})
          </h3>
        </div>

        {periodOrders.length === 0 ? (
          <p className="text-xs text-[#5C554E] py-6 text-center">
            No orders found for {periodLabel}.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#1C1917]/12 text-[10px] uppercase tracking-[0.14em] text-[#5C554E]">
                  <th className="py-2.5 pr-3">Order</th>
                  <th className="py-2.5 pr-3">Date &amp; Time</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Items</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1C1917]/8">
                {periodOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-3 font-bold text-[#1C1917] whitespace-nowrap">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 pr-3 text-[#5C554E] whitespace-nowrap">
                      {new Date(order.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 pr-3">
                      <span className="font-semibold text-[#1C1917]">
                        {order.customerName}
                      </span>{" "}
                      <span className="text-[#5C554E]">
                        ({order.governorate})
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-[#5C554E]">
                      {order.items
                        .map((i) => `${i.name} ×${i.quantity}`)
                        .join(", ")}
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          STATUS_BADGE[order.status]
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-bold text-[#1C1917] whitespace-nowrap">
                      {order.total.toLocaleString()} EGP
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
