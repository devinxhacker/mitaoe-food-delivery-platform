import React, { useState, useEffect } from "react";
import { Routes, Route, NavLink, Navigate } from "react-router-dom";
import {
  Utensils, Store, Bike, ShieldCheck, Search, ShoppingBag,
  Clock, CheckCircle2, MapPin, Star, AlertTriangle, RotateCcw
} from "lucide-react";
import VegIndicator from "./components/VegIndicator.jsx";

const DEMO_USERS = {
  CUSTOMER: { id: "11111111-1111-1111-1111-111111111111", name: "Kiran Nandi", addrId: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa" },
  RESTAURANT: { id: "22222222-2222-2222-2222-222222222222", restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", name: "Sahyadri Spice & Thali" },
  RIDER: { id: "33333333-3333-3333-3333-333333333333", name: "Uday Sapate (MH-14-KL-4821)" },
  ADMIN: { id: "44444444-4444-4444-4444-444444444444", name: "Anushka Jadhav (Platform Admin)" },
};

const ORDER_STEPS = ["PLACED", "PAID", "ACCEPTED", "PREPARING", "READY", "PICKED_UP", "DELIVERED"];

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-slate-900 text-white sticky top-0 z-40 shadow-md">
        <nav aria-label="Stakeholder Portals" className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center font-bold text-lg">
              M
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight">MITAOE FoodGrid</h1>
              <p className="text-xs text-slate-300">Event-Driven Polyglot Delivery Ecosystem</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <PortalTab to="/app" icon={<Utensils className="w-4 h-4" />} label="Customer App" />
            <PortalTab to="/restaurant" icon={<Store className="w-4 h-4" />} label="Restaurant Portal" />
            <PortalTab to="/rider" icon={<Bike className="w-4 h-4" />} label="Delivery Partner" />
            <PortalTab to="/admin" icon={<ShieldCheck className="w-4 h-4" />} label="Admin Console" />
          </div>
        </nav>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 pb-28">
        <Routes>
          <Route path="/" element={<Navigate to="/app" replace />} />
          <Route path="/app" element={<CustomerPortal />} />
          <Route path="/restaurant" element={<RestaurantPortal />} />
          <Route path="/rider" element={<DeliveryPartnerPortal />} />
          <Route path="/admin" element={<AdminPortal />} />
        </Routes>
      </main>
    </div>
  );
}

function PortalTab({ to, icon, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `min-h-[48px] px-4 rounded-xl inline-flex items-center gap-2 text-sm font-semibold transition ${
          isActive
            ? "bg-orange-600 text-white shadow"
            : "bg-slate-800 text-slate-200 hover:bg-slate-700"
        }`
      }
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  );
}

/* ==================== 1. CUSTOMER APP (/app) ==================== */
function CustomerPortal() {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRest, setSelectedRest] = useState(null);
  const [menu, setMenu] = useState([]);
  const [vegOnly, setVegOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState([]);
  const [coupon, setCoupon] = useState("MITAOE20");
  const [instructions, setInstructions] = useState("Leave at MITAOE Main Gate security desk");
  const [activeOrder, setActiveOrder] = useState(null);
  const [paymentError, setPaymentError] = useState("");
  const [rating, setRating] = useState({ rest: 5, driver: 5, comment: "Hot and fresh delivery!" });
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    fetch("/api/restaurants")
      .then((r) => r.json())
      .then((data) => {
        setRestaurants(data);
        if (data.length > 0) loadRestaurantMenu(data[0]);
      })
      .catch(() => {});
  }, []);

  const loadRestaurantMenu = async (rest) => {
    setSelectedRest(rest);
    const res = await fetch(`/api/menus/${rest.restId}`);
    const items = await res.json();
    setMenu(items);
  };

  const addToCart = (item) => {
    setCart((prev) => {
      const found = prev.find((p) => p.itemId === item.id);
      if (found) {
        return prev.map((p) => (p.itemId === item.id ? { ...p, qty: p.qty + 1 } : p));
      }
      return [...prev, { itemId: item.id, itemName: item.name, price: Number(item.price), qty: 1 }];
    });
  };

  const updateQty = (itemId, delta) => {
    setCart((prev) =>
      prev
        .map((p) => (p.itemId === itemId ? { ...p, qty: p.qty + delta } : p))
        .filter((p) => p.qty > 0)
    );
  };

  const subtotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
  const packaging = +(subtotal * 0.04).toFixed(2);
  const deliveryFee = subtotal > 0 ? 26.0 : 0;
  const platformFee = subtotal > 0 ? 6.0 : 0;
  const gst = +(subtotal * 0.05).toFixed(2);
  const discount = coupon.toUpperCase() === "MITAOE20" ? Math.min(100, +(subtotal * 0.2).toFixed(2)) : 0;
  const grandTotal = Math.max(0, +(subtotal + packaging + deliveryFee + platformFee + gst - discount).toFixed(2));

  const handleCheckoutAndPay = async (simulateUpiTimeout = false) => {
    setPaymentError("");
    const idempotencyKey = `idem-${DEMO_USERS.CUSTOMER.id}-${Date.now()}`;

    const orderRes = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({
        custId: DEMO_USERS.CUSTOMER.id,
        restId: selectedRest.restId,
        addrId: DEMO_USERS.CUSTOMER.addrId,
        couponCode: coupon,
        deliveryInstructions: instructions,
        items: cart,
      }),
    });
    const order = await orderRes.json();

    const payRes = await fetch("/api/payments/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: order.orderId,
        gateway: "RAZORPAY",
        method: "UPI",
        amount: order.totalAmt,
        simulateFailure: simulateUpiTimeout,
      }),
    });

    if (!payRes.ok) {
      const err = await payRes.json();
      setPaymentError(err.userMessage || "UPI timed out — retry or pay via Card");
      return;
    }

    setActiveOrder({ ...order, status: "PAID" });
    setCart([]);
  };

  const handleCancelOrder = async () => {
    if (!activeOrder) return;
    const res = await fetch(`/api/orders/${activeOrder.orderId}/cancel`, { method: "POST" });
    if (res.ok) {
      const updated = await res.json();
      setActiveOrder(updated);
    }
  };

  const submitReview = async () => {
    await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: activeOrder.orderId,
        custId: DEMO_USERS.CUSTOMER.id,
        restId: activeOrder.restId,
        restRating: rating.rest,
        driverRating: rating.driver,
        comment: rating.comment,
      }),
    });
    setReviewSubmitted(true);
  };

  const filteredMenu = menu.filter((m) => {
    if (vegOnly && !m.isVeg) return false;
    if (query && !m.name.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <section aria-label="Restaurant Discovery" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="flex-1">
            <label htmlFor="dish-search" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Search Restaurants or Dishes (&lt;200ms Elasticsearch)
            </label>
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" aria-hidden="true" />
              <input
                id="dish-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Pithla Bhakri, Kolhapuri Chicken, Sourdough Pizza..."
                className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-slate-300 text-slate-900"
              />
            </div>
          </div>

          <div className="flex items-end gap-3">
            <button
              type="button"
              onClick={() => setVegOnly(!vegOnly)}
              aria-pressed={vegOnly}
              className={`min-h-[48px] px-4 rounded-xl border font-semibold inline-flex items-center gap-2 ${
                vegOnly ? "bg-emerald-50 border-emerald-700 text-emerald-900" : "bg-white border-slate-300 text-slate-800"
              }`}
            >
              <VegIndicator isVeg={true} />
              <span>Pure Veg Filter</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          {restaurants.map((r) => (
            <button
              key={r.restId}
              type="button"
              onClick={() => loadRestaurantMenu(r)}
              className={`min-h-[48px] px-4 py-2 rounded-xl border text-left transition ${
                selectedRest?.restId === r.restId
                  ? "border-orange-600 bg-orange-50 text-orange-950"
                  : "border-slate-200 hover:border-slate-400"
              }`}
            >
              <div className="font-bold text-sm">{r.name}</div>
              <div className="text-xs text-slate-600 flex items-center gap-2">
                <span>{r.cuisine}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-700">
                  <Star className="w-3.5 h-3.5 fill-current" /> {r.avgRating}
                </span>
                <span>• {r.prepTimeMins} mins</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section aria-label="Restaurant Menu" className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-slate-900">
            {selectedRest ? `${selectedRest.name} — Menu` : "Loading Menu..."}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMenu.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <img
                    src={item.imageUrl}
                    alt={`${item.name} — ${item.description}`}
                    className="w-full h-40 object-cover"
                  />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <VegIndicator isVeg={item.isVeg} />
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {item.category}
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-slate-900">{item.name}</h3>
                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">{item.description}</p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 flex items-center justify-between border-t border-slate-100">
                  <span className="font-extrabold text-lg text-slate-900">₹{Number(item.price).toFixed(2)}</span>
                  <button
                    type="button"
                    disabled={!item.inStock}
                    onClick={() => addToCart(item)}
                    className="min-h-[48px] min-w-[110px] px-4 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-slate-300 text-white font-bold text-sm"
                  >
                    {item.inStock ? "+ Add" : "Out of Stock"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside aria-label="Cart and Live Tracking" className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-orange-600" />
              <span>Itemized Transparent Checkout</span>
            </h2>

            {cart.length === 0 ? (
              <p className="text-sm text-slate-500">Your cart is empty. Add items from the menu to inspect the transparent bill breakdown.</p>
            ) : (
              <>
                <ul className="divide-y divide-slate-100">
                  {cart.map((c) => (
                    <li key={c.itemId} className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-semibold text-sm">{c.itemName}</div>
                        <div className="text-xs text-slate-500">₹{c.price} × {c.qty}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${c.itemName}`}
                          onClick={() => updateQty(c.itemId, -1)}
                          className="min-h-[48px] min-w-[48px] rounded-xl border border-slate-300 font-bold"
                        >
                          -
                        </button>
                        <span className="font-bold w-6 text-center">{c.qty}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${c.itemName}`}
                          onClick={() => updateQty(c.itemId, 1)}
                          className="min-h-[48px] min-w-[48px] rounded-xl border border-slate-300 font-bold"
                        >
                          +
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div>
                  <label htmlFor="coupon-input" className="block text-xs font-bold text-slate-700 mb-1">
                    Promo Code (Try MITAOE20)
                  </label>
                  <input
                    id="coupon-input"
                    type="text"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    className="w-full min-h-[48px] px-3 rounded-xl border border-slate-300 text-sm uppercase"
                  />
                </div>

                <div>
                  <label htmlFor="notes-input" className="block text-xs font-bold text-slate-700 mb-1">
                    Cooking / Drop-off Instructions (Shneiderman Rule #7)
                  </label>
                  <input
                    id="notes-input"
                    type="text"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    className="w-full min-h-[48px] px-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <dl className="bg-slate-50 p-3.5 rounded-xl text-sm space-y-1.5 border border-slate-200">
                  <div className="flex justify-between"><dt>Item Subtotal</dt><dd className="font-semibold">₹{subtotal.toFixed(2)}</dd></div>
                  <div className="flex justify-between text-slate-600"><dt>Restaurant Packaging (4%)</dt><dd>₹{packaging.toFixed(2)}</dd></div>
                  <div className="flex justify-between text-slate-600"><dt>Delivery Partner Fee (3.2 km)</dt><dd>₹{deliveryFee.toFixed(2)}</dd></div>
                  <div className="flex justify-between text-slate-600"><dt>Platform Fee</dt><dd>₹{platformFee.toFixed(2)}</dd></div>
                  <div className="flex justify-between text-slate-600"><dt>GST (5%)</dt><dd>₹{gst.toFixed(2)}</dd></div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold"><dt>Coupon ({coupon.toUpperCase()})</dt><dd>-₹{discount.toFixed(2)}</dd></div>
                  )}
                  <div className="flex justify-between text-base font-extrabold pt-2 border-t border-slate-300">
                    <dt>To Pay</dt>
                    <dd>₹{grandTotal.toFixed(2)}</dd>
                  </div>
                </dl>

                {paymentError && (
                  <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-900 text-sm flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">{paymentError}</p>
                      <button
                        type="button"
                        onClick={() => handleCheckoutAndPay(false)}
                        className="mt-2 min-h-[48px] px-3 rounded-lg bg-red-700 text-white font-semibold text-xs"
                      >
                        Pay via Card Instead
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => handleCheckoutAndPay(false)}
                    className="w-full min-h-[48px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold"
                  >
                    Proceed to Pay ₹{grandTotal.toFixed(2)} (Razorpay UPI)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCheckoutAndPay(true)}
                    className="w-full min-h-[48px] rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                  >
                    Simulate UPI Timeout Recovery (WCAG Demo)
                  </button>
                </div>
              </>
            )}
          </div>

          {activeOrder && (
            <div aria-live="polite" className="bg-white p-5 rounded-2xl border-2 border-emerald-600 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5" /> Order #{activeOrder.orderId.slice(0, 8)}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-orange-100 text-orange-900 font-bold text-xs">
                  {activeOrder.status}
                </span>
              </div>

              <div className="space-y-1.5">
                {ORDER_STEPS.map((step) => {
                  const done = ORDER_STEPS.indexOf(step) <= ORDER_STEPS.indexOf(activeOrder.status);
                  return (
                    <div key={step} className={`text-xs flex items-center gap-2 ${done ? "font-bold text-slate-900" : "text-slate-400"}`}>
                      <span className={`w-2.5 h-2.5 rounded-full ${done ? "bg-emerald-600" : "bg-slate-300"}`} />
                      <span>{step}</span>
                    </div>
                  );
                })}
              </div>

              {activeOrder.status !== "CANCELLED" && activeOrder.status !== "DELIVERED" && (
                <button
                  type="button"
                  onClick={handleCancelOrder}
                  className="w-full min-h-[48px] rounded-xl border border-red-300 text-red-700 font-semibold text-sm inline-flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Cancel Order (60s Grace Window)</span>
                </button>
              )}

              {activeOrder.status === "DELIVERED" && !reviewSubmitted && (
                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <h3 className="font-bold text-sm">Rate Your Meal &amp; Rider</h3>
                  <button
                    type="button"
                    onClick={submitReview}
                    className="w-full min-h-[48px] rounded-xl bg-orange-600 text-white font-bold text-sm"
                  >
                    Submit 5★ Rating
                  </button>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>

      {cart.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 bg-slate-900 text-white p-3 shadow-2xl z-30">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="font-bold text-sm">
              {cart.reduce((s, i) => s + i.qty, 0)} items • ₹{grandTotal.toFixed(2)} (incl. taxes &amp; fees)
            </div>
            <button
              type="button"
              onClick={() => handleCheckoutAndPay(false)}
              className="min-h-[48px] px-6 rounded-xl bg-orange-600 hover:bg-orange-700 font-bold text-sm"
            >
              One-Tap Place Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 2. RESTAURANT PORTAL (/restaurant) ==================== */
function RestaurantPortal() {
  const [orders, setOrders] = useState([]);

  const fetchOrders = () => {
    fetch(`/api/orders?restId=${DEMO_USERS.RESTAURANT.restId}`)
      .then((r) => r.json())
      .then(setOrders)
      .catch(() => {});
  };

  useEffect(() => {
    fetchOrders();
    const timer = setInterval(fetchOrders, 4000);
    return () => clearInterval(timer);
  }, []);

  const updateState = async (orderId, status) => {
    await fetch(`/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchOrders();
  };

  return (
    <section aria-label="Restaurant Operations Console" className="space-y-4">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">{DEMO_USERS.RESTAURANT.name} — Kitchen Display</h2>
          <p className="text-sm text-slate-600">High-contrast one-tap order state transitions (Slide 8 Step 05)</p>
        </div>
        <button type="button" onClick={fetchOrders} className="min-h-[48px] px-4 rounded-xl bg-slate-900 text-white font-semibold text-sm">
          Refresh Queue
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {orders.map((o) => (
          <div key={o.orderId} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold">Order #{o.orderId.slice(0, 8)}</span>
              <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-950 font-bold text-xs">{o.status}</span>
            </div>
            <ul className="text-sm text-slate-700 space-y-1">
              {o.items?.map((it) => (
                <li key={it.orderItemId}>• {it.qty} × {it.itemName} (₹{it.priceSnapshot})</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => updateState(o.orderId, "ACCEPTED")}
                className="min-h-[48px] px-4 rounded-xl bg-blue-700 text-white font-bold text-sm"
              >
                1. Accept Order
              </button>
              <button
                type="button"
                onClick={() => updateState(o.orderId, "PREPARING")}
                className="min-h-[48px] px-4 rounded-xl bg-amber-600 text-white font-bold text-sm"
              >
                2. Mark Preparing
              </button>
              <button
                type="button"
                onClick={() => updateState(o.orderId, "READY")}
                className="min-h-[48px] px-4 rounded-xl bg-emerald-700 text-white font-bold text-sm"
              >
                3. Ready for Pickup
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ==================== 3. DELIVERY PARTNER APP (/rider) ==================== */
function DeliveryPartnerPortal() {
  const [jobs, setJobs] = useState([]);
  const [claimedOrderId, setClaimedOrderId] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const loadJobs = () => {
    fetch("/api/deliveries/available")
      .then((r) => r.json())
      .then(setJobs)
      .catch(() => {});
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const claimJob = async (orderId) => {
    const res = await fetch(`/api/deliveries/${orderId}/claim`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partnerId: DEMO_USERS.RIDER.id }),
    });
    if (res.ok) {
      setClaimedOrderId(orderId);
      setStatusMsg("Redis SETNX lock acquired! Delivery assigned exclusively to you.");
      loadJobs();
    } else {
      const err = await res.json();
      setStatusMsg(err.error);
    }
  };

  const sendGpsPing = async () => {
    if (!claimedOrderId) return;
    const res = await fetch("/api/deliveries/gps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: claimedOrderId,
        partnerId: DEMO_USERS.RIDER.id,
        lat: 18.6765,
        lng: 73.8929,
      }),
    });
    if (res.ok) {
      const d = await res.json();
      setStatusMsg(`Live GPS streamed (<300ms). Updated Customer ETA: ${d.etaMins} mins`);
    }
  };

  const markDelivered = async () => {
    if (!claimedOrderId) return;
    await fetch(`/api/deliveries/${claimedOrderId}/complete`, { method: "POST" });
    setStatusMsg("Order marked DELIVERED! Kafka event broadcast to Customer & Notification Service.");
  };

  return (
    <section aria-label="Delivery Partner Map-First App" className="space-y-4">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">{DEMO_USERS.RIDER.name}</h2>
          <p className="text-sm text-slate-600">Glanceable ≥48×48dp controls + Redis SETNX race-free order claiming</p>
        </div>
        <button type="button" onClick={loadJobs} className="min-h-[48px] px-4 rounded-xl bg-slate-900 text-white font-bold text-sm">
          Scan Nearby Pickups
        </button>
      </div>

      {statusMsg && (
        <div role="status" className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 font-semibold text-sm">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {jobs.map((j) => (
          <div key={j.delivId} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <div className="font-bold flex items-center gap-2">
              <MapPin className="w-5 h-5 text-orange-600" />
              <span>Pickup Order #{j.orderId.slice(0, 8)}</span>
            </div>
            <p className="text-xs text-slate-600">
              Pickup: ({j.pickupLat}, {j.pickupLng}) → Drop: ({j.dropLat}, {j.dropLng})
            </p>
            <button
              type="button"
              onClick={() => claimJob(j.orderId)}
              className="w-full min-h-[52px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold"
            >
              Accept Delivery (Atomic SETNX Lock)
            </button>
          </div>
        ))}
      </div>

      {claimedOrderId && (
        <div className="bg-white p-5 rounded-2xl border-2 border-blue-600 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={sendGpsPing}
            className="min-h-[52px] px-5 rounded-xl bg-blue-700 text-white font-bold"
          >
            Stream Live GPS Coordinate
          </button>
          <button
            type="button"
            onClick={markDelivered}
            className="min-h-[52px] px-5 rounded-xl bg-emerald-700 text-white font-bold"
          >
            Confirm Order Delivered
          </button>
        </div>
      )}
    </section>
  );
}

/* ==================== 4. ADMIN DASHBOARD (/admin) ==================== */
function AdminPortal() {
  const [orders, setOrders] = useState([]);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    fetch("/api/orders").then((r) => r.json()).then(setOrders).catch(() => {});
    fetch("/api/notifications").then((r) => r.json()).then(setAlerts).catch(() => {});
  }, []);

  return (
    <section aria-label="Platform Admin Oversight" className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-200">
        <h2 className="text-xl font-bold">{DEMO_USERS.ADMIN.name} — Ecosystem Oversight</h2>
        <p className="text-sm text-slate-600">Real-time Kafka event stream audit &amp; platform-wide order monitoring</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <h3 className="font-bold text-base mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-600" /> All Platform Orders ({orders.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="py-2">Order ID</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((o) => (
                  <tr key={o.orderId}>
                    <td className="py-2 font-mono text-xs">{o.orderId.slice(0, 12)}...</td>
                    <td className="py-2 font-semibold">{o.status}</td>
                    <td className="py-2">₹{o.totalAmt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <h3 className="font-bold text-base mb-3">Kafka Event Bus Audit Log</h3>
          <ul className="space-y-2 text-xs">
            {alerts.length === 0 ? (
              <li className="text-slate-500">No Kafka events captured yet. Place an order in Customer App to watch events flow.</li>
            ) : (
              alerts.map((a) => (
                <li key={a.eventId} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="font-bold text-slate-900">{a.status} — Order #{a.orderId?.slice(0, 8)}</div>
                  <div className="text-slate-600">{a.message}</div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
