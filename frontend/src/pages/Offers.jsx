import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import offerAPI from "../offerAPI";
import cartAPI from "../cartAPI";

function Offers() {
    const navigate = useNavigate();
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const fetchOffers = async () => {
        try {
            const res = await offerAPI.get("/");
            setOffers(res.data?.offers || res.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load student offers."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOffers();
    }, []);

    const handleAddDiscountedItem = async (productId) => {
        if (!productId) {
            navigate("/products");
            return;
        }
        setMessage("");
        setError("");
        try {
            await cartAPI.post("/add", { productId });
            setMessage("Product added to your shopping cart!");
        } catch (err) {
            setError(
                err.response?.data?.message || "Could not add item to cart."
            );
        }
    };

    if (loading) {
        return <h2 className="loading">Loading Student Offers...</h2>;
    }

    return (
        <div
            style={{
                maxWidth: "1240px",
                margin: "0 auto",
                padding: "18px 20px 48px",
                color: "#1B1830"
            }}
        >
            <div
                style={{
                    background: "linear-gradient(115deg, #E7DCFF 0%, #F4F0FF 48%, #DCF5F1 100%)",
                    border: "1px solid #E5DCFA",
                    borderRadius: "18px",
                    padding: "26px 28px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "16px",
                    boxShadow: "0 10px 28px rgba(45, 32, 92, 0.06)",
                    marginBottom: "22px"
                }}
            >
                <div>
                    <h1 style={{ margin: 0, fontSize: "28px", fontWeight: 800, color: "#1B1830" }}>
                        Student Offers &amp; Deals
                    </h1>
                    <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#625E7A" }}>
                        Exclusive discounts and coupon codes published by Admin for students.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate("/products")}
                    style={{
                        background: "#5C1700",
                        color: "#FFFFFF",
                        border: "none",
                        borderRadius: "10px",
                        padding: "10px 18px",
                        fontSize: "13.5px",
                        fontWeight: 700,
                        cursor: "pointer"
                    }}
                >
                    Browse Products
                </button>
            </div>

            {message && (
                <p
                    className="success-message"
                    style={{ marginBottom: "14px", fontWeight: 700, color: "#0B6B64" }}
                >
                    {message}
                </p>
            )}
            {error && (
                <p
                    className="error-message"
                    style={{ marginBottom: "14px", fontWeight: 700, color: "#C82333" }}
                >
                    {error}
                </p>
            )}

            {offers.length === 0 ? (
                <div
                    style={{
                        background: "#FFFFFF",
                        border: "1px solid #ECE7F6",
                        borderRadius: "16px",
                        padding: "24px",
                        boxShadow: "0 6px 22px rgba(27, 24, 48, 0.04)"
                    }}
                >
                    <h3 style={{ margin: "0 0 6px", fontSize: "18px", fontWeight: 700 }}>
                        No active offers right now.
                    </h3>
                    <p style={{ margin: "0 0 14px", fontSize: "13.5px", color: "#6E6A85" }}>
                        Check back soon or browse all available products in the catalog.
                    </p>
                    <button
                        type="button"
                        onClick={() => navigate("/products")}
                        style={{
                            background: "#5C1700",
                            color: "#FFFFFF",
                            border: "none",
                            borderRadius: "10px",
                            padding: "10px 18px",
                            fontSize: "13.5px",
                            fontWeight: 700,
                            cursor: "pointer"
                        }}
                    >
                        Browse Products
                    </button>
                </div>
            ) : (
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                        gap: "18px"
                    }}
                >
                    {offers.map((offer) => {
                        const prod = offer.product || {};
                        const originalPrice = Number(prod.price || 0);
                        const discount = Number(offer.discountPercent || 0);
                        const discountedPrice =
                            originalPrice > 0
                                ? Math.round(originalPrice * (1 - discount / 100))
                                : 0;

                        return (
                            <div
                                key={offer._id}
                                style={{
                                    background: "#FFFFFF",
                                    border: "1px solid #ECE7F6",
                                    borderRadius: "16px",
                                    padding: "14px",
                                    display: "flex",
                                    flexDirection: "column",
                                    boxShadow: "0 6px 20px rgba(27, 24, 48, 0.04)"
                                }}
                            >
                                {prod.image && (
                                    <div
                                        style={{
                                            background: "linear-gradient(145deg, #EFE5D6 0%, #E4D5BF 100%)",
                                            borderRadius: "12px",
                                            height: "165px",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            padding: "10px",
                                            marginBottom: "12px"
                                        }}
                                    >
                                        <img
                                            src={prod.image}
                                            alt={offer.title || prod.name || "Offer"}
                                            style={{
                                                maxHeight: "100%",
                                                maxWidth: "100%",
                                                objectFit: "contain"
                                            }}
                                        />
                                    </div>
                                )}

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
                                            background: "#D9F2EC",
                                            color: "#0B6B64",
                                            fontSize: "11px",
                                            fontWeight: 700,
                                            padding: "3px 9px",
                                            borderRadius: "999px"
                                        }}
                                    >
                                        {discount > 0 ? `${discount}% OFF` : "Student Deal"}
                                    </span>

                                    {originalPrice > 0 && (
                                        <span
                                            style={{
                                                fontSize: "14px",
                                                fontWeight: 800,
                                                color: "#5C1700"
                                            }}
                                        >
                                            ₹{discountedPrice}{" "}
                                            <span
                                                style={{
                                                    fontSize: "12px",
                                                    color: "#7A748E",
                                                    textDecoration: "line-through",
                                                    fontWeight: 600
                                                }}
                                            >
                                                ₹{originalPrice}
                                            </span>
                                        </span>
                                    )}
                                </div>

                                <h3
                                    style={{
                                        margin: "0 0 4px",
                                        fontSize: "16px",
                                        fontWeight: 800,
                                        color: "#1B1830"
                                    }}
                                >
                                    {offer.title || "Special Student Offer"}
                                </h3>

                                {prod.name && (
                                    <p
                                        style={{
                                            margin: "0 0 6px",
                                            fontSize: "12.5px",
                                            fontWeight: 700,
                                            color: "#4A4463"
                                        }}
                                    >
                                        {prod.name}
                                    </p>
                                )}

                                <p
                                    style={{
                                        margin: "0 0 12px",
                                        fontSize: "12.5px",
                                        lineHeight: 1.45,
                                        color: "#6B6682",
                                        flexGrow: 1
                                    }}
                                >
                                    {offer.description || prod.description || ""}
                                </p>

                                {offer.couponCode && (
                                    <p
                                        style={{
                                            margin: "0 0 4px",
                                            fontSize: "12.5px",
                                            fontWeight: 700,
                                            color: "#0B6B64"
                                        }}
                                    >
                                        Code: {offer.couponCode}
                                    </p>
                                )}

                                {offer.validUntil && (
                                    <p
                                        style={{
                                            margin: "0 0 12px",
                                            fontSize: "12px",
                                            color: "#6E6A85"
                                        }}
                                    >
                                        Valid until: {new Date(offer.validUntil).toLocaleDateString()}
                                    </p>
                                )}

                                {prod._id && (
                                    <div style={{ display: "flex", gap: "8px", flexDirection: "column" }}>
                                        <button
                                            type="button"
                                            onClick={() => handleAddDiscountedItem(prod._id)}
                                            style={{
                                                background: "#0B6B64",
                                                color: "#FFFFFF",
                                                border: "none",
                                                borderRadius: "10px",
                                                padding: "9px 14px",
                                                fontSize: "13px",
                                                fontWeight: 700,
                                                cursor: "pointer"
                                            }}
                                        >
                                            Add to Cart
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => navigate(`/products/${prod._id}`)}
                                            style={{
                                                background: "#5C1700",
                                                color: "#FFFFFF",
                                                border: "none",
                                                borderRadius: "10px",
                                                padding: "9px 14px",
                                                fontSize: "13px",
                                                fontWeight: 700,
                                                cursor: "pointer"
                                            }}
                                        >
                                            View Product
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default Offers;