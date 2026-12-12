import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import productAPI from "../productAPI";
import cartAPI from "../cartAPI";

function getStoredUser() {
    const token = localStorage.getItem("token");
    if (!token) return null;
    try {
        return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        return null;
    }
}

function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = getStoredUser();
    const isAdmin = user?.role === "admin";
    const isCustomer = Boolean(user && user.role !== "admin");

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [statusMessage, setStatusMessage] = useState("");

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await productAPI.get(`/${id}`);
                setProduct(response.data.product || response.data);
            } catch (error) {
                console.error("Error fetching product:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const handleAddToCart = async () => {
        if (!user) {
            navigate("/login");
            return;
        }
        try {
            await cartAPI.post("/add", { productId: id });
            setStatusMessage("Product added to cart successfully!");
        } catch (error) {
            setStatusMessage(
                error.response?.data?.message || "Failed to add product to cart."
            );
        }
    };

    if (loading) {
        return <p style={{ padding: "24px", fontWeight: 600 }}>Loading product...</p>;
    }

    if (!product) {
        return <p style={{ padding: "24px", fontWeight: 600 }}>Product not found.</p>;
    }

    return (
        <div
            style={{
                maxWidth: "980px",
                margin: "0 auto",
                padding: "18px 20px 48px",
                color: "#1B1830"
            }}
        >
            <div style={{ marginBottom: "16px" }}>
                <button
                    type="button"
                    onClick={() => navigate("/products")}
                    style={{
                        background: "#FFFFFF",
                        color: "#2D2A40",
                        border: "1px solid #DFD9EE",
                        borderRadius: "10px",
                        padding: "8px 14px",
                        fontSize: "13px",
                        fontWeight: 600,
                        cursor: "pointer"
                    }}
                >
                    ← Back to Products
                </button>
            </div>

            <div
                style={{
                    background: "#FFFFFF",
                    border: "1px solid #ECE7F6",
                    borderRadius: "18px",
                    padding: "24px",
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                    gap: "24px",
                    alignItems: "center",
                    boxShadow: "0 8px 24px rgba(27, 24, 48, 0.05)"
                }}
            >
                <div
                    style={{
                        background: "linear-gradient(145deg, #EFE5D6 0%, #E4D5BF 100%)",
                        borderRadius: "14px",
                        padding: "22px",
                        minHeight: "260px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                    }}
                >
                    <img
                        src={product.image || "https://placehold.co/300x200"}
                        alt={product.name}
                        style={{
                            maxHeight: "240px",
                            maxWidth: "100%",
                            objectFit: "contain"
                        }}
                    />
                </div>

                <div>
                    <span
                        style={{
                            display: "inline-block",
                            background: "#D9F2EC",
                            color: "#0B6B64",
                            fontSize: "12px",
                            fontWeight: 700,
                            padding: "4px 10px",
                            borderRadius: "999px",
                            marginBottom: "10px"
                        }}
                    >
                        {product.category || "General"}
                    </span>

                    <h1
                        style={{
                            margin: "0 0 8px",
                            fontSize: "26px",
                            fontWeight: 800,
                            color: "#1B1830"
                        }}
                    >
                        {product.name}
                    </h1>

                    <h2
                        style={{
                            margin: "0 0 14px",
                            fontSize: "22px",
                            fontWeight: 800,
                            color: "#5C1700"
                        }}
                    >
                        ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </h2>

                    <p
                        style={{
                            margin: "0 0 20px",
                            fontSize: "14px",
                            lineHeight: 1.6,
                            color: "#5E5A75"
                        }}
                    >
                        {product.description}
                    </p>

                    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                        {isAdmin && (
                            <button
                                type="button"
                                onClick={() => navigate(`/edit-product/${product._id || id}`)}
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
                                Edit Product
                            </button>
                        )}

                        {(!user || isCustomer) && (
                            <button
                                type="button"
                                onClick={handleAddToCart}
                                style={{
                                    background: "#0B6B64",
                                    color: "#FFFFFF",
                                    border: "none",
                                    borderRadius: "10px",
                                    padding: "10px 18px",
                                    fontSize: "13.5px",
                                    fontWeight: 700,
                                    cursor: "pointer"
                                }}
                            >
                                Add to Cart
                            </button>
                        )}
                    </div>

                    {statusMessage && (
                        <p
                            style={{
                                marginTop: "14px",
                                fontWeight: 700,
                                color: "#0B6B64",
                                fontSize: "13.5px"
                            }}
                        >
                            {statusMessage}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ProductDetails;