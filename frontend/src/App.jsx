import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import "./App.css";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminOrders from "./pages/AdminOrders";
import Profile from "./pages/Profile";
import ChangePassword from "./pages/ChangePassword";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import EditProduct from "./pages/EditProduct";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Contact from "./pages/Contact";
import Offers from "./pages/Offers";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";
import MyOrders from "./pages/MyOrders";
import TrackOrder from "./pages/TrackOrder";

function normalizeRole(rawRole) {
    const cleaned = String(rawRole || "").trim().toLowerCase();
    if (cleaned === "admin" || cleaned === "administrator") return "admin";
    if (!cleaned) return "";
    return "customer";
}

function readAuthState() {
    const token = localStorage.getItem("token");
    if (!token) {
        return { isAuthenticated: false, user: null };
    }
    let parsed = null;
    try {
        parsed = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        parsed = null;
    }
    if (!parsed) {
        return { isAuthenticated: false, user: null };
    }
    const role = normalizeRole(parsed.role) || "customer";
    return {
        isAuthenticated: true,
        user: { ...parsed, role }
    };
}

function AppShell() {
    const navigate = useNavigate();
    const location = useLocation();
    const [authState, setAuthState] = useState(readAuthState);

    useEffect(() => {
        const syncAuth = () => setAuthState(readAuthState());
        syncAuth();
        window.addEventListener("auth-change", syncAuth);
        return () => window.removeEventListener("auth-change", syncAuth);
    }, [location.pathname, location.search]);
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setAuthState({ isAuthenticated: false, user: null });
        navigate("/login", { replace: true });
    };

    const isAuthPage =
        location.pathname === "/login" || location.pathname === "/register";
    const showSidebar = authState.isAuthenticated && !isAuthPage;

    return (
        <>
            {showSidebar && (
                <Sidebar user={authState.user} onLogout={handleLogout} />
            )}

            <Navbar
                user={authState.isAuthenticated ? authState.user : null}
                onLogout={handleLogout}
                withSidebar={showSidebar}
            />

            <main className={showSidebar ? "app-main with-sidebar" : "app-main"}>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/products/:id" element={<ProductDetails />} />
                    <Route path="/contact" element={<Contact />} />

                    {/* Shared Authenticated Routes (Admin & Customer) */}
                    <Route element={<ProtectedRoute allowedRoles={["customer", "admin"]} />}>
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/change-password" element={<ChangePassword />} />
                    </Route>

                    {/* Admin-Only Routes */}
                    <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="/admin/orders" element={<AdminOrders />} />
                        <Route path="/edit-product/:id" element={<EditProduct />} />
                    </Route>

                    {/* Customer-Only Routes */}
                    <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/wishlist" element={<Wishlist />} />
                        <Route path="/cart" element={<Cart />} />
                        <Route path="/offers" element={<Offers />} />
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/order-confirmation" element={<OrderConfirmation />} />
                        <Route path="/orders" element={<MyOrders />} />
                        <Route path="/track-order/:id" element={<TrackOrder />} />
                    </Route>
                </Routes>
            </main>
        </>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AppShell />
        </BrowserRouter>
    );
}

export default App;