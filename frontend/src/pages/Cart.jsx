import { useEffect, useState } from "react";
import cartAPI from "../cartAPI";
import { useNavigate } from "react-router-dom";

function normalizeCart(data) {
    if (data?.cart && Array.isArray(data.cart.items)) {
        return data.cart;
    }
    if (data && Array.isArray(data.items)) {
        return data;
    }
    return { items: [] };
}

function Cart() {
    const [cart, setCart] = useState({ items: [] });
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [promoInput, setPromoInput] = useState("");
    const [appliedPromo, setAppliedPromo] = useState("");
    const [discountPercent, setDiscountPercent] = useState(0);
    const navigate = useNavigate();

    const fetchCart = async () => {
        try {
            const response = await cartAPI.get("/");
            setCart(normalizeCart(response.data));
        } catch {
            setMessage("Failed to load cart.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    const updateQuantity = async (productId, quantity) => {
        setMessage("");
        try {
            const response = await cartAPI.put(
                `/update/${productId}`,
                { quantity }
            );
            setCart(normalizeCart(response.data));
        } catch {
            setMessage("Failed to update quantity.");
        }
    };

    const removeProduct = async (productId) => {
        setMessage("");
        try {
            const response = await cartAPI.delete(
                `/remove/${productId}`
            );
            setCart(normalizeCart(response.data));
            setMessage("Product removed successfully.");
        } catch {
            setMessage("Failed to remove product.");
        }
    };

    const handleApplyPromo = (e) => {
        e.preventDefault();
        const code = promoInput.trim().toUpperCase();
        setMessage("");

        if (!code) {
            setAppliedPromo("");
            setDiscountPercent(0);
            setMessage("Enter a promo code to apply.");
            return;
        }

        if (code === "STUDENT25" || code === "STUDENT10") {
            const pct = code === "STUDENT25" ? 25 : 10;
            setAppliedPromo(code);
            setDiscountPercent(pct);
            setMessage(`Promo ${code} applied (${pct}% off subtotal).`);
        } else {
            setAppliedPromo("");
            setDiscountPercent(0);
            setMessage("Invalid promo code. Try STUDENT10 or STUDENT25.");
        }
    };

    const validItems = (cart.items || []).filter((item) => item && item.product);
    const totalItems = validItems.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
    const subtotalAmount = validItems.reduce((total, item) => {
        return total + (item.product?.price || 0) * Number(item.quantity || 1);
    }, 0);
    const discountAmount = Math.round((subtotalAmount * discountPercent) / 100);
    const totalAmount = Math.max(0, subtotalAmount - discountAmount);

    const cartStyles = `
        .msc-page {
            width: 100%;
            max-width: 1180px;
            margin: 0 auto;
            padding: 18px 20px 48px;
            color: #0F172A;
            font-family: "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .msc-shell {
            background: #F8FAFC;
            border: 1px solid #E5E9F0;
            border-radius: 20px;
            padding: 26px 28px;
            box-shadow: 0 12px 32px rgba(15, 23, 42, 0.05);
        }
        .msc-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 14px;
            margin-bottom: 22px;
        }
        .msc-count-badge {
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
        .msc-grid {
            display: grid;
            grid-template-columns: minmax(0, 1.85fr) minmax(290px, 1fr);
            gap: 20px;
            align-items: start;
        }
        .msc-items {
            display: flex;
            flex-direction: column;
            gap: 14px;
        }
        .msc-item-card {
            background: #FFFFFF;
            border: 1px solid #E5E9F0;
            border-radius: 14px;
            padding: 16px 18px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 16px;
        }
        .msc-item-left {
            display: flex;
            align-items: center;
            gap: 16px;
            flex: 1;
            min-width: 220px;
        }
        .msc-thumb {
            width: 82px;
            height: 64px;
            border-radius: 10px;
            background: linear-gradient(145deg, #EFE5D6 0%, #E4D5BF 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 6px;
            flex-shrink: 0;
        }
        .msc-item-right {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 10px;
        }
        .msc-stepper {
            display: inline-flex;
            align-items: center;
            border: 1px solid #DCE3EC;
            border-radius: 8px;
            background: #FFFFFF;
            overflow: hidden;
        }
        .msc-step-btn {
            width: 30px;
            height: 30px;
            border: none;
            background: transparent;
            color: #1E293B;
            font-size: 14px;
            font-weight: 700;
            cursor: pointer;
        }
        .msc-step-btn:hover:not(:disabled) {
            background: #F1F5F9;
        }
        .msc-step-val {
            min-width: 28px;
            text-align: center;
            font-size: 12.5px;
            font-weight: 700;
            color: #0F172A;
        }
        .msc-summary {
            background: #FFFFFF;
            border: 1px solid #E5E9F0;
            border-radius: 14px;
            padding: 20px;
        }
        .msc-promo-form {
            display: flex;
            gap: 8px;
            margin: 14px 0 16px;
        }
        .msc-promo-input {
            flex: 1;
            min-width: 0;
            border: 1px solid #DCE3EC;
            border-radius: 8px;
            padding: 8px 11px;
            font-size: 12px;
            color: #0F172A;
            outline: none;
        }
        @media (max-width: 900px) {
            .msc-grid {
                grid-template-columns: 1fr;
            }
        }
        @media (max-width: 600px) {
            .msc-shell {
                padding: 16px 14px;
            }
            .msc-item-right {
                width: 100%;
                flex-direction: row;
                justify-content: space-between;
                align-items: center;
            }
        }
    `;

    if (loading) return <h2>Loading cart...</h2>;

    return (
        <div className="cart-page msc-page">
            <style>{cartStyles}</style>

            <div className="msc-shell">
                <div className="msc-header">
                    <h1
                        style={{
                            margin: 0,
                            fontSize: "26px",
                            fontWeight: 800,
                            color: "#0F172A",
                            letterSpacing: "-0.02em"
                        }}
                    >
                        My Shopping Cart
                        <span className="msc-count-badge">{totalItems}</span>
                    </h1>

                    <button
                        type="button"
                        onClick={() => navigate("/products")}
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
                        {"\u2190"} Continue Shopping
                    </button>
                </div>

                {message && (
                    <p
                        style={{
                            margin: "0 0 16px",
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

                {validItems.length === 0 ? (
                    <div
                        style={{
                            background: "#FFFFFF",
                            border: "1px solid #E5E9F0",
                            borderRadius: "14px",
                            padding: "36px 20px",
                            textAlign: "center"
                        }}
                    >
                        <h3 style={{ margin: "0 0 8px", fontSize: "16px", fontWeight: 800 }}>
                            Your cart is empty.
                        </h3>
                        <button
                            type="button"
                            onClick={() => navigate("/products")}
                            style={{
                                background: "#0B2A6B",
                                color: "#FFFFFF",
                                border: "none",
                                borderRadius: "8px",
                                padding: "9px 16px",
                                fontSize: "12.5px",
                                fontWeight: 700,
                                cursor: "pointer"
                            }}
                        >
                            Browse Products
                        </button>
                    </div>
                ) : (
                    <div className="msc-grid">
                        <div className="msc-items">
                            {validItems.map((item) => {
                                const qty = Number(item.quantity || 1);
                                const unitPrice = Number(item.product?.price || 0);
                                const lineTotal = unitPrice * qty;

                                return (
                                    <div className="cart-item msc-item-card" key={item.product._id}>
                                        <div className="msc-item-left">
                                            <div className="msc-thumb">
                                                <img
                                                    src={item.product.image || "https://placehold.co/100"}
                                                    alt={item.product.name}
                                                    style={{
                                                        maxWidth: "100%",
                                                        maxHeight: "100%",
                                                        objectFit: "contain"
                                                    }}
                                                />
                                            </div>

                                            <div>
                                                {item.product.category && (
                                                    <span
                                                        style={{
                                                            display: "inline-block",
                                                            background: "#B9F3EA",
                                                            color: "#0B6B64",
                                                            fontSize: "10.5px",
                                                            fontWeight: 700,
                                                            padding: "2px 8px",
                                                            borderRadius: "999px",
                                                            marginBottom: "6px"
                                                        }}
                                                    >
                                                        {item.product.category}
                                                    </span>
                                                )}

                                                <h3
                                                    style={{
                                                        margin: 0,
                                                        fontSize: "14.5px",
                                                        fontWeight: 800,
                                                        color: "#0F172A"
                                                    }}
                                                >
                                                    {item.product.name}
                                                </h3>

                                                <p
                                                    style={{
                                                        margin: "3px 0 0",
                                                        fontSize: "11.5px",
                                                        color: "#64748B"
                                                    }}
                                                >
                                                    Unit price: Ã¢â€šÂ¹{unitPrice.toLocaleString("en-IN")}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="msc-item-right">
                                            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                                <div className="msc-stepper">
                                                    <button
                                                        type="button"
                                                        className="msc-step-btn"
                                                        disabled={item.quantity <= 1}
                                                        onClick={() =>
                                                            updateQuantity(
                                                                item.product._id,
                                                                item.quantity - 1
                                                            )
                                                        }
                                                    >
                                                        -
                                                    </button>

                                                    <span className="msc-step-val">{item.quantity}</span>

                                                    <button
                                                        type="button"
                                                        className="msc-step-btn"
                                                        onClick={() =>
                                                            updateQuantity(
                                                                item.product._id,
                                                                item.quantity + 1
                                                            )
                                                        }
                                                    >
                                                        +
                                                    </button>
                                                </div>

                                                <span
                                                    style={{
                                                        minWidth: "68px",
                                                        textAlign: "right",
                                                        fontSize: "14px",
                                                        fontWeight: 800,
                                                        color: "#0F172A"
                                                    }}
                                                >
                                                    Ã¢â€šÂ¹{lineTotal.toLocaleString("en-IN")}
                                                </span>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeProduct(item.product._id)
                                                }
                                                style={{
                                                    background: "transparent",
                                                    border: "none",
                                                    padding: 0,
                                                    color: "#DC2626",
                                                    fontSize: "11.5px",
                                                    fontWeight: 600,
                                                    cursor: "pointer"
                                                }}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="msc-summary">
                            <h2
                                style={{
                                    margin: "0 0 16px",
                                    fontSize: "15.5px",
                                    fontWeight: 800,
                                    color: "#0F172A"
                                }}
                            >
                                Order Summary
                            </h2>

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    fontSize: "12.5px",
                                    color: "#475569",
                                    marginBottom: "10px"
                                }}
                            >
                                <span>Subtotal ({totalItems} item(s))</span>
                                <span style={{ fontWeight: 700, color: "#0F172A" }}>
                                    Ã¢â€šÂ¹{subtotalAmount.toLocaleString("en-IN")}
                                </span>
                            </div>

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    fontSize: "12.5px",
                                    color: "#475569",
                                    marginBottom: "10px"
                                }}
                            >
                                <span>Campus Delivery</span>
                                <span style={{ fontWeight: 700, color: "#0B6B64" }}>Free</span>
                            </div>

                            {discountAmount > 0 && (
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        fontSize: "12.5px",
                                        color: "#0B6B64",
                                        marginBottom: "10px"
                                    }}
                                >
                                    <span>Promo ({appliedPromo})</span>
                                    <span style={{ fontWeight: 700 }}>
                                        -Ã¢â€šÂ¹{discountAmount.toLocaleString("en-IN")}
                                    </span>
                                </div>
                            )}

                            <form onSubmit={handleApplyPromo} className="msc-promo-form">
                                <input
                                    type="text"
                                    className="msc-promo-input"
                                    value={promoInput}
                                    onChange={(e) => setPromoInput(e.target.value)}
                                    placeholder="Promo code (e.g. STUDENT25)"
                                />
                                <button
                                    type="submit"
                                    style={{
                                        background: "#FFFFFF",
                                        color: "#1E293B",
                                        border: "1px solid #DCE3EC",
                                        borderRadius: "8px",
                                        padding: "8px 12px",
                                        fontSize: "12px",
                                        fontWeight: 600,
                                        cursor: "pointer"
                                    }}
                                >
                                    Apply
                                </button>
                            </form>

                            <div
                                style={{
                                    borderTop: "1px solid #E5E9F0",
                                    paddingTop: "14px",
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "baseline",
                                    marginBottom: "16px"
                                }}
                            >
                                <span style={{ fontSize: "13.5px", fontWeight: 800, color: "#0F172A" }}>
                                    Total Amount
                                </span>
                                <span style={{ fontSize: "16px", fontWeight: 800, color: "#0F172A" }}>
                                    Ã¢â€šÂ¹{totalAmount.toLocaleString("en-IN")}
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={() => navigate("/checkout")}
                                style={{
                                    width: "100%",
                                    background: "#0B2A6B",
                                    color: "#FFFFFF",
                                    border: "none",
                                    borderRadius: "8px",
                                    padding: "10px 14px",
                                    fontSize: "12.5px",
                                    fontWeight: 700,
                                    cursor: "pointer"
                                }}
                            >
                                Proceed to Checkout
                            </button>

                            <p
                                style={{
                                    margin: "12px 0 0",
                                    textAlign: "center",
                                    fontSize: "11px",
                                    color: "#64748B"
                                }}
                            >
                                Free campus pickup or hostel delivery within 24 hours.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Cart;