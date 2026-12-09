"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eye,
  Gift,
  MapPin,
  Package,
  Phone,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import { adminUpdateOrderStatus } from "@/lib/admin-api";
import { Order, OrderStatus } from "@/types/nero";

interface OrdersTabProps {
  orders: Order[];
  onRefresh?: () => void;
}

const STATUS_TABS: ("All" | OrderStatus)[] = [
  "All",
  "New",
  "Confirmed",
  "Dispatched",
  "Delivered",
  "Canceled",
];

const STATUS_STYLES: Record<OrderStatus, string> = {
  New: "bg-amber-100 text-amber-900 border-amber-300",
  Confirmed: "bg-blue-100 text-blue-900 border-blue-300",
  Dispatched: "bg-purple-100 text-purple-900 border-purple-300",
  Delivered: "bg-emerald-100 text-emerald-900 border-emerald-300",
  Canceled: "bg-stone-200 text-stone-700 border-stone-300",
};

function csvEscape(val: string | number | undefined): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export default function OrdersTab({ orders, onRefresh }: OrdersTabProps) {
  const [statusFilter, setStatusFilter] = useState<"All" | OrderStatus>("All");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "All") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: orders.length };
    for (const st of STATUS_TABS) {
      if (st !== "All") {
        map[st] = orders.filter((o) => o.status === st).length;
      }
    }
    return map;
  }, [orders]);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      await adminUpdateOrderStatus(orderId, status);
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status });
      }
      onRefresh?.();
    } finally {
      setUpdatingId(null);
    }
  };

  // 1-Click Export to Excel/CSV formatted for Egyptian Couriers (Bosta / Mylerz / Aramex)
  const handleExportCourierCsv = () => {
    const headers = [
      "Order Reference",
      "Recipient Name",
      "Mobile Number",
      "Email",
      "Governorate",
      "Detailed Address",
      "COD Amount (EGP)",
      "Payment Method",
      "Payment Reference",
      "Items Description",
      "Total Pieces",
      "Allow Open Package",
      "Is Gift",
      "Gift Note",
      "Order Status",
      "Created At",
    ];

    const rows = filteredOrders.map((o) => {
      const codAmount = o.paymentMethod === "COD" ? o.total : 0;
      const itemsDesc = o.items
        .map((it) => {
          const bundle =
            it.bundleSelections && it.bundleSelections.length
              ? ` [${it.bundleSelections.join(", ")}]`
              : "";
          return `${it.name} (${it.size})${bundle} x${it.quantity}`;
        })
        .join(" | ");
      const pieces = o.items.reduce((acc, it) => acc + it.quantity, 0);

      return [
        o.orderNumber,
        o.customerName,
        o.phone,
        o.email,
        o.governorate,
        o.address,
        codAmount,
        o.paymentMethod,
        o.paymentReference || "",
        itemsDesc,
        pieces,
        "No",
        o.isGift ? "Yes" : "No",
        o.giftNote || "",
        o.status,
        new Date(o.createdAt).toISOString(),
      ]
        .map(csvEscape)
        .join(",");
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `nero-courier-export-${statusFilter.toLowerCase()}-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header + Courier Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl text-[#1C1917]">
            Orders Management
          </h2>
          <p className="text-xs text-[#5C554E] mt-0.5">
            Real-time order stream • Export formatted for Bosta, Mylerz &amp;
            Aramex
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCourierCsv}
          disabled={filteredOrders.length === 0}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#1C1917] hover:bg-[#2E2926] text-[#FAF7F2] text-xs font-semibold tracking-[0.08em] disabled:opacity-40 cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#C5A059]" />
          Export Courier CSV ({filteredOrders.length})
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                active
                  ? "bg-[#1C1917] text-[#FAF7F2] border-[#1C1917]"
                  : "bg-[#EFEAE2] text-[#1C1917] border-[#1C1917]/10 hover:border-[#C5A059]"
              }`}
            >
              {tab} ({counts[tab] ?? 0})
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10 p-12 text-center">
          <Package className="w-8 h-8 text-[#A6823C] mx-auto mb-3" />
          <p className="font-serif text-2xl text-[#1C1917]">
            No {statusFilter === "All" ? "" : statusFilter.toLowerCase()} orders
            yet
          </p>
          <p className="text-xs text-[#5C554E] mt-1">
            Orders placed on the storefront appear here in real time.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-bold text-sm text-[#1C1917]">
                    {order.orderNumber}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.1em] border ${
                      STATUS_STYLES[order.status]
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="text-xs text-[#5C554E]">
                    {new Date(order.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="text-sm font-semibold text-[#1C1917]">
                  {order.customerName} •{" "}
                  <span className="font-normal text-[#5C554E]">
                    {order.phone} • {order.governorate}
                  </span>
                </div>

                <div className="text-xs text-[#5C554E]">
                  {order.items
                    .map((i) => `${i.name} (${i.size}) ×${i.quantity}`)
                    .join(", ")}{" "}
                  •{" "}
                  <span className="font-bold text-[#1C1917]">
                    {order.total.toLocaleString()} EGP
                  </span>{" "}
                  ({order.paymentMethod})
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap items-center gap-2">
                {order.status === "New" && (
                  <button
                    type="button"
                    disabled={updatingId === order.id}
                    onClick={() => handleStatusChange(order.id, "Confirmed")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-900 text-white text-xs font-semibold cursor-pointer hover:opacity-90"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Confirm
                  </button>
                )}

                {(order.status === "New" || order.status === "Confirmed") && (
                  <button
                    type="button"
                    disabled={updatingId === order.id}
                    onClick={() => handleStatusChange(order.id, "Dispatched")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1C1917] text-[#FAF7F2] text-xs font-semibold cursor-pointer hover:opacity-90"
                  >
                    <Truck className="w-3.5 h-3.5 text-[#C5A059]" />
                    Dispatch
                  </button>
                )}

                {order.status === "Dispatched" && (
                  <button
                    type="button"
                    disabled={updatingId === order.id}
                    onClick={() => handleStatusChange(order.id, "Delivered")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-800 text-white text-xs font-semibold cursor-pointer hover:opacity-90"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark Delivered
                  </button>
                )}

                {order.status !== "Canceled" && order.status !== "Delivered" && (
                  <button
                    type="button"
                    disabled={updatingId === order.id}
                    onClick={() => handleStatusChange(order.id, "Canceled")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FAF7F2] border border-[#1C1917]/15 text-xs font-semibold text-red-800 cursor-pointer hover:bg-red-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Cancel
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedOrder(order)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FAF7F2] border border-[#1C1917]/15 text-xs font-semibold text-[#1C1917] hover:border-[#C5A059] cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Detail Drawer */}
      {selectedOrder && (
        <div
          onClick={() => setSelectedOrder(null)}
          className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-xs flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[#FAF7F2] border-l border-[#1C1917]/12 p-6 overflow-y-auto flex flex-col justify-between"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-[#1C1917]/10">
                <div>
                  <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#A6823C]">
                    Order Details
                  </span>
                  <h3 className="font-serif text-3xl text-[#1C1917]">
                    {selectedOrder.orderNumber}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="w-9 h-9 rounded-full bg-[#EFEAE2] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Customer Info */}
              <div className="rounded-2xl bg-[#EFEAE2] p-4 space-y-2 text-xs">
                <p className="font-bold text-sm text-[#1C1917]">
                  {selectedOrder.customerName}
                </p>
                <p className="flex items-center gap-2 text-[#5C554E]">
                  <Phone className="w-3.5 h-3.5 text-[#A6823C]" />
                  {selectedOrder.phone} • {selectedOrder.email}
                </p>
                <p className="flex items-start gap-2 text-[#5C554E]">
                  <MapPin className="w-3.5 h-3.5 text-[#A6823C] shrink-0 mt-0.5" />
                  {selectedOrder.address}, {selectedOrder.governorate}
                </p>
              </div>

              {/* Items */}
              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#5C554E]">
                  Items
                </p>
                {selectedOrder.items.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#EFEAE2] text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#1C1917]">
                        {item.name} ({item.size}) × {item.quantity}
                      </p>
                      {item.bundleSelections && (
                        <p className="text-[11px] text-[#A6823C]">
                          {item.bundleSelections.join(" • ")}
                        </p>
                      )}
                    </div>
                    <span className="font-bold text-[#1C1917]">
                      {(item.unitPrice * item.quantity).toLocaleString()} EGP
                    </span>
                  </div>
                ))}
              </div>

              {/* Payment & Gift */}
              <div className="rounded-2xl bg-[#EFEAE2] p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5C554E]">Payment</span>
                  <span className="font-semibold text-[#1C1917]">
                    {selectedOrder.paymentMethod}
                    {selectedOrder.paymentReference
                      ? ` (${selectedOrder.paymentReference})`
                      : ""}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C554E]">Subtotal</span>
                  <span>{selectedOrder.subtotal.toLocaleString()} EGP</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-[#A6823C]">
                    <span>Promo ({selectedOrder.promoCode})</span>
                    <span>-{selectedOrder.discount.toLocaleString()} EGP</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#5C554E]">Shipping</span>
                  <span>{selectedOrder.shippingFee.toLocaleString()} EGP</span>
                </div>
                <div className="pt-2 border-t border-[#1C1917]/10 flex justify-between text-sm font-bold text-[#1C1917]">
                  <span>Total</span>
                  <span>{selectedOrder.total.toLocaleString()} EGP</span>
                </div>
              </div>

              {selectedOrder.isGift && (
                <div className="rounded-2xl bg-[#EFEAE2] border border-[#C5A059]/40 p-4 text-xs">
                  <p className="font-semibold text-[#1C1917] flex items-center gap-1.5">
                    <Gift className="w-4 h-4 text-[#C5A059]" />
                    Gift Order
                  </p>
                  <p className="mt-1 text-[#5C554E]">
                    &ldquo;{selectedOrder.giftNote || "No note written"}&rdquo;
                  </p>
                </div>
              )}
            </div>

            {/* Status Switcher */}
            <div className="pt-5 mt-6 border-t border-[#1C1917]/10">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#5C554E] mb-2">
                Update Status
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    "New",
                    "Confirmed",
                    "Dispatched",
                    "Delivered",
                    "Canceled",
                  ] as OrderStatus[]
                ).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, st)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                      selectedOrder.status === st
                        ? "bg-[#1C1917] text-[#FAF7F2] border-[#1C1917]"
                        : "bg-[#EFEAE2] text-[#1C1917] border-[#1C1917]/12"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
