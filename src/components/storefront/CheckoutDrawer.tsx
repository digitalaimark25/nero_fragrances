"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Copy,
  Gift,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { formatAddressLine } from "@/lib/address";
import { GOVERNORATES } from "@/lib/seed-data";
import { createOrderRecord, validatePromoCode } from "@/lib/store-service";
import {
  CartItem,
  Governorate,
  Order,
  PaymentMethod,
  PromoCode,
  StoreSettings,
  StructuredAddress,
} from "@/types/nero";

interface CheckoutDrawerProps {
  open: boolean;
  items: CartItem[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
}

const EGYPT_PHONE_REGEX = /^01[0125][0-9]{8}$/;

export default function CheckoutDrawer({
  open,
  items,
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CheckoutDrawerProps) {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [governorate, setGovernorate] = useState<Governorate>("Cairo");
  const [cityArea, setCityArea] = useState("");
  const [street, setStreet] = useState("");
  const [building, setBuilding] = useState("");
  const [floorApt, setFloorApt] = useState("");
  const [landmark, setLandmark] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [paymentReference, setPaymentReference] = useState("");
  const [isGift, setIsGift] = useState(false);
  const [giftNote, setGiftNote] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0),
    [items]
  );

  const discount = useMemo(() => {
    if (!appliedPromo || subtotal === 0) return 0;
    if (appliedPromo.type === "percent") {
      return Math.round((subtotal * appliedPromo.value) / 100);
    }
    return Math.min(subtotal, appliedPromo.value);
  }, [appliedPromo, subtotal]);

  const shippingFee = useMemo(() => {
    if (items.length === 0) return 0;
    return settings.shippingRates[governorate] ?? 60;
  }, [items.length, settings.shippingRates, governorate]);

  const total = Math.max(0, subtotal - discount) + shippingFee;

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    setPromoLoading(true);
    setPromoMessage(null);
    try {
      const found = await validatePromoCode(promoInput);
      if (!found) {
        setAppliedPromo(null);
        setPromoMessage("Invalid or expired promo code.");
      } else {
        setAppliedPromo(found);
        setPromoMessage(
          found.type === "percent"
            ? `${found.code} applied — ${found.value}% off!`
            : `${found.code} applied — ${found.value} EGP off!`
        );
      }
    } catch {
      setPromoMessage("Could not verify promo code right now.");
    } finally {
      setPromoLoading(false);
    }
  };

  const handleCopy = (val: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedText(val);
    setTimeout(() => setCopiedText(null), 1500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (items.length === 0) {
      setErrorMsg("Your bag is empty.");
      return;
    }

    const cleanPhone = phone.replace(/\s+/g, "");
    if (!customerName.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!EGYPT_PHONE_REGEX.test(cleanPhone)) {
      setErrorMsg(
        "Please enter a valid 11-digit Egyptian mobile number (e.g. 01012345678)."
      );
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg("Please enter a valid email address or leave it blank.");
      return;
    }
    if (!cityArea.trim()) {
      setErrorMsg("Please enter your City / Area (e.g. Heliopolis, Maadi).");
      return;
    }
    if (!street.trim()) {
      setErrorMsg("Please enter your Street Name.");
      return;
    }
    if (!building.trim()) {
      setErrorMsg("Please enter your Building No.");
      return;
    }

    const structuredAddress: StructuredAddress = {
      cityArea: cityArea.trim(),
      street: street.trim(),
      building: building.trim(),
      ...(floorApt.trim() ? { floorApt: floorApt.trim() } : {}),
      ...(landmark.trim() ? { landmark: landmark.trim() } : {}),
    };

    setSubmitting(true);
    try {
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      const orderNumber = `NERO-${randomDigits}`;
      const newOrder: Order = {
        id: `${orderNumber.toLowerCase()}-${Date.now()}`,
        orderNumber,
        customerName: customerName.trim(),
        phone: cleanPhone,
        ...(email.trim() ? { email: email.trim() } : {}),
        governorate,
        address: structuredAddress,
        items: items.map((item) => ({
          cartItemId: item.cartItemId,
          productId: item.productId,
          name: item.name,
          size: item.size,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          imageUrl: item.imageUrl,
          ...(item.bundleSelections?.length
            ? { bundleSelections: item.bundleSelections }
            : {}),
        })),
        subtotal,
        discount,
        ...(appliedPromo?.code ? { promoCode: appliedPromo.code } : {}),
        shippingFee,
        total,
        paymentMethod,
        ...(paymentMethod !== "COD" && paymentReference.trim()
          ? { paymentReference: paymentReference.trim() }
          : {}),
        isGift,
        ...(isGift && giftNote.trim() ? { giftNote: giftNote.trim() } : {}),
        status: "New",
        createdAt: Date.now(),
      };

      // 1. Persist to Firestore (or local demo store if unconfigured)
      await createOrderRecord(newOrder);

      // 2. Dispatch Telegram alert & Resend email via Next.js API route
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newOrder),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Order notification failed.");
      }

      setConfirmedOrder(newOrder);
      onClearCart();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Something went wrong placing your order. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseDrawer = () => {
    setConfirmedOrder(null);
    setErrorMsg(null);
    onClose();
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleCloseDrawer}
        className="fixed inset-0 z-50 bg-[#1C1917]/55 backdrop-blur-xs flex justify-end"
      >
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 30, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label="Express Checkout"
          className="w-full max-w-lg h-full bg-[#FAF7F2] shadow-2xl border-l border-[#1C1917]/12 flex flex-col"
        >
          {/* Top Drawer Header */}
          <div className="px-5 py-4 border-b border-[#1C1917]/10 flex items-center justify-between bg-[#FAF7F2]">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-4 h-4 text-[#C5A059]" />
              <h2 className="font-serif text-2xl text-[#1C1917]">
                {confirmedOrder ? "Order Confirmed" : "Express Checkout"}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCloseDrawer}
              aria-label="Close checkout"
              className="w-9 h-9 rounded-full bg-[#EFEAE2] flex items-center justify-center text-[#1C1917] hover:bg-[#E6DFD3] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">
            {confirmedOrder ? (
              /* ORDER CONFIRMATION SCREEN */
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="py-4 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-[#EFEAE2] border border-[#C5A059]/50 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8 text-[#A6823C]" />
                </div>

                <p className="mt-4 text-[11px] font-bold tracking-[0.24em] uppercase text-[#A6823C]">
                  THANK YOU, {confirmedOrder.customerName.split(" ")[0]}
                </p>
                <h3 className="mt-1.5 font-serif text-3xl sm:text-4xl text-[#1C1917]">
                  Your Extrait is Reserved
                </h3>
                <p className="mt-2 text-sm text-[#5C554E] leading-relaxed">
                  {confirmedOrder.email ? (
                    <>
                      A confirmation email has been sent to{" "}
                      <span className="font-semibold text-[#1C1917]">
                        {confirmedOrder.email}
                      </span>
                      .{" "}
                    </>
                  ) : null}
                  A complimentary sample vial is packed inside every box.
                </p>

                <div className="mt-6 p-5 rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/10 text-left space-y-3">
                  <div className="flex items-center justify-between pb-3 border-b border-[#1C1917]/10">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.18em] text-[#5C554E] block">
                        Order ID
                      </span>
                      <span className="text-lg font-bold text-[#1C1917]">
                        {confirmedOrder.orderNumber}
                      </span>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#1C1917] text-[#FAF7F2] text-[10px] font-semibold uppercase tracking-[0.14em]">
                      {confirmedOrder.paymentMethod}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#5C554E]">
                    {confirmedOrder.items.map((it) => (
                      <div
                        key={it.cartItemId}
                        className="flex items-center justify-between text-[#1C1917]"
                      >
                        <span>
                          {it.name} ({it.size}) × {it.quantity}
                        </span>
                        <span className="font-semibold">
                          {(it.unitPrice * it.quantity).toLocaleString()} EGP
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-[#1C1917]/10 flex items-center justify-between text-sm font-bold text-[#1C1917]">
                    <span>Total Due</span>
                    <span>{confirmedOrder.total.toLocaleString()} EGP</span>
                  </div>

                  <p className="text-xs text-[#5C554E] pt-1">
                    Delivering to {formatAddressLine(confirmedOrder.address)},{" "}
                    {confirmedOrder.governorate} (1–3 business days).
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  className="mt-6 w-full py-3.5 rounded-full bg-[#1C1917] text-[#FAF7F2] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#2E2926] cursor-pointer"
                >
                  Continue Exploring Nero
                </button>
              </motion.div>
            ) : items.length === 0 ? (
              /* EMPTY BAG */
              <div className="py-16 text-center">
                <div className="w-14 h-14 rounded-full bg-[#EFEAE2] flex items-center justify-center mx-auto mb-4">
                  <ShoppingBag className="w-6 h-6 text-[#A6823C]" />
                </div>
                <h3 className="font-serif text-2xl text-[#1C1917]">
                  Your Bag is Empty
                </h3>
                <p className="mt-2 text-sm text-[#5C554E] max-w-xs mx-auto">
                  Explore our high-concentration Extraits de Parfum or build a
                  250 EGP Discovery Set.
                </p>
                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  className="mt-6 px-6 py-3 rounded-full bg-[#1C1917] text-[#FAF7F2] text-xs font-semibold tracking-[0.14em] uppercase cursor-pointer"
                >
                  Browse Fragrances
                </button>
              </div>
            ) : (
              /* CART + 1-PAGE CHECKOUT FORM */
              <form onSubmit={handleSubmit} className="space-y-6 pb-8">
                {/* Bag Items */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#5C554E]">
                      Your Selection ({items.reduce((a, b) => a + b.quantity, 0)})
                    </span>
                    <span className="text-[11px] text-[#A6823C] font-medium inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Free sample included
                    </span>
                  </div>

                  {items.map((item) => (
                    <div
                      key={item.cartItemId}
                      className="flex gap-3 p-3 rounded-2xl bg-[#EFEAE2] border border-[#1C1917]/8"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-16 h-20 rounded-xl object-cover shrink-0 bg-[#E6DFD3]"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-serif text-lg leading-tight text-[#1C1917] truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-[#5C554E]">
                              {item.size}
                            </p>
                            {item.bundleSelections &&
                              item.bundleSelections.length > 0 && (
                                <p className="text-[10px] text-[#A6823C] mt-0.5 truncate">
                                  {item.bundleSelections.join(" • ")}
                                </p>
                              )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.cartItemId)}
                            aria-label={`Remove ${item.name}`}
                            className="p-1 text-[#5C554E] hover:text-[#1C1917] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          <div className="inline-flex items-center gap-2 bg-[#FAF7F2] rounded-full px-2 py-0.5 border border-[#1C1917]/10">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartItemId, -1)}
                              className="p-1 text-[#1C1917] cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-semibold min-w-[14px] text-center">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartItemId, 1)}
                              className="p-1 text-[#1C1917] cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="text-sm font-bold text-[#1C1917]">
                            {(item.unitPrice * item.quantity).toLocaleString()}{" "}
                            EGP
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Shipping Info */}
                <div className="space-y-3 pt-4 border-t border-[#1C1917]/10">
                  <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#1C1917]">
                    Delivery Details (Egypt)
                  </p>

                  <div>
                    <label className="block text-xs font-medium text-[#5C554E] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Nourhan Ahmed"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm text-[#1C1917] focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#5C554E] mb-1">
                        Egyptian Mobile (01x) *
                      </label>
                      <input
                        type="tel"
                        required
                        inputMode="numeric"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01012345678"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm text-[#1C1917] focus:outline-none focus:border-[#C5A059]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#5C554E] mb-1">
                        Email (Optional — for order updates)
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm text-[#1C1917] focus:outline-none focus:border-[#C5A059]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C554E] mb-1">
                      Governorate *
                    </label>
                    <select
                      value={governorate}
                      onChange={(e) =>
                        setGovernorate(e.target.value as Governorate)
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm text-[#1C1917] focus:outline-none focus:border-[#C5A059]"
                    >
                      {GOVERNORATES.map((gov) => (
                        <option key={gov} value={gov}>
                          {gov} — Shipping{" "}
                          {(settings.shippingRates[gov] ?? 60).toLocaleString()}{" "}
                          EGP
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#5C554E] mb-1">
                        City / Area *
                      </label>
                      <input
                        type="text"
                        required
                        value={cityArea}
                        onChange={(e) => setCityArea(e.target.value)}
                        placeholder="e.g. Heliopolis, Maadi, Fifth Settlement"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm text-[#1C1917] focus:outline-none focus:border-[#C5A059]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#5C554E] mb-1">
                        Street Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        placeholder="e.g. 14 Brazil St"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm text-[#1C1917] focus:outline-none focus:border-[#C5A059]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#5C554E] mb-1">
                        Building No. *
                      </label>
                      <input
                        type="text"
                        required
                        value={building}
                        onChange={(e) => setBuilding(e.target.value)}
                        placeholder="e.g. Building 24"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm text-[#1C1917] focus:outline-none focus:border-[#C5A059]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#5C554E] mb-1">
                        Floor &amp; Apartment (Optional)
                      </label>
                      <input
                        type="text"
                        value={floorApt}
                        onChange={(e) => setFloorApt(e.target.value)}
                        placeholder="e.g. Floor 3, Apt 12"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm text-[#1C1917] focus:outline-none focus:border-[#C5A059]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C554E] mb-1">
                      Landmark / Notes (Optional)
                    </label>
                    <input
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="e.g. Next to Citystars"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm text-[#1C1917] focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>
                </div>

                {/* Payment Method */}
                <div className="space-y-2.5 pt-4 border-t border-[#1C1917]/10">
                  <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#1C1917]">
                    Payment Method
                  </p>

                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { value: "COD", label: "Cash on Delivery" },
                        { value: "InstaPay", label: "InstaPay" },
                        { value: "Vodafone Cash", label: "Vodafone Cash" },
                      ] as const
                    ).map((pm) => {
                      const active = paymentMethod === pm.value;
                      return (
                        <button
                          key={pm.value}
                          type="button"
                          onClick={() => setPaymentMethod(pm.value)}
                          className={`py-2.5 px-2 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer ${
                            active
                              ? "bg-[#1C1917] text-[#FAF7F2] border-[#1C1917]"
                              : "bg-[#EFEAE2] text-[#1C1917] border-[#1C1917]/12 hover:border-[#C5A059]"
                          }`}
                        >
                          {pm.label}
                        </button>
                      );
                    })}
                  </div>

                  {paymentMethod !== "COD" && (
                    <div className="p-3.5 rounded-xl bg-[#EFEAE2] border border-[#C5A059]/50 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A6823C]">
                            Transfer {total.toLocaleString()} EGP to{" "}
                            {paymentMethod}
                          </p>
                          <p className="text-sm font-bold text-[#1C1917] mt-0.5">
                            {paymentMethod === "InstaPay"
                              ? settings.instapayHandle
                              : settings.vodafoneCashNumber}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              paymentMethod === "InstaPay"
                                ? settings.instapayHandle
                                : settings.vodafoneCashNumber
                            )
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FAF7F2] border border-[#1C1917]/15 text-[11px] font-semibold cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          {copiedText ? "Copied" : "Copy"}
                        </button>
                      </div>

                      <input
                        type="text"
                        value={paymentReference}
                        onChange={(e) => setPaymentReference(e.target.value)}
                        placeholder="Optional: last 4 digits / transfer reference"
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#1C1917]/15 text-xs text-[#1C1917] focus:outline-none focus:border-[#C5A059]"
                      />
                    </div>
                  )}
                </div>

                {/* Promo Code & Gift Toggle */}
                <div className="space-y-3 pt-4 border-t border-[#1C1917]/10">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-[#5C554E] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Promo code (e.g. NERO10)"
                        className="w-full pl-8 pr-3 py-2 rounded-xl bg-white border border-[#1C1917]/15 text-xs uppercase text-[#1C1917] focus:outline-none focus:border-[#C5A059]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      disabled={promoLoading}
                      className="px-4 py-2 rounded-xl bg-[#EFEAE2] hover:bg-[#E6DFD3] text-[#1C1917] border border-[#1C1917]/12 text-xs font-semibold cursor-pointer"
                    >
                      {promoLoading ? "..." : "Apply"}
                    </button>
                  </div>
                  {promoMessage && (
                    <p
                      className={`text-xs ${
                        appliedPromo ? "text-[#A6823C] font-medium" : "text-red-700"
                      }`}
                    >
                      {promoMessage}
                    </p>
                  )}

                  {/* Send as a Gift */}
                  <div className="rounded-xl bg-[#EFEAE2] p-3 border border-[#1C1917]/10">
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#1C1917]">
                        <Gift className="w-4 h-4 text-[#C5A059]" />
                        Send as a Gift (Complimentary gift card)
                      </span>
                      <input
                        type="checkbox"
                        checked={isGift}
                        onChange={(e) => setIsGift(e.target.checked)}
                        className="w-4 h-4 accent-[#1C1917]"
                      />
                    </label>
                    {isGift && (
                      <input
                        type="text"
                        value={giftNote}
                        onChange={(e) => setGiftNote(e.target.value)}
                        placeholder="Write your personalized gift message..."
                        className="mt-2.5 w-full px-3 py-2 rounded-lg bg-white border border-[#1C1917]/15 text-xs text-[#1C1917] focus:outline-none focus:border-[#C5A059]"
                      />
                    )}
                  </div>
                </div>

                {/* Order Totals */}
                <div className="rounded-2xl bg-[#EFEAE2] p-4 space-y-2 text-xs border border-[#1C1917]/10">
                  <div className="flex justify-between text-[#5C554E]">
                    <span>Subtotal</span>
                    <span>{subtotal.toLocaleString()} EGP</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#A6823C] font-medium">
                      <span>Discount ({appliedPromo?.code})</span>
                      <span>-{discount.toLocaleString()} EGP</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5C554E]">
                    <span>Shipping ({governorate})</span>
                    <span>{shippingFee.toLocaleString()} EGP</span>
                  </div>
                  <div className="pt-2 border-t border-[#1C1917]/10 flex justify-between text-base font-bold text-[#1C1917]">
                    <span>Total</span>
                    <span>{total.toLocaleString()} EGP</span>
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-full bg-[#1C1917] hover:bg-[#2E2926] text-[#FAF7F2] text-xs font-semibold tracking-[0.16em] uppercase transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg cursor-pointer active:scale-[0.99]"
                >
                  <Lock className="w-3.5 h-3.5 text-[#C5A059]" />
                  {submitting
                    ? "Confirming Order..."
                    : `Complete Order • ${total.toLocaleString()} EGP`}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
