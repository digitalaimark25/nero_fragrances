import {
  ActiveCartItem,
  ActiveCartRecord,
  CartItem,
  DailyAnalytics,
} from "@/types/nero";

const VISITOR_ID_KEY = "nero_visitor_id";
const SESSION_VISITED_KEY = "nero_session_visited";
const DEMO_DAILY_KEY = "nero_demo_analytics_daily_v1";
const DEMO_CARTS_KEY = "nero_demo_active_carts_v1";

export function getCairoDateKey(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function getLast7CairoDates(): string[] {
  const days: string[] = [];
  const now = Date.now();
  for (let i = 6; i >= 0; i--) {
    days.push(getCairoDateKey(new Date(now - i * 86400000)));
  }
  return days;
}

export function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "server";
  try {
    const existing = window.localStorage.getItem(VISITOR_ID_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `visitor-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(VISITOR_ID_KEY, generated);
    return generated;
  } catch {
    return `visitor-${Date.now()}`;
  }
}

function updateLocalDemoDaily(visitorId: string, dateKey: string): void {
  try {
    const raw = window.localStorage.getItem(DEMO_DAILY_KEY);
    const map = (raw ? JSON.parse(raw) : {}) as Record<string, DailyAnalytics>;
    const current = map[dateKey] || {
      date: dateKey,
      pageViews: 0,
      visitorIds: [],
    };
    const nextVisitors = current.visitorIds.includes(visitorId)
      ? current.visitorIds
      : [...current.visitorIds, visitorId];
    map[dateKey] = {
      date: dateKey,
      pageViews: current.pageViews + 1,
      visitorIds: nextVisitors,
    };
    window.localStorage.setItem(DEMO_DAILY_KEY, JSON.stringify(map));
  } catch {
    // Ignore localStorage errors
  }
}

function updateLocalDemoCart(
  visitorId: string,
  items: ActiveCartItem[],
  itemCount: number,
  totalValue: number
): void {
  try {
    const raw = window.localStorage.getItem(DEMO_CARTS_KEY);
    const map = (raw ? JSON.parse(raw) : {}) as Record<
      string,
      ActiveCartRecord
    >;
    if (items.length === 0) {
      delete map[visitorId];
    } else {
      map[visitorId] = {
        visitorId,
        items,
        itemCount,
        totalValue,
        updatedAt: Date.now(),
      };
    }
    window.localStorage.setItem(DEMO_CARTS_KEY, JSON.stringify(map));
  } catch {
    // Ignore localStorage errors
  }
}

export function readLocalAnalytics(): {
  dailyAnalytics: DailyAnalytics[];
  activeCarts: ActiveCartRecord[];
} {
  if (typeof window === "undefined") {
    return { dailyAnalytics: [], activeCarts: [] };
  }
  try {
    const rawDaily = window.localStorage.getItem(DEMO_DAILY_KEY);
    const dailyMap = (rawDaily ? JSON.parse(rawDaily) : {}) as Record<
      string,
      DailyAnalytics
    >;
    const rawCarts = window.localStorage.getItem(DEMO_CARTS_KEY);
    const cartsMap = (rawCarts ? JSON.parse(rawCarts) : {}) as Record<
      string,
      ActiveCartRecord
    >;
    return {
      dailyAnalytics: Object.values(dailyMap),
      activeCarts: Object.values(cartsMap),
    };
  } catch {
    return { dailyAnalytics: [], activeCarts: [] };
  }
}

export function trackStorefrontVisit(): void {
  if (typeof window === "undefined") return;
  try {
    if (window.sessionStorage.getItem(SESSION_VISITED_KEY)) return;
    window.sessionStorage.setItem(SESSION_VISITED_KEY, "1");

    const visitorId = getOrCreateVisitorId();
    const dateKey = getCairoDateKey();
    updateLocalDemoDaily(visitorId, dateKey);

    void fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "pageview", visitorId, dateKey }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Never block storefront UI
  }
}

export function syncActiveCartToAnalytics(cart: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    const visitorId = getOrCreateVisitorId();

    if (cart.length === 0) {
      updateLocalDemoCart(visitorId, [], 0, 0);
      void fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "clearCart", visitorId }),
        keepalive: true,
      }).catch(() => {});
      return;
    }

    const items: ActiveCartItem[] = cart.map((item) => ({
      productId: item.productId,
      name: item.name,
      price: item.unitPrice,
      qty: item.quantity,
    }));
    const itemCount = items.reduce((sum, i) => sum + i.qty, 0);
    const totalValue = items.reduce((sum, i) => sum + i.price * i.qty, 0);

    updateLocalDemoCart(visitorId, items, itemCount, totalValue);

    void fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "syncCart",
        visitorId,
        items,
        itemCount,
        totalValue,
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Never block cart UX
  }
}
