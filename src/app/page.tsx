"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ShoppingBag, Sparkles, Star, Zap } from "lucide-react";
import AnnouncementMarquee from "@/components/storefront/AnnouncementMarquee";
import CheckoutDrawer from "@/components/storefront/CheckoutDrawer";
import DiscoverySetSection from "@/components/storefront/DiscoverySetSection";
import Footer from "@/components/storefront/Footer";
import HeroSection from "@/components/storefront/HeroSection";
import Navbar from "@/components/storefront/Navbar";
import ProductCard from "@/components/storefront/ProductCard";
import ProductDetailModal from "@/components/storefront/ProductDetailModal";
import ReviewsSection from "@/components/storefront/ReviewsSection";
import ScentFinderModal from "@/components/storefront/ScentFinderModal";
import WhatsAppConcierge from "@/components/storefront/WhatsAppConcierge";
import {
  syncActiveCartToAnalytics,
  trackStorefrontVisit,
} from "@/lib/analytics-client";
import { SCENT_NOTES_LIBRARY } from "@/lib/scentNotesData";
import { DEFAULT_SETTINGS, SAMPLE_PRODUCTS } from "@/lib/seed-data";
import {
  subscribeProducts,
  subscribeScentNotes,
  subscribeSettings,
} from "@/lib/store-service";
import {
  CartItem,
  FragranceGender,
  Product,
  ScentCategory,
  ScentNoteItem,
  StoreSettings,
} from "@/types/nero";

const FILTER_TABS: ("All Scents" | ScentCategory)[] = [
  "All Scents",
  "Warm & Spicy",
  "Sweet Gourmand",
  "Fresh & Tropical",
  "Woody & Oud",
];

const GENDER_TABS: { id: "all" | FragranceGender; label: string }[] = [
  { id: "all", label: "All" },
  { id: "for-him", label: "For Him" },
  { id: "for-her", label: "For Her" },
];

const CART_STORAGE_KEY = "nero_cart_v1";

export default function StorefrontPage() {
  const [products, setProducts] = useState<Product[]>(SAMPLE_PRODUCTS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [scentNotes, setScentNotes] =
    useState<ScentNoteItem[]>(SCENT_NOTES_LIBRARY);
  const [activeGender, setActiveGender] = useState<"all" | FragranceGender>(
    "all"
  );
  const [activeFilter, setActiveFilter] = useState<"All Scents" | ScentCategory>(
    "All Scents"
  );

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [addedBanner, setAddedBanner] = useState<string | null>(null);

  // Hydrate cart from localStorage after mount & record anonymous storefront visit
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem(CART_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as CartItem[];
          if (Array.isArray(parsed)) {
            setCart(parsed);
          }
        }
      } catch {
        // Ignore invalid localStorage
      } finally {
        setCartHydrated(true);
      }
      trackStorefrontVisit();
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!cartHydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
    syncActiveCartToAnalytics(cart);
  }, [cart, cartHydrated]);

  // Lock background page scroll while a modal or checkout drawer is open
  useEffect(() => {
    const anyOpen = Boolean(selectedProduct || checkoutOpen || quizOpen);
    document.body.style.overflow = anyOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedProduct, checkoutOpen, quizOpen]);

  // Real-time Firestore subscriptions (falls back seamlessly in demo mode)
  useEffect(() => {
    const unsubProducts = subscribeProducts((list) => setProducts(list));
    const unsubSettings = subscribeSettings((s) => setSettings(s));
    const unsubNotes = subscribeScentNotes((n) => setScentNotes(n));
    return () => {
      unsubProducts();
      unsubSettings();
      unsubNotes();
    };
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const productGender: FragranceGender = p.gender || "for-him";
      const matchesGender =
        activeGender === "all" || productGender === activeGender;
      const matchesCategory =
        activeFilter === "All Scents" || p.category === activeFilter;
      return matchesGender && matchesCategory;
    });
  }, [products, activeGender, activeFilter]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const triggerAddedToast = (label: string) => {
    setAddedBanner(label);
    setTimeout(() => {
      setAddedBanner((curr) => (curr === label ? null : curr));
    }, 2200);
  };

  const addProductToCart = (
    product: Product,
    size: "60ml" = "60ml",
    openCheckoutAfter = false
  ) => {
    const unitPrice = product.price;
    const cartItemId = `${product.id}-${size}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.cartItemId === cartItemId);
      if (existing) {
        return prev.map((i) =>
          i.cartItemId === cartItemId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          productId: product.id,
          name: product.name,
          size,
          unitPrice,
          quantity: 1,
          imageUrl: product.image || product.imageUrl,
        },
      ];
    });

    if (openCheckoutAfter) {
      setCheckoutOpen(true);
    } else {
      triggerAddedToast(`${product.name} (${size}) added to bag`);
    }
  };

  const handleAddDiscoverySet = (selectedNames: string[]) => {
    const bundleKey = `discovery-set-${selectedNames.join("-").toLowerCase()}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.cartItemId === bundleKey);
      if (existing) {
        return prev.map((i) =>
          i.cartItemId === bundleKey ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          cartItemId: bundleKey,
          productId: "discovery-set",
          name: "Discover Nero Sample Set",
          size: "3×5ml Discovery Set",
          unitPrice: 250,
          quantity: 1,
          imageUrl: "/images/discovery-set.jpg",
          bundleSelections: selectedNames,
        },
      ];
    });
    triggerAddedToast("3-Scent Discovery Set added to bag");
  };

  const handleHeroOneClick = () => {
    if (cart.length > 0) {
      setCheckoutOpen(true);
      return;
    }
    const bestseller =
      products.find((p) => p.featured && p.stockStatus !== "Sold Out") ||
      products[0];
    if (bestseller) {
      addProductToCart(bestseller, "60ml", true);
    }
  };

  const handleUpdateQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1C1917]">
      {/* 1. Animated Announcement Marquee */}
      <AnnouncementMarquee text={settings.marqueeText} />

      {/* Sticky Header */}
      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setCheckoutOpen(true)}
        onOpenQuiz={() => setQuizOpen(true)}
      />

      <main className="flex-1">
        {/* 2. Editorial Hero Section */}
        <HeroSection onOneClickOrder={handleHeroOneClick} />

        {/* 3. Scent Vibe Filter Bar + 4. Product Grid */}
        <section
          id="scents"
          className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] uppercase text-[#A6823C]">
                THE EXTRAIT COLLECTION
              </p>
              <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-medium text-[#1C1917]">
                Signature Scents
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setQuizOpen(true)}
              className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#EFEAE2] hover:bg-[#E6DFD3] border border-[#1C1917]/12 text-xs font-semibold text-[#1C1917] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
              Not sure? Take 30s Scent Quiz →
            </button>
          </div>

          {/* Editorial Classification Tabs: All | For Him | For Her */}
          <div className="mb-4">
            <div className="inline-flex items-center p-1 rounded-full bg-[#EFEAE2] border border-[#1C1917]/10">
              {GENDER_TABS.map((tab) => {
                const active = activeGender === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveGender(tab.id)}
                    className={`relative px-5 py-2 rounded-full text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer ${
                      active
                        ? "text-[#FAF7F2]"
                        : "text-[#1C1917]/75 hover:text-[#1C1917]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="genderFilterPill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-[#1C1917] -z-0"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Horizontal Scrollable Scent Vibe Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 mb-7">
            {FILTER_TABS.map((tab) => {
              const active = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold tracking-[0.06em] transition-all border cursor-pointer ${
                    active
                      ? "bg-[#1C1917] text-[#FAF7F2] border-[#1C1917]"
                      : "bg-[#EFEAE2] text-[#1C1917] border-[#1C1917]/10 hover:border-[#C5A059]"
                  }`}
                >
                  {tab === "All Scents" ? "✦ All Scents" : tab}
                </button>
              );
            })}
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl bg-[#EFEAE2] p-10 text-center border border-[#1C1917]/10">
              <p className="font-serif text-2xl text-[#1C1917]">
                No scents in this category yet
              </p>
              <p className="text-sm text-[#5C554E] mt-1">
                Try switching back to All Scents or discover our 3-vial sampler.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveGender("all");
                  setActiveFilter("All Scents");
                }}
                className="mt-4 px-5 py-2.5 rounded-full bg-[#1C1917] text-[#FAF7F2] text-xs font-semibold cursor-pointer"
              >
                Show All Scents
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={(p) => setSelectedProduct(p)}
                  onAddToCart={(p) => addProductToCart(p, "60ml", false)}
                  onBuyNow={(p) => addProductToCart(p, "60ml", true)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Subtle Luxury Assurance Strip */}
        <div className="border-y border-[#1C1917]/10 bg-[#EFEAE2]/80 py-3.5 px-4">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] uppercase text-[#1C1917]/85">
            <span className="inline-flex items-center gap-1.5">
              <Star className="w-3 h-3 fill-[#C5A059] text-[#C5A059]" />
              100% Extrait de Parfum
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Star className="w-3 h-3 fill-[#C5A059] text-[#C5A059]" />
              12+ Hours Longevity
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Star className="w-3 h-3 fill-[#C5A059] text-[#C5A059]" />
              Cash on Delivery
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Star className="w-3 h-3 fill-[#C5A059] text-[#C5A059]" />
              Free Sample Included
            </span>
          </div>
        </div>

        {/* 6. Discovery Set Section ("Discover Nero") */}
        <DiscoverySetSection
          products={products}
          onAddDiscoverySet={handleAddDiscoverySet}
        />

        {/* 8. Client Reviews Carousel */}
        <ReviewsSection />
      </main>

      <Footer />

      {/* Subtle Added-to-Bag Feedback Pill */}
      {addedBanner && (
        <div className="fixed top-20 right-4 z-40 px-4 py-2.5 rounded-full bg-[#1C1917] text-[#FAF7F2] text-xs font-medium shadow-xl border border-[#C5A059]/40 flex items-center gap-2 pointer-events-none">
          <ShoppingBag className="w-3.5 h-3.5 text-[#C5A059]" />
          {addedBanner}
        </div>
      )}

      {/* Sticky Bottom Cart Bar */}
      {cartCount > 0 && !checkoutOpen && !selectedProduct && (
        <div className="fixed bottom-3 inset-x-3 sm:inset-x-auto sm:right-5 sm:bottom-5 z-40 sm:w-[390px]">
          <div className="rounded-full bg-[#1C1917] text-[#FAF7F2] pl-4 pr-2 py-2 shadow-2xl border border-[#C5A059]/35 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#C5A059]" />
              <span className="text-xs font-semibold">
                View Cart ({cartCount}) • {cartSubtotal.toLocaleString()} EGP
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF7F2] hover:bg-[#EFEAE2] text-[#1C1917] text-[11px] font-bold tracking-[0.06em] transition-colors cursor-pointer shrink-0"
            >
              <Zap className="w-3.5 h-3.5 fill-[#C5A059] text-[#C5A059]" />
              Quick Checkout
            </button>
          </div>
        </div>
      )}

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        perksBanner={settings.perksBanner}
        scentNotes={scentNotes}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(p, size) => addProductToCart(p, size, false)}
        onBuyNow={(p, size) => addProductToCart(p, size, true)}
      />

      <ScentFinderModal
        open={quizOpen}
        products={products}
        onClose={() => setQuizOpen(false)}
        onAddToCart={(p) => addProductToCart(p, "60ml", false)}
        onBuyNow={(p) => addProductToCart(p, "60ml", true)}
      />

      <CheckoutDrawer
        open={checkoutOpen}
        items={cart}
        settings={settings}
        onClose={() => setCheckoutOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
      />

      <WhatsAppConcierge
        hidden={Boolean(selectedProduct || checkoutOpen || quizOpen)}
      />
    </div>
  );
}
