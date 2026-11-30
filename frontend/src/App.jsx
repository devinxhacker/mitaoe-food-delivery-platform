import React, { useState, useEffect, createContext, useContext, useCallback } from "react";
import { Routes, Route, NavLink, Navigate, useNavigate } from "react-router-dom";
import {
  Utensils, Store, Bike, ShieldCheck, Search, ShoppingBag,
  Clock, CheckCircle2, MapPin, Star, AlertTriangle, RotateCcw,
  LogOut, Eye, EyeOff, Mail, Lock, Phone, User, LogIn, RefreshCw, Plus,
  Check, X, PackageCheck, Navigation
} from "lucide-react";
import VegIndicator from "./components/VegIndicator.jsx";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";
const ROLE_HOME = {
  CUSTOMER: "/app",
  RESTAURANT_OWNER: "/restaurant/orders",
  DELIVERY_PARTNER: "/rider/jobs",
  ADMIN: "/admin/overview",
};

async function apiRequest(path, token, options = {}) {
  const headers = { ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !headers["Content-Type"]) headers["Content-Type"] = "application/json";

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!response.ok) {
    throw new Error(data?.error || data?.message || `Request failed (${response.status})`);
  }
  return data;
}

// ==================== AUTH CONTEXT ====================
const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return null;
    try {
      return JSON.parse(storedUser);
    } catch {
      localStorage.removeItem("user");
      return null;
    }
  });
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  }, [token, user]);

  const api = useCallback((path, options = {}) => apiRequest(path, token, options), [token]);

  const establishSession = (data) => {
    const loggedInUser = { userId: data.userId, name: data.name, role: data.role };
    setToken(data.token);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await apiRequest("/api/auth/login", "", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      return establishSession(data);
    } finally {
      setLoading(false);
    }
  };

  const register = async (details) => {
    setLoading(true);
    try {
      const data = await apiRequest("/api/auth/register", "", {
        method: "POST",
        body: JSON.stringify(details),
      });
      return establishSession(data);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken("");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, api }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

// ==================== LOGIN PAGE ====================
function LoginPage() {
  const navigate = useNavigate();
  const { login, register, loading } = useAuth();
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("CUSTOMER");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("kiran@mitaoe.ac.in");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("demo123");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const loggedInUser = mode === "register"
        ? await register({ name, email, phone, password, role: "CUSTOMER" })
        : await login(email, password);
      navigate(ROLE_HOME[loggedInUser.role] || "/app", { replace: true });
    } catch (error) {
      setError(error.message);
    }
  };

  const fillDemo = () => {
    const demoAccounts = {
      CUSTOMER: { email: "kiran@mitaoe.ac.in", password: "demo123" },
      RESTAURANT_OWNER: { email: "owner@mitaoe.ac.in", password: "demo123" },
      DELIVERY_PARTNER: { email: "rider@mitaoe.ac.in", password: "demo123" },
      ADMIN: { email: "admin@mitaoe.ac.in", password: "demo123" },
    };
    const demo = demoAccounts[role];
    setEmail(demo.email);
    setPassword(demo.password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-600 to-orange-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 space-y-6">
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-2xl bg-orange-600 flex items-center justify-center font-bold text-3xl text-white">
            M
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900">MITAOE FoodGrid</h1>
          <p className="mt-1 text-sm text-slate-600">{mode === "register" ? "Create your customer account" : "Order from local restaurants"}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "login" && <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-600"
            >
              <option value="CUSTOMER">👤 Customer</option>
              <option value="RESTAURANT_OWNER">🍳 Restaurant Owner</option>
              <option value="DELIVERY_PARTNER">🚴 Delivery Partner</option>
              <option value="ADMIN">⚙️ Admin</option>
            </select>
          </div>}

          {mode === "register" && <>
            <label className="block text-sm font-bold text-slate-700">Name
              <input required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-2" />
            </label>
            <label className="block text-sm font-bold text-slate-700">Phone
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-2" />
            </label>
          </>}

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
            <div className="relative">
              <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email"
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={mode === "register" ? 8 : undefined}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                placeholder="Enter password"
                className="w-full pl-10 pr-10 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-300 text-red-900 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {mode === "login" && <button
            type="button"
            onClick={fillDemo}
            className="w-full text-xs font-semibold text-slate-600 hover:text-slate-900 py-2"
          >
            👉 Auto-fill Demo Credentials
          </button>}

          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-3 rounded-lg bg-orange-600 hover:bg-orange-700 disabled:bg-slate-400 text-white font-bold flex items-center justify-center gap-2"
          >
            <LogIn className="w-5 h-5" />
            {loading ? "Please wait..." : mode === "register" ? "Create account" : "Login"}
          </button>
        </form>

        <button type="button" onClick={() => { setError(""); setMode((current) => current === "login" ? "register" : "login"); }} className="w-full text-sm font-semibold text-orange-700 hover:text-orange-900">
          {mode === "login" ? "New here? Create a customer account" : "Already have an account? Sign in"}
        </button>

        {mode === "login" && <div className="text-center text-xs text-slate-600">
          <p className="font-semibold mb-2">Demo Credentials:</p>
          <p>Customer: kiran@mitaoe.ac.in</p>
          <p>Restaurant: owner@mitaoe.ac.in</p>
          <p>Driver: rider@mitaoe.ac.in</p>
          <p>Admin: admin@mitaoe.ac.in</p>
          <p className="mt-2">Password: demo123 (all accounts)</p>
        </div>}
      </div>
    </div>
  );
}

// ==================== MAIN APP ====================
export { AuthProvider };

export default function App() {
  const { user, token, logout } = useAuth();

  if (!token || !user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-gradient-to-r from-slate-900 to-orange-900 text-white sticky top-0 z-40 shadow-md">
        <nav className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center font-bold text-lg">M</div>
            <div>
              <h1 className="font-bold text-base">MITAOE FoodGrid</h1>
              <p className="text-xs text-slate-300">{user?.name || "User"}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user?.role === "CUSTOMER" && (
              <>
                <PortalTab to="/app" icon={<Utensils className="w-4 h-4" />} label="Browse Food" />
                <PortalTab to="/orders" icon={<Clock className="w-4 h-4" />} label="My Orders" />
              </>
            )}
            {user?.role === "RESTAURANT_OWNER" && (
              <>
                <PortalTab to="/restaurant/orders" icon={<Clock className="w-4 h-4" />} label="Kitchen" />
                <PortalTab to="/restaurant/menu" icon={<Store className="w-4 h-4" />} label="Menu" />
              </>
            )}
            {user?.role === "DELIVERY_PARTNER" && (
              <>
                <PortalTab to="/rider/jobs" icon={<Bike className="w-4 h-4" />} label="Available Jobs" />
                <PortalTab to="/rider/active" icon={<MapPin className="w-4 h-4" />} label="Active Delivery" />
              </>
            )}
            {user?.role === "ADMIN" && (
              <PortalTab to="/admin/overview" icon={<ShieldCheck className="w-4 h-4" />} label="Admin Console" />
            )}

            <button
              onClick={logout}
              className="ml-auto min-h-[48px] px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </nav>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 pb-28">
        <Routes>
          <Route path="/" element={<Navigate to={ROLE_HOME[user.role] || "/app"} replace />} />
          {user?.role === "CUSTOMER" && (
            <>
              <Route path="/app" element={<CustomerPortal />} />
              <Route path="/orders" element={<CustomerOrders />} />
            </>
          )}
          {user?.role === "RESTAURANT_OWNER" && (
            <>
              <Route path="/restaurant/orders" element={<RestaurantPortal />} />
              <Route path="/restaurant/menu" element={<RestaurantMenu />} />
            </>
          )}
          {user?.role === "DELIVERY_PARTNER" && (
            <>
              <Route path="/rider/jobs" element={<DeliveryPartnerPortal />} />
              <Route path="/rider/active" element={<ActiveDelivery />} />
            </>
          )}
          {user?.role === "ADMIN" && <Route path="/admin/overview" element={<AdminPortal />} />}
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
          isActive ? "bg-orange-600 text-white shadow" : "bg-slate-800 text-slate-200 hover:bg-slate-700"
        }`
      }
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  );
}

function money(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(value || 0));
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : "—";
}

function StatusBadge({ status }) {
  const styles = {
    DELIVERED: "bg-emerald-100 text-emerald-800",
    PAID: "bg-blue-100 text-blue-800",
    READY: "bg-cyan-100 text-cyan-800",
    CANCELLED: "bg-red-100 text-red-800",
    SEARCHING_DRIVER: "bg-amber-100 text-amber-800",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${styles[status] || "bg-slate-100 text-slate-700"}`}>
      {String(status || "UNKNOWN").replaceAll("_", " ")}
    </span>
  );
}

function nextOrderStatuses(status) {
  const next = {
    PLACED: ["ACCEPTED"],
    PAYMENT_PENDING: ["ACCEPTED"],
    PAID: ["ACCEPTED"],
    ACCEPTED: ["PREPARING"],
    PREPARING: ["READY"],
  };
  return [...(next[status] || []), ...(["DELIVERED", "CANCELLED"].includes(status) ? [] : ["CANCELLED"])];
}

function CustomerPortal() {
  const { user, api } = useAuth();
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRest, setSelectedRest] = useState(null);
  const [menu, setMenu] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [cart, setCart] = useState([]);
  const [vegOnly, setVegOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [coupon, setCoupon] = useState("");
  const [quote, setQuote] = useState(null);
  const [instructions, setInstructions] = useState("");
  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [addressForm, setAddressForm] = useState({ label: "Home", fullAddress: "", pincode: "" });
  const [loading, setLoading] = useState(true);
  const [menuLoading, setMenuLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      api("/api/restaurants"),
      api(`/api/addresses/${user.userId}`),
    ]).then(([restaurantData, addressData]) => {
      if (!active) return;
      setRestaurants(restaurantData);
      setSelectedRest(restaurantData[0] || null);
      setAddresses(addressData);
      setSelectedAddressId(addressData[0]?.addrId || "");
    }).catch((requestError) => {
      if (active) setError(requestError.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [api, user.userId]);

  useEffect(() => {
    if (!selectedRest) {
      setMenu([]);
      return;
    }
    let active = true;
    setMenuLoading(true);
    api(`/api/menus/${selectedRest.restId}`)
      .then((items) => { if (active) setMenu(items); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setMenuLoading(false); });
    return () => { active = false; };
  }, [api, selectedRest?.restId]);

  const addToCart = (item) => {
    setQuote(null);
    setCart((previous) => {
      const existing = previous.find((entry) => entry.itemId === item.id);
      if (existing) {
        return previous.map((entry) => entry.itemId === item.id ? { ...entry, qty: entry.qty + 1 } : entry);
      }
      return [...previous, { itemId: item.id, itemName: item.name, price: Number(item.price), qty: 1 }];
    });
  };

  const updateQty = (itemId, change) => {
    setQuote(null);
    setCart((previous) => previous
      .map((entry) => entry.itemId === itemId ? { ...entry, qty: entry.qty + change } : entry)
      .filter((entry) => entry.qty > 0));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const packaging = Number(quote?.packagingFee ?? (subtotal * 0.04));
  const delivery = Number(quote?.deliveryFee ?? (subtotal ? 26 : 0));
  const platform = Number(quote?.platformFee ?? (subtotal ? 6 : 0));
  const tax = Number(quote?.taxAmount ?? (subtotal * 0.05));
  const discount = Number(quote?.discountAmount || 0);
  const total = Number(quote?.totalAmount ?? Math.max(0, subtotal + packaging + delivery + platform + tax));
  const visibleMenu = menu.filter((item) => item.inStock !== false
    && (!vegOnly || item.isVeg)
    && `${item.name} ${item.description || ""} ${item.category || ""}`.toLowerCase().includes(search.toLowerCase()));

  const applyCoupon = async () => {
    if (!subtotal) {
      setError("Add items to your cart before applying a promo code.");
      return;
    }
    try {
      setError("");
      setNotice("");
      const pricing = await api("/api/coupons/preview", {
        method: "POST",
        body: JSON.stringify({ itemSubtotal: subtotal, distanceKm: 3.2, couponCode: coupon.trim() || null }),
      });
      setQuote(pricing);
      setNotice(Number(pricing.discountAmount) > 0 ? "Promo code applied." : "No discount was applied. Check the code or continue without one.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const addAddress = async (event) => {
    event.preventDefault();
    try {
      setError("");
      const created = await api("/api/addresses", {
        method: "POST",
        body: JSON.stringify({
          ...addressForm,
          userId: user.userId,
          lat: 18.6761,
          lng: 73.8921,
        }),
      });
      setAddresses((previous) => [...previous, created]);
      setSelectedAddressId(created.addrId);
      setAddressForm({ label: "Home", fullAddress: "", pincode: "" });
      setAddressFormOpen(false);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const placeOrder = async () => {
    if (!selectedRest || !selectedAddressId || !cart.length) {
      setError("Choose a restaurant, delivery address, and at least one item.");
      return;
    }
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const order = await api("/api/orders", {
        method: "POST",
        headers: { "Idempotency-Key": crypto.randomUUID() },
        body: JSON.stringify({
          custId: user.userId,
          restId: selectedRest.restId,
          addrId: selectedAddressId,
          couponCode: coupon.trim() || null,
          deliveryInstructions: instructions,
          items: cart,
        }),
      });
      await api("/api/payments/confirm", {
        method: "POST",
        body: JSON.stringify({
          orderId: order.orderId,
          gateway: "RAZORPAY",
          method: "UPI",
          amount: order.totalAmt,
        }),
      });
      setCart([]);
      setQuote(null);
      setNotice(`Order placed and demo payment approved. Order ${order.orderId.slice(0, 8)} is now being processed.`);
      navigate("/orders");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="rounded-2xl bg-white p-6 text-slate-600">Loading restaurants and delivery addresses…</p>;

  return (
    <div className="space-y-6">
      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
      {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</div>}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Find your next meal</h2>
            <p className="text-sm text-slate-600">Restaurants and menus are loaded from the live catalog.</p>
          </div>
          <label className="flex items-center gap-2 rounded-lg border border-slate-300 px-3">
            <Search className="h-4 w-4 text-slate-500" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} className="min-h-10 outline-none" placeholder="Search menu" />
          </label>
        </div>
        {restaurants.length === 0 ? (
          <p className="text-slate-500">There are no verified, open restaurants yet.</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {restaurants.map((restaurant) => (
              <button key={restaurant.restId} onClick={() => { setSelectedRest(restaurant); setCart([]); setQuote(null); }}
                className={`min-h-16 rounded-xl border px-4 py-2 text-left ${selectedRest?.restId === restaurant.restId ? "border-orange-600 bg-orange-50" : "border-slate-200 hover:border-slate-400"}`}>
                <span className="block font-bold">{restaurant.name}</span>
                <span className="flex items-center gap-1 text-xs text-slate-600">
                  <Star className="h-3 w-3 fill-current" /> {restaurant.avgRating} · {restaurant.prepTimeMins} min · {restaurant.cuisine}
                </span>
              </button>
            ))}
          </div>
        )}
        <button onClick={() => setVegOnly((value) => !value)} className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 font-semibold ${vegOnly ? "border-emerald-700 bg-emerald-50 text-emerald-900" : "border-slate-300"}`}>
          <VegIndicator isVeg />
          {vegOnly ? "Showing vegetarian only" : "Pure veg filter"}
        </button>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="space-y-4 lg:col-span-2">
          <h2 className="text-xl font-bold">{selectedRest?.name || "Menu"}</h2>
          {menuLoading ? <p className="text-slate-600">Loading menu…</p> : visibleMenu.length === 0 ? (
            <p className="rounded-xl bg-white p-5 text-slate-500">No available items match your search.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {visibleMenu.map((item) => (
                <article key={item.id} className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  {item.imageUrl && <img src={item.imageUrl} alt="" className="h-40 w-full object-cover" loading="lazy" />}
                  <div className="p-4">
                    <div className="mb-2 flex items-center gap-2"><VegIndicator isVeg={item.isVeg} /><span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{item.category || "Menu"}</span></div>
                    <h3 className="font-bold">{item.name}</h3>
                    <p className="mt-1 text-sm text-slate-600">{item.description}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
                    <span className="text-lg font-extrabold">{money(item.price)}</span>
                    <button onClick={() => addToCart(item)} className="min-h-11 rounded-xl bg-orange-600 px-4 font-bold text-white hover:bg-orange-700">Add to cart</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold"><ShoppingBag className="h-5 w-5 text-orange-600" /> Cart and checkout</h2>
            {cart.length === 0 ? <p className="text-sm text-slate-500">Your cart is empty.</p> : (
              <ul className="divide-y divide-slate-100">
                {cart.map((item) => (
                  <li key={item.itemId} className="flex items-center justify-between gap-2 py-2">
                    <div><p className="text-sm font-semibold">{item.itemName}</p><p className="text-xs text-slate-500">{money(item.price)} each</p></div>
                    <div className="flex items-center gap-2">
                      <button aria-label={`Remove one ${item.itemName}`} onClick={() => updateQty(item.itemId, -1)} className="h-8 w-8 rounded border">−</button>
                      <span>{item.qty}</span>
                      <button aria-label={`Add one ${item.itemName}`} onClick={() => updateQty(item.itemId, 1)} className="h-8 w-8 rounded border">+</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <label className="block text-sm font-semibold">Delivery address
              <select value={selectedAddressId} onChange={(event) => setSelectedAddressId(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal">
                {addresses.map((address) => <option key={address.addrId} value={address.addrId}>{address.label}: {address.fullAddress}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => setAddressFormOpen((value) => !value)} className="text-sm font-semibold text-orange-700">{addressFormOpen ? "Close address form" : "Add a delivery address"}</button>
            {addressFormOpen && (
              <form onSubmit={addAddress} className="space-y-2 rounded-lg bg-slate-50 p-3">
                <input required value={addressForm.label} onChange={(event) => setAddressForm({ ...addressForm, label: event.target.value })} placeholder="Label (Home, Work)" className="min-h-10 w-full rounded border px-3" />
                <input required value={addressForm.fullAddress} onChange={(event) => setAddressForm({ ...addressForm, fullAddress: event.target.value })} placeholder="Street address" className="min-h-10 w-full rounded border px-3" />
                <input required value={addressForm.pincode} onChange={(event) => setAddressForm({ ...addressForm, pincode: event.target.value })} placeholder="Pincode" className="min-h-10 w-full rounded border px-3" />
                <button className="min-h-10 rounded-lg bg-slate-900 px-4 text-white">Save address</button>
              </form>
            )}
            <input value={coupon} onChange={(event) => { setCoupon(event.target.value); setQuote(null); }} placeholder="Promo code (MITAOE20, FIRST50, ALANDI10, PUNE25)" className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm" />
            <button onClick={applyCoupon} disabled={!subtotal} className="min-h-10 rounded-lg border border-orange-600 px-3 text-sm font-semibold text-orange-700 disabled:opacity-50">Apply promo</button>
            <textarea value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="Delivery instructions" className="min-h-20 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <dl className="space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
              <div className="flex justify-between text-slate-600"><dt>Packaging</dt><dd>{money(packaging)}</dd></div>
              <div className="flex justify-between text-slate-600"><dt>Delivery</dt><dd>{money(delivery)}</dd></div>
              <div className="flex justify-between text-slate-600"><dt>Platform fee</dt><dd>{money(platform)}</dd></div>
              <div className="flex justify-between text-slate-600"><dt>GST</dt><dd>{money(tax)}</dd></div>
              {discount > 0 && <div className="flex justify-between font-semibold text-emerald-700"><dt>Discount</dt><dd>−{money(discount)}</dd></div>}
              <div className="flex justify-between border-t border-slate-300 pt-2 font-bold"><dt>Total</dt><dd>{money(total)}</dd></div>
            </dl>
            <p className="text-xs text-slate-500">Demo checkout uses a simulated UPI payment. Do not enter real payment details.</p>
            <button onClick={placeOrder} disabled={!cart.length || !selectedAddressId || submitting} className="min-h-12 w-full rounded-lg bg-emerald-700 font-bold text-white hover:bg-emerald-800 disabled:bg-slate-300">
              {submitting ? "Placing order…" : `Place order · ${money(total)}`}
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}

function CustomerOrders() {
  const { user, api } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setOrders(await api(`/api/orders?custId=${user.userId}`));
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [api, user.userId]);

  useEffect(() => { refresh(); }, [refresh]);

  const cancelOrder = async (orderId) => {
    try {
      await api(`/api/orders/${orderId}/cancel`, { method: "POST" });
      setNotice("Order cancelled.");
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <div><h2 className="text-xl font-bold">Your orders</h2><p className="text-sm text-slate-600">Track current and previous orders.</p></div>
        <button onClick={refresh} className="inline-flex min-h-10 items-center gap-2 rounded-lg border px-3"><RefreshCw className="h-4 w-4" /> Refresh</button>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      {loading ? <p>Loading orders…</p> : orders.length === 0 ? <p className="rounded-lg bg-slate-50 p-4 text-slate-600">No orders yet. Browse restaurants to place your first order.</p> : (
        <div className="space-y-3">
          {orders.map((order) => (
            <article key={order.orderId} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><p className="font-bold">Order #{order.orderId.slice(0, 8)}</p><p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p></div>
                <StatusBadge status={order.status} />
              </div>
              <ul className="my-3 list-inside list-disc text-sm text-slate-700">
                {(order.items || []).map((item) => <li key={item.orderItemId}>{item.qty} × {item.itemName} — {money(item.priceSnapshot)}</li>)}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                <span className="font-bold">Total {money(order.totalAmt)}</span>
                {order.status === "PLACED" && (
                  <button onClick={() => cancelOrder(order.orderId)} className="min-h-10 rounded-lg border border-red-300 px-3 text-sm font-semibold text-red-700">Cancel order</button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function RestaurantPortal() {
  const { user, api } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const restaurants = await api("/api/restaurants");
      const ownedRestaurants = restaurants.filter((restaurant) => restaurant.ownerId === user.userId);
      const restaurantOrders = await Promise.all(ownedRestaurants.map((restaurant) => api(`/api/orders?restId=${restaurant.restId}`)));
      setOrders(restaurantOrders.flat().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [api, user.userId]);

  useEffect(() => { refresh(); }, [refresh]);

  const updateStatus = async (orderId, status) => {
    try {
      await api(`/api/orders/${orderId}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Kitchen orders</h2><p className="text-sm text-slate-600">Accept orders and update preparation status.</p></div>
        <button onClick={refresh} className="inline-flex min-h-10 items-center gap-2 rounded-lg border px-3"><RefreshCw className="h-4 w-4" /> Refresh</button>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {loading ? <p>Loading kitchen queue…</p> : orders.length === 0 ? <p className="rounded-lg bg-slate-50 p-4 text-slate-600">No orders for your restaurants right now.</p> : (
        <div className="grid gap-4 md:grid-cols-2">
          {orders.map((order) => (
            <article key={order.orderId} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-3"><div><h3 className="font-bold">Order #{order.orderId.slice(0, 8)}</h3><p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p></div><StatusBadge status={order.status} /></div>
              <p className="mt-2 text-sm">Customer {order.custId}</p>
              <ul className="my-3 list-inside list-disc text-sm">{(order.items || []).map((item) => <li key={item.orderItemId}>{item.qty} × {item.itemName}</li>)}</ul>
              <div className="flex items-center justify-between border-t pt-3"><strong>{money(order.totalAmt)}</strong>
                <div className="flex gap-2">
                  {nextOrderStatuses(order.status).map((status) => <button key={status} onClick={() => updateStatus(order.orderId, status)} className={`min-h-9 rounded-lg px-3 text-xs font-bold ${status === "CANCELLED" ? "border border-red-300 text-red-700" : "bg-orange-600 text-white"}`}>{status === "CANCELLED" ? "Reject" : status}</button>)}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function RestaurantMenu() {
  const { user, api } = useAuth();
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRest, setSelectedRest] = useState("");
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: "", description: "", category: "Main Course", price: "", isVeg: true });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadRestaurants = useCallback(async () => {
    try {
      const data = await api("/api/restaurants");
      setRestaurants(data);
      setSelectedRest((current) => current || data[0]?.restId || "");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [api]);

  const loadMenu = useCallback(async () => {
    if (!selectedRest) return;
    try {
      setItems(await api(`/api/menus/${selectedRest}`));
    } catch (requestError) {
      setError(requestError.message);
    }
  }, [api, selectedRest]);

  useEffect(() => { loadRestaurants(); }, [loadRestaurants]);
  useEffect(() => { loadMenu(); }, [loadMenu]);

  const addItem = async (event) => {
    event.preventDefault();
    try {
      setError("");
      await api("/api/menus", {
        method: "POST",
        body: JSON.stringify({ ...form, price: Number(form.price), restId: selectedRest, inStock: true }),
      });
      setForm({ name: "", description: "", category: "Main Course", price: "", isVeg: true });
      await loadMenu();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const setStock = async (item, inStock) => {
    try {
      await api(`/api/menus/${item.id}/stock`, { method: "PATCH", body: JSON.stringify({ inStock }) });
      await loadMenu();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  if (loading) return <p className="rounded-xl bg-white p-5">Loading restaurants…</p>;

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-bold">Menu management</h2><p className="text-sm text-slate-600">Add items and mark sold-out dishes unavailable.</p></div>
          <select value={selectedRest} onChange={(event) => setSelectedRest(event.target.value)} className="min-h-11 rounded-lg border px-3">
            {restaurants.map((restaurant) => <option key={restaurant.restId} value={restaurant.restId}>{restaurant.name}</option>)}
          </select>
        </div>
      </section>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {!restaurants.length ? <p className="rounded-xl bg-white p-5">No restaurant is assigned to this account.</p> : (
        <>
          <form onSubmit={addItem} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-2">
            <h3 className="font-bold md:col-span-2">Add a menu item</h3>
            <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Item name" className="min-h-11 rounded-lg border px-3" />
            <input required type="number" min="1" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="Price (₹)" className="min-h-11 rounded-lg border px-3" />
            <input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} placeholder="Category" className="min-h-11 rounded-lg border px-3" />
            <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={form.isVeg} onChange={(event) => setForm({ ...form, isVeg: event.target.checked })} /> Vegetarian</label>
            <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Description" className="min-h-20 rounded-lg border px-3 py-2 md:col-span-2" />
            <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 font-bold text-white md:col-span-2"><Plus className="h-4 w-4" /> Add menu item</button>
          </form>
          <section className="space-y-3">
            {items.length === 0 ? <p className="rounded-xl bg-white p-5">No menu items yet.</p> : items.map((item) => (
              <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-3"><VegIndicator isVeg={item.isVeg} /><div><p className="font-bold">{item.name}</p><p className="text-sm text-slate-600">{item.category} · {money(item.price)}</p></div></div>
                <button onClick={() => setStock(item, item.inStock === false)} className={`min-h-10 rounded-lg px-3 text-sm font-semibold ${item.inStock === false ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>
                  {item.inStock === false ? "Mark available" : "Mark sold out"}
                </button>
              </article>
            ))}
          </section>
        </>
      )}
    </div>
  );
}

function DeliveryPartnerPortal() {
  const { user, api } = useAuth();
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setDeliveries(await api("/api/deliveries/available"));
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => { refresh(); }, [refresh]);

  const claim = async (orderId) => {
    try {
      await api(`/api/deliveries/${orderId}/claim`, { method: "POST", body: JSON.stringify({ partnerId: user.userId }) });
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Available delivery jobs</h2><p className="text-sm text-slate-600">Claim a ready order to begin delivery.</p></div>
        <button onClick={refresh} className="inline-flex min-h-10 items-center gap-2 rounded-lg border px-3"><RefreshCw className="h-4 w-4" /> Refresh</button>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {loading ? <p>Loading jobs…</p> : deliveries.length === 0 ? <p className="rounded-lg bg-slate-50 p-4 text-slate-600">No ready deliveries available.</p> : (
        <div className="grid gap-4 md:grid-cols-2">
          {deliveries.map((delivery) => (
            <article key={delivery.delivId} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between"><h3 className="font-bold">Order #{delivery.orderId.slice(0, 8)}</h3><StatusBadge status={delivery.status} /></div>
              <p className="mt-3 text-sm text-slate-600">Pickup: {delivery.pickupLat}, {delivery.pickupLng}</p>
              <p className="text-sm text-slate-600">Drop-off: {delivery.dropLat}, {delivery.dropLng}</p>
              <button onClick={() => claim(delivery.orderId)} className="mt-4 min-h-11 w-full rounded-lg bg-orange-600 font-bold text-white">Accept delivery</button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function ActiveDelivery() {
  const { user, api } = useAuth();
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api(`/api/deliveries/partner/${user.userId}`);
      setDeliveries(data.filter((delivery) => delivery.status !== "DELIVERED" && delivery.status !== "CANCELLED"));
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [api, user.userId]);

  useEffect(() => { refresh(); }, [refresh]);

  const updateLocation = async (delivery) => {
    if (!navigator.geolocation) {
      setError("Location access is not available in this browser.");
      return;
    }
    try {
      const position = await new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 }));
      await api("/api/deliveries/gps", {
        method: "POST",
        body: JSON.stringify({
          orderId: delivery.orderId,
          partnerId: user.userId,
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }),
      });
      setNotice("Your latest location and delivery ETA were updated.");
      await refresh();
    } catch (requestError) {
      setError(requestError.message || "Could not read your current location.");
    }
  };

  const complete = async (orderId) => {
    try {
      await api(`/api/deliveries/${orderId}/complete`, { method: "POST" });
      setNotice("Delivery marked complete.");
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Active deliveries</h2><p className="text-sm text-slate-600">Share location updates and complete delivered orders.</p></div>
        <button onClick={refresh} className="inline-flex min-h-10 items-center gap-2 rounded-lg border px-3"><RefreshCw className="h-4 w-4" /> Refresh</button>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      {loading ? <p>Loading deliveries…</p> : deliveries.length === 0 ? <p className="rounded-lg bg-slate-50 p-4 text-slate-600">You have no active deliveries. Check Available Jobs for ready orders.</p> : (
        <div className="grid gap-4 md:grid-cols-2">
          {deliveries.map((delivery) => (
            <article key={delivery.delivId} className="space-y-3 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between"><h3 className="font-bold">Order #{delivery.orderId.slice(0, 8)}</h3><StatusBadge status={delivery.status} /></div>
              <p className="text-sm text-slate-600">ETA: {delivery.etaMins} min</p>
              <p className="text-sm text-slate-600">Destination: {delivery.dropLat}, {delivery.dropLng}</p>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => updateLocation(delivery)} className="inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Navigation className="h-4 w-4" /> Update location</button>
                <button onClick={() => complete(delivery.orderId)} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-3 text-sm font-bold text-white"><PackageCheck className="h-4 w-4" /> Complete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function AdminPortal() {
  const { api } = useAuth();
  const [dashboard, setDashboard] = useState({ users: [], restaurants: [], orders: [], deliveries: [], notifications: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [users, restaurants, orders, deliveries, notifications] = await Promise.all([
        api("/api/users"),
        api("/api/restaurants"),
        api("/api/orders"),
        api("/api/deliveries/available"),
        api("/api/notifications"),
      ]);
      setDashboard({ users, restaurants, orders, deliveries, notifications });
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => { refresh(); }, [refresh]);

  const verifyRestaurant = async (restId) => {
    try {
      await api(`/api/restaurants/${restId}/verify`, { method: "PATCH" });
      setNotice("Restaurant verification updated.");
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const changeOrderStatus = async (orderId, status) => {
    try {
      await api(`/api/orders/${orderId}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      setNotice(`Order status updated to ${status}.`);
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const revenue = dashboard.orders
    .filter((order) => order.status !== "CANCELLED")
    .reduce((sum, order) => sum + Number(order.totalAmt || 0), 0);
  const pendingVerification = dashboard.restaurants.filter((restaurant) => !restaurant.fssaiVerified).length;
  const activeOrders = dashboard.orders.filter((order) => !["DELIVERED", "CANCELLED"].includes(order.status)).length;

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-sm font-bold uppercase tracking-wide text-orange-700">Platform operations</p><h2 className="text-2xl font-extrabold">Admin console</h2><p className="text-sm text-slate-600">Review live accounts, orders, restaurants, and delivery activity.</p></div>
        <button onClick={refresh} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 font-semibold"><RefreshCw className="h-4 w-4" /> Refresh data</button>
      </section>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      {loading ? <p className="rounded-xl bg-white p-5">Loading platform data…</p> : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {[
              ["Accounts", dashboard.users.length],
              ["Restaurants", dashboard.restaurants.length],
              ["Needs verification", pendingVerification],
              ["Active orders", activeOrders],
              ["Order value", money(revenue)],
            ].map(([label, value]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-600">{label}</p><p className="mt-2 text-2xl font-extrabold">{value}</p></article>)}
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 p-5"><h3 className="text-lg font-bold">Restaurant verification</h3><p className="text-sm text-slate-600">Only verified, open restaurants appear in the customer catalog.</p></div>
            <div className="divide-y divide-slate-100">
              {dashboard.restaurants.map((restaurant) => (
                <div key={restaurant.restId} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div><p className="font-bold">{restaurant.name}</p><p className="text-sm text-slate-600">{restaurant.cuisine} · owner {restaurant.ownerId}</p></div>
                  <div className="flex items-center gap-3"><StatusBadge status={restaurant.fssaiVerified ? "VERIFIED" : "PENDING"} />
                    {!restaurant.fssaiVerified && <button onClick={() => verifyRestaurant(restaurant.restId)} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-3 text-sm font-bold text-white"><Check className="h-4 w-4" /> Verify</button>}
                  </div>
                </div>
              ))}
              {dashboard.restaurants.length === 0 && <p className="p-4 text-slate-500">No restaurants found.</p>}
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 p-5"><h3 className="text-lg font-bold">Order management</h3><p className="text-sm text-slate-600">Current order value excludes cancelled orders.</p></div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-600"><tr><th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">Created</th><th className="p-3">Status</th><th className="p-3">Total</th><th className="p-3">Actions</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {dashboard.orders.map((order) => (
                    <tr key={order.orderId}>
                      <td className="p-3 font-semibold">#{order.orderId.slice(0, 8)}</td>
                      <td className="p-3">{order.custId}</td>
                      <td className="p-3">{formatDate(order.createdAt)}</td>
                      <td className="p-3"><StatusBadge status={order.status} /></td>
                      <td className="p-3 font-semibold">{money(order.totalAmt)}</td>
                      <td className="p-3"><div className="flex flex-wrap gap-2">{nextOrderStatuses(order.status).map((status) => <button key={status} onClick={() => changeOrderStatus(order.orderId, status)} className={`min-h-9 rounded px-2 text-xs font-bold ${status === "CANCELLED" ? "border border-red-300 text-red-700" : "bg-slate-900 text-white"}`}>{status === "CANCELLED" ? "Cancel" : status}</button>)}</div></td>
                    </tr>
                  ))}
                  {dashboard.orders.length === 0 && <tr><td className="p-4 text-slate-500" colSpan="6">No orders have been placed yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <article className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-lg font-bold">Delivery queue</h3><p className="text-sm text-slate-600">{dashboard.deliveries.length} jobs waiting for a delivery partner.</p>
              <ul className="mt-3 divide-y">{dashboard.deliveries.slice(0, 5).map((delivery) => <li key={delivery.delivId} className="flex justify-between py-2 text-sm"><span>Order #{delivery.orderId.slice(0, 8)}</span><StatusBadge status={delivery.status} /></li>)}</ul>
              {dashboard.deliveries.length === 0 && <p className="mt-3 text-sm text-slate-500">No unassigned deliveries.</p>}
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-lg font-bold">Recent system activity</h3>
              <ul className="mt-3 divide-y">{dashboard.notifications.slice(0, 5).map((event, index) => <li key={event.eventId || `${event.orderId}-${index}`} className="py-2 text-sm"><p className="font-semibold">{event.message || event.status}</p><p className="text-xs text-slate-500">Order {event.orderId} · {formatDate(event.occurredAt)}</p></li>)}</ul>
              {dashboard.notifications.length === 0 && <p className="mt-3 text-sm text-slate-500">No recent events.</p>}
            </article>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 p-5"><h3 className="text-lg font-bold">Registered accounts</h3><p className="text-sm text-slate-600">Password hashes are never returned by the admin API.</p></div>
            <div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-600"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Phone</th><th className="p-3">Role</th></tr></thead>
              <tbody className="divide-y divide-slate-100">{dashboard.users.map((account) => <tr key={account.userId}><td className="p-3 font-semibold">{account.name}</td><td className="p-3">{account.email}</td><td className="p-3">{account.phone}</td><td className="p-3">{account.role}</td></tr>)}</tbody>
            </table></div>
          </section>
        </>
      )}
    </div>
  );
}
