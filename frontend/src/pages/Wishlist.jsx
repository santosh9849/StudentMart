import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import wishlistAPI from "../wishlistAPI";
import cartAPI from "../cartAPI";
import productAPI from "../productAPI";

function Wishlist() {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [recommended, setRecommended] = useState([]);
    const [cartCount, setCartCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState("");

    const refreshCartCount = async () => {
        try {
            const res = await cartAPI.get("/");
            const items = res.data?.cart?.items || res.data?.items || [];
            const total = Array.isArray(items)
                ? items.reduce((sum, item) => sum + Number(item?.quantity || 1), 0)
                : 0;
            setCartCount(total);
        } catch {
            // Keep existing cart count if cart fetch is unavailable
        }
    };

    const fetchWishlistAndExtras = async (showSpinner = true) => {
        if (showSpinner) setLoading(true);
        try {
            const [wishRes, prodRes, cartRes] = await Promise.allSettled([
                wishlistAPI.get("/"),
                productAPI.get("/"),
                cartAPI.get("/")
            ]);

            const wishList =
                wishRes.status === "fulfilled"
                    ? wishRes.value.data?.products || wishRes.value.data?.wishlist || []
                    : [];
            const normalizedWish = Array.isArray(wishList) ? wishList : [];
            setProducts(normalizedWish);

            if (wishRes.status === "rejected") {
                setError(
                    wishRes.reason?.response?.data?.message || "Failed to load your wishlist."
                );
            }

            if (prodRes.status === "fulfilled") {
                const rawProds = prodRes.value.data;
                const allProds = Array.isArray(rawProds)
                    ? rawProds
                    : Array.isArray(rawProds?.products)
                    ? rawProds.products
                    : [];
                const wishIds = new Set(normalizedWish.map((p) => String(p?._id || p?.id || "")));
                const filteredRecs = allProds
                    .filter((p) => !wishIds.has(String(p?._id || p?.id || "")))
                    .slice(0, 4);
                setRecommended(filteredRecs.length > 0 ? filteredRecs : allProds.slice(0, 4));
            }

            if (cartRes.status === "fulfilled") {
                const items =
                    cartRes.value.data?.cart?.items ||
                    cartRes.value.data?.items ||
                    [];
                const total = Array.isArray(items)
                    ? items.reduce((sum, item) => sum + Number(item?.quantity || 1), 0)
                    : 0;
                setCartCount(total);
            }
        } finally {
            if (showSpinner) setLoading(false);
        }
    };

    useEffect(() => {
        fetchWishlistAndExtras(true);
    }, []);

    const handleToggleWishlist = async (productId) => {
        setBusyId(productId);
        setMessage("");
        setError("");
        try {
            const res = await wishlistAPI.post("/toggle", { productId });
            const updatedList = res.data?.products || res.data?.wishlist;
            if (Array.isArray(updatedList)) {
                setProducts(updatedList);
            } else {
                await fetchWishlistAndExtras(false);
            }
            setMessage(res.data?.message || "Wishlist updated.");
        } catch (err) {
            setError(
                err.response?.data?.message || "Could not update wishlist."
            );
        } finally {
            setBusyId("");
        }
    };

    const handleMoveToCart = async (productId) => {
        setBusyId(productId);
        setMessage("");
        setError("");
        try {
            await cartAPI.post("/add", { productId });
            await refreshCartCount();
            setMessage("Added to Shopping Cart!");
        } catch (err) {
            setError(
                err.response?.data?.message || "Could not add item to cart."
            );
        } finally {
            setBusyId("");
        }
    };

    const wishlistIds = new Set(products.map((p) => String(p?._id || p?.id || "")));

    const wishlistStyles = `
        .wl-page {
            max-width: 1240px;
            margin: 0 auto;
            padding: 18px 20px 48px;
            color: #111827;
            font-family: "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .wl-shell {
            background: #F8FAFC;
            border: 1px solid #E5E9F0;
            border-radius: 20px;
            padding: 26px 28px;
            box-shadow: 0 12px 32px rgba(15, 23, 42, 0.05);
        }
        .wl-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            flex-wrap: wrap;
            gap: 16px;
            margin-bottom: 20px;
        }
        .wl-badge {
            width: 30px;
            height: 30px;
            border-radius: 8px;
            background: #0B2A6B;
            color: #FFFFFF;
            font-size: 14px;
            font-weight: 800;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            margin-top: 3px;
        }
        .wl-count-pill {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 22px;
            height: 22px;
            padding: 0 6px;
            border-radius: 999px;
            background: #E6EEFC;
            color: #0B2A6B;
            font-size: 11.5px;
            font-weight: 800;
            margin-left: 8px;
            vertical-align: middle;
        }
        .wl-empty-card {
            background: #FFFFFF;
            border: 1px solid #E5E9F0;
            border-radius: 14px;
            padding: 40px 20px;
            text-align: center;
            margin-bottom: 24px;
        }
        .wl-bookmark-icon {
            width: 40px;
            height: 40px;
            border-radius: 10px;
            background: #EBF1FC;
            color: #0B2A6B;
            font-size: 16px;
            font-weight: 800;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 12px;
        }
        .wl-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(235px, 1fr));
            gap: 16px;
        }
        .wl-card {
            background: #FFFFFF;
            border: 1px solid #E5E9F0;
            border-radius: 14px;
            padding: 12px;
            display: flex;
            flex-direction: column;
            box-shadow: 0 4px 14px rgba(15, 23, 42, 0.03);
        }
        .wl-photo-box {
            background: linear-gradient(145deg, #EFE5D6 0%, #E4D5BF 100%);
            border-radius: 10px;
            height: 155px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 10px;
            margin-bottom: 12px;
            cursor: pointer;
        }
        @media (max-width: 640px) {
            .wl-shell { padding: 18px 16px; }
        }
    `;

    if (loading) {
        return <h2 className="loading">Loading Wishlist...</h2>;
    }

    return (
        <div className="wl-page">
            <style>{wishlistStyles}</style>

            <div className="wl-shell">
                <div className="wl-header">
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                        <div className="wl-badge">{"\u2665"}</div>
                        <div>
                            <h1
                                style={{
                                    margin: 0,
                                    fontSize: "26px",
                                    fontWeight: 800,
                                    color: "#0F172A",
                                    letterSpacing: "-0.02em"
                                }}
                            >
                                My Wishlist
                                <span className="wl-count-pill">{products.length}</span>
                            </h1>
                            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748B" }}>
                                Save your favorite student essentials and move them to your cart anytime.
                            </p>
                        </div>
                    </div>

                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <button
                            type="button"
                            onClick={() => navigate("/dashboard")}
                            style={{
                                background: "#FFFFFF",
                                color: "#1E293B",
                                border: "1px solid #DCE3EC",
                                borderRadius: "8px",
                                padding: "8px 13px",
                                fontSize: "12px",
                                fontWeight: 600,
                                cursor: "pointer"
                            }}
                        >
                            {"\u2190"} Shopping Hub
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate("/cart")}
                            style={{
                                background: "#FFFFFF",
                                color: "#1E293B",
                                border: "1px solid #DCE3EC",
                                borderRadius: "8px",
                                padding: "8px 13px",
                                fontSize: "12px",
                                fontWeight: 600,
                                cursor: "pointer"
                            }}
                        >
                            {"\u2630"} Shopping Cart ({cartCount})
                        </button>
                    </div>
                </div>

                {message && (
                    <p
                        className="success-message"
                        style={{
                            marginBottom: "14px",
                            padding: "10px 14px",
                            borderRadius: "10px",
                            background: "#D9F2EC",
                            color: "#0B6B64",
                            fontSize: "12.5px",
                            fontWeight: 700
                        }}
                    >
                        {message}
                    </p>
                )}
                {error && (
                    <p
                        className="error-message"
                        style={{
                            marginBottom: "14px",
                            padding: "10px 14px",
                            borderRadius: "10px",
                            background: "#FEE2E2",
                            color: "#B91C1C",
                            fontSize: "12.5px",
                            fontWeight: 700
                        }}
                    >
                        {error}
                    </p>
                )}

                {products.length === 0 ? (
                    <div className="wl-empty-card">
                        <div className="wl-bookmark-icon">{"\u25A2"}</div>
                        <h2 style={{ margin: "0 0 6px", fontSize: "16px", fontWeight: 800, color: "#0F172A" }}>
                            Your wishlist is empty.
                        </h2>
                        <p style={{ margin: "0 0 18px", fontSize: "12.5px", color: "#64748B" }}>
                            Browse products and save items you want to buy later.
                        </p>
                        <button
                            type="button"
                            onClick={() => navigate("/products")}
                            style={{
                                background: "#0B2A6B",
                                color: "#FFFFFF",
                                border: "none",
                                borderRadius: "8px",
                                padding: "9px 16px",
                                fontSize: "12px",
                                fontWeight: 700,
                                cursor: "pointer"
                            }}
                        >
                            {"\u25A2"} Browse Products
                        </button>
                    </div>
                ) : (
                    <div className="wl-grid" style={{ marginBottom: "26px" }}>
                        {products.map((product) => (
                            <div className="wl-card" key={product._id}>
                                <div
                                    className="wl-photo-box"
                                    onClick={() => navigate(`/products/${product._id}`)}
                                >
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
                                        marginBottom: "6px"
                                    }}
                                >
                                    <span
                                        style={{
                                            background: "#B9F3EA",
                                            color: "#0B6B64",
                                            fontSize: "10.5px",
                                            fontWeight: 700,
                                            padding: "2px 8px",
                                            borderRadius: "999px"
                                        }}
                                    >
                                        {product.category || "General"}
                                    </span>

                                    <span
                                        style={{
                                            fontSize: "13px",
                                            fontWeight: 800,
                                            color: "#0F172A"
                                        }}
                                    >
                                        ₹{Number(product.price || 0).toLocaleString("en-IN")}
                                    </span>
                                </div>

                                <h3
                                    onClick={() => navigate(`/products/${product._id}`)}
                                    style={{
                                        margin: "0 0 6px",
                                        fontSize: "14px",
                                        fontWeight: 800,
                                        color: "#0F172A",
                                        cursor: "pointer"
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
                                    disabled={busyId === product._id}
                                    onClick={() => handleMoveToCart(product._id)}
                                    style={{
                                        width: "100%",
                                        background: "#0B2A6B",
                                        color: "#FFFFFF",
                                        border: "none",
                                        borderRadius: "8px",
                                        padding: "8px 10px",
                                        fontSize: "12px",
                                        fontWeight: 700,
                                        cursor: "pointer",
                                        marginBottom: "6px"
                                    }}
                                >
                                    Add to Cart
                                </button>

                                <div style={{ display: "flex", gap: "6px" }}>
                                    <button
                                        type="button"
                                        onClick={() => navigate(`/products/${product._id}`)}
                                        style={{
                                            flex: 1,
                                            background: "#FFFFFF",
                                            color: "#1E293B",
                                            border: "1px solid #DCE3EC",
                                            borderRadius: "8px",
                                            padding: "7px 8px",
                                            fontSize: "11.5px",
                                            fontWeight: 600,
                                            cursor: "pointer"
                                        }}
                                    >
                                        View Details
                                    </button>

                                    <button
                                        type="button"
                                        disabled={busyId === product._id}
                                        onClick={() => handleToggleWishlist(product._id)}
                                        style={{
                                            background: "#FEE2E2",
                                            color: "#B91C1C",
                                            border: "1px solid #FECACA",
                                            borderRadius: "8px",
                                            padding: "7px 10px",
                                            fontSize: "11.5px",
                                            fontWeight: 700,
                                            cursor: "pointer"
                                        }}
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Recommended Student Essentials */}
                <div>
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
                            Recommended Student Essentials
                        </h2>
                        <span style={{ fontSize: "11.5px", color: "#64748B" }}>
                            Save items to compare or buy later
                        </span>
                    </div>

                    {recommended.length === 0 ? (
                        <p style={{ fontSize: "12.5px", color: "#64748B" }}>
                            No recommended items available right now.
                        </p>
                    ) : (
                        <div className="wl-grid">
                            {recommended.map((item) => {
                                const itemId = String(item?._id || item?.id || "");
                                const isSaved = wishlistIds.has(itemId);

                                return (
                                    <div className="wl-card" key={itemId}>
                                        <div
                                            className="wl-photo-box"
                                            onClick={() => navigate(`/products/${itemId}`)}
                                        >
                                            <img
                                                src={item.image || "https://placehold.co/300x200"}
                                                alt={item.name}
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
                                                marginBottom: "6px"
                                            }}
                                        >
                                            <span
                                                style={{
                                                    background: "#B9F3EA",
                                                    color: "#0B6B64",
                                                    fontSize: "10.5px",
                                                    fontWeight: 700,
                                                    padding: "2px 8px",
                                                    borderRadius: "999px"
                                                }}
                                            >
                                                {item.category || "General"}
                                            </span>

                                            <span
                                                style={{
                                                    fontSize: "13px",
                                                    fontWeight: 800,
                                                    color: "#0F172A"
                                                }}
                                            >
                                                ₹{Number(item.price || 0).toLocaleString("en-IN")}
                                            </span>
                                        </div>

                                        <h3
                                            onClick={() => navigate(`/products/${itemId}`)}
                                            style={{
                                                margin: "0 0 12px",
                                                fontSize: "14px",
                                                fontWeight: 800,
                                                color: "#0F172A",
                                                cursor: "pointer"
                                            }}
                                        >
                                            {item.name}
                                        </h3>

                                        <button
                                            type="button"
                                            disabled={busyId === itemId}
                                            onClick={() => handleToggleWishlist(item._id)}
                                            style={{
                                                marginTop: "auto",
                                                width: "100%",
                                                background: isSaved ? "#EBF1FC" : "#FFFFFF",
                                                color: "#0F172A",
                                                border: "1px solid #DCE3EC",
                                                borderRadius: "8px",
                                                padding: "8px 12px",
                                                fontSize: "12px",
                                                fontWeight: 600,
                                                cursor: "pointer"
                                            }}
                                        >
                                            {isSaved ? "\u2665 Saved in Wishlist" : "\u2661 Save to Wishlist"}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Wishlist;