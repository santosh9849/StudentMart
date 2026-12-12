import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import productAPI from "../productAPI";
import cartAPI from "../cartAPI";

function getInitials(name = "") {
    const parts = String(name || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    if (parts.length === 0) return "ST";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function Dashboard() {
    const [user, setUser] = useState(null);
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState({ items: [] });
    const [statusMessage, setStatusMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const loadCustomerDashboard = async () => {
            try {
                const [profileRes, productsRes, cartRes] = await Promise.all([
                    API.get("/profile"),
                    productAPI.get("/"),
                    cartAPI.get("/").catch(() => ({ data: { items: [] } }))
                ]);

                setUser(profileRes.data.user);
                setProducts(productsRes.data.products || []);
                setCart(cartRes.data || { items: [] });
            } catch {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                navigate("/login");
            } finally {
                setLoading(false);
            }
        };

        loadCustomerDashboard();
    }, [navigate]);

    const handleAddToCart = async (productId) => {
        setStatusMessage("");
        try {
            const response = await cartAPI.post("/add", { productId });
            setCart(response.data.cart || { items: [] });
            setStatusMessage("Added to your shopping cart!");
        } catch (error) {
            setStatusMessage(
                error.response?.data?.message || "Could not add item to cart."
            );
        }
    };

    if (loading || !user) {
        return <h2 className="loading">Loading Dashboard...</h2>;
    }

    const cartItems = (cart.items || []).filter((item) => item.product);
    const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const cartTotal = cartItems.reduce(
        (sum, item) => sum + (item.product?.price || 0) * item.quantity,
        0
    );

    const featuredProducts = products.slice(0, 4);

    const hubStyles = `
        .csh-page {
            max-width: 1240px;
            margin: 0 auto;
            padding: 18px 20px 48px;
            color: #111827;
            font-family: "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .csh-shell {
            background: #F8FAFC;
            border: 1px solid #E5E9F0;
            border-radius: 20px;
            padding: 26px 28px;
            box-shadow: 0 12px 32px rgba(15, 23, 42, 0.05);
        }
        .csh-header-top {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            flex-wrap: wrap;
            gap: 16px;
        }
        .csh-avatar {
            width: 34px;
            height: 34px;
            border-radius: 50%;
            background: #B9F3EA;
            color: #0B6B64;
            font-size: 12px;
            font-weight: 800;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            margin-top: 3px;
        }
        .csh-subnav {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 18px;
            margin-top: 16px;
            padding-top: 14px;
            border-top: 1px solid #E8EDF5;
        }
        .csh-subnav-btn {
            background: transparent;
            border: none;
            padding: 0;
            font-size: 12.5px;
            font-weight: 600;
            color: #374151;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            cursor: pointer;
        }
        .csh-subnav-btn:hover {
            color: #0B2A6B;
        }
        .csh-kpi-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 14px;
            margin-top: 22px;
        }
        .csh-kpi-card {
            background: #FFFFFF;
            border: 1px solid #E5E9F0;
            border-radius: 12px;
            padding: 15px 16px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            gap: 12px;
        }
        .csh-profile-strip {
            background: #F1F5FB;
            border: 1px solid #E2E8F2;
            border-radius: 12px;
            padding: 14px 18px;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
            gap: 14px;
            align-items: center;
        }
        .csh-featured-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(235px, 1fr));
            gap: 16px;
        }
        .csh-product-card {
            background: #FFFFFF;
            border: 1px solid #E5E9F0;
            border-radius: 14px;
            padding: 12px;
            display: flex;
            flex-direction: column;
            box-shadow: 0 4px 14px rgba(15, 23, 42, 0.03);
        }
        .csh-photo-box {
            background: linear-gradient(145deg, #EFE5D6 0%, #E4D5BF 100%);
            border-radius: 10px;
            height: 155px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 10px;
            margin-bottom: 12px;
        }
        @media (max-width: 640px) {
            .csh-shell { padding: 18px 16px; }
        }
    `;

    return (
        <div className="csh-page">
            <style>{hubStyles}</style>

            <div className="csh-shell">
                <div className="csh-header-top">
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                        <div className="csh-avatar">{getInitials(user.name)}</div>
                        <div>
                            <h1
                                style={{
                                    margin: 0,
                                    fontSize: "27px",
                                    fontWeight: 800,
                                    color: "#0F172A",
                                    letterSpacing: "-0.02em"
                                }}
                            >
                                Welcome, {user.name}!
                            </h1>
                            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748B" }}>
                                Your StudentMart shopping hub — browse study &amp; lifestyle essentials, manage your profile, and track your cart.
                            </p>
                        </div>
                    </div>

                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <button
                            type="button"
                            onClick={() => navigate("/products")}
                            style={{
                                background: "#0B2A6B",
                                color: "#FFFFFF",
                                border: "none",
                                borderRadius: "8px",
                                padding: "8px 14px",
                                fontSize: "12.5px",
                                fontWeight: 700,
                                cursor: "pointer"
                            }}
                        >
                            Browse Products
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate("/cart")}
                            style={{
                                background: "#FFFFFF",
                                color: "#1E293B",
                                border: "1px solid #DCE3EC",
                                borderRadius: "8px",
                                padding: "8px 14px",
                                fontSize: "12.5px",
                                fontWeight: 600,
                                cursor: "pointer"
                            }}
                        >
                            Shopping Cart ({totalQuantity})
                        </button>
                    </div>
                </div>

                <div className="csh-subnav">
                    <button
                        type="button"
                        className="csh-subnav-btn"
                        onClick={() => navigate("/orders")}
                    >
                        <span>My Orders</span>
                    </button>

                    <button
                        type="button"
                        className="csh-subnav-btn"
                        onClick={() => navigate("/profile")}
                    >
                        <span>Edit Profile</span>
                    </button>

                    <button
                        type="button"
                        className="csh-subnav-btn"
                        onClick={() => navigate("/change-password")}
                    >
                        <span>Change Password</span>
                    </button>
                </div>

                {statusMessage && (
                    <p
                        role="status"
                        style={{
                            margin: "14px 0 0",
                            padding: "10px 14px",
                            borderRadius: "10px",
                            background: "#D9F2EC",
                            color: "#0B6B64",
                            fontSize: "12.5px",
                            fontWeight: 700
                        }}
                    >
                        {statusMessage}
                    </p>
                )}

                <div className="csh-kpi-grid">
                    <div
                        className="csh-kpi-card"
                        onClick={() => navigate("/cart")}
                        style={{ cursor: "pointer" }}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "11.5px",
                                fontWeight: 600,
                                color: "#64748B"
                            }}
                        >
                            <span>Cart Summary</span>
                            <span style={{ color: "#0B2A6B" }}>Cart</span>
                        </div>
                        <div style={{ fontSize: "15.5px", fontWeight: 800, color: "#0F172A" }}>
                            {totalQuantity} item(s) — ₹{cartTotal}
                        </div>
                    </div>

                    <div
                        className="csh-kpi-card"
                        onClick={() => navigate("/products")}
                        style={{ cursor: "pointer" }}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "11.5px",
                                fontWeight: 600,
                                color: "#64748B"
                            }}
                        >
                            <span>Available Products</span>
                            <span style={{ color: "#0B6B64" }}>Catalog</span>
                        </div>
                        <div style={{ fontSize: "15.5px", fontWeight: 800, color: "#0F172A" }}>
                            {products.length} item(s)
                        </div>
                    </div>

                    <div className="csh-kpi-card">
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "11.5px",
                                fontWeight: 600,
                                color: "#64748B"
                            }}
                        >
                            <span>Email Address</span>
                            <span style={{ color: "#5C1700" }}>Account</span>
                        </div>
                        <div
                            style={{
                                fontSize: "13.5px",
                                fontWeight: 700,
                                color: "#0F172A",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap"
                            }}
                        >
                            {user.email}
                        </div>
                    </div>

                    <div
                        className="csh-kpi-card"
                        onClick={() => navigate("/profile")}
                        style={{ cursor: "pointer" }}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "11.5px",
                                fontWeight: 600,
                                color: "#64748B"
                            }}
                        >
                            <span>Delivery Address</span>
                            <span style={{ color: "#475569" }}>Location</span>
                        </div>
                        <div
                            style={{
                                fontSize: "12.5px",
                                fontWeight: user.address ? 700 : 600,
                                color: user.address ? "#0F172A" : "#64748B"
                            }}
                        >
                            {user.address || "Not provided"}
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: "24px" }}>
                    <h2
                        style={{
                            margin: "0 0 10px",
                            fontSize: "15px",
                            fontWeight: 700,
                            color: "#0F172A"
                        }}
                    >
                        Customer Profile Summary
                    </h2>

                    <div className="csh-profile-strip">
                        <div>
                            <div style={{ fontSize: "11px", color: "#64748B", fontWeight: 600 }}>
                                Full Name
                            </div>
                            <div style={{ fontSize: "13.5px", fontWeight: 700, color: "#0F172A", marginTop: "3px" }}>
                                {user.name}
                            </div>
                        </div>

                        <div>
                            <div style={{ fontSize: "11px", color: "#64748B", fontWeight: 600 }}>
                                Phone Number
                            </div>
                            <div style={{ fontSize: "13px", fontWeight: 600, color: "#1E293B", marginTop: "3px" }}>
                                {user.phone || "Not provided"}
                            </div>
                        </div>

                        <div>
                            <div style={{ fontSize: "11px", color: "#64748B", fontWeight: 600 }}>
                                Age
                            </div>
                            <div style={{ fontSize: "13px", fontWeight: 600, color: "#64748B", marginTop: "3px" }}>
                                {user.age || "Not provided"}
                            </div>
                        </div>

                        <div>
                            <div style={{ fontSize: "11px", color: "#64748B", fontWeight: 600 }}>
                                Account Role
                            </div>
                            <div style={{ marginTop: "4px" }}>
                                <span
                                    style={{
                                        display: "inline-block",
                                        padding: "2px 10px",
                                        borderRadius: "999px",
                                        background: "#B9F3EA",
                                        color: "#0B6B64",
                                        fontSize: "11px",
                                        fontWeight: 700,
                                        textTransform: "capitalize"
                                    }}
                                >
                                    {user.role || "customer"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: "24px" }}>
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "baseline",
                            flexWrap: "wrap",
                            gap: "8px",
                            marginBottom: "12px"
                        }}
                    >
                        <h2 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#0F172A" }}>
                            Featured Products
                        </h2>
                        <span style={{ fontSize: "11.5px", color: "#64748B" }}>
                            Showing {featuredProducts.length} featured item(s)
                        </span>
                    </div>

                    {featuredProducts.length === 0 ? (
                        <p>No featured products available right now.</p>
                    ) : (
                        <div className="csh-featured-grid">
                            {featuredProducts.map((product) => (
                                <div className="csh-product-card" key={product._id}>
                                    <div className="csh-photo-box">
                                        <img
                                            src={product.image || "https://placehold.co/300x200"}
                                            alt={product.name}
                                            style={{
                                                maxHeight: "100%",
                                                maxWidth: "100%",
                                                objectFit: "contain"
                                            }}
                                        />
                                    </div>

                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            gap: "8px",
                                            marginBottom: "8px"
                                        }}
                                    >
                                        <span
                                            style={{
                                                background: "#B9F3EA",
                                                color: "#0B6B64",
                                                fontSize: "10.5px",
                                                fontWeight: 700,
                                                padding: "3px 9px",
                                                borderRadius: "999px"
                                            }}
                                        >
                                            {product.category}
                                        </span>

                                        <span
                                            style={{
                                                fontSize: "13.5px",
                                                fontWeight: 800,
                                                color: "#0F172A"
                                            }}
                                        >
                                            ₹{product.price}
                                        </span>
                                    </div>

                                    <h3
                                        style={{
                                            margin: "0 0 4px",
                                            fontSize: "14.5px",
                                            fontWeight: 800,
                                            color: "#0F172A"
                                        }}
                                    >
                                        {product.name}
                                    </h3>

                                    <p
                                        style={{
                                            margin: "0 0 12px",
                                            fontSize: "11.5px",
                                            lineHeight: 1.45,
                                            color: "#64748B",
                                            flexGrow: 1
                                        }}
                                    >
                                        {product.description}
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => handleAddToCart(product._id)}
                                        style={{
                                            width: "100%",
                                            background: "#0B2A6B",
                                            color: "#FFFFFF",
                                            border: "none",
                                            borderRadius: "8px",
                                            padding: "8px 12px",
                                            fontSize: "12px",
                                            fontWeight: 700,
                                            cursor: "pointer"
                                        }}
                                    >
                                        Add to Cart
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => navigate(`/products/${product._id}`)}
                                        style={{
                                            width: "100%",
                                            background: "transparent",
                                            color: "#1E293B",
                                            border: "none",
                                            padding: "7px 8px 2px",
                                            fontSize: "11.5px",
                                            fontWeight: 600,
                                            cursor: "pointer"
                                        }}
                                    >
                                        View Details
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;