import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import productAPI from "../productAPI";

function EditProduct() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        price: "",
        category: "",
        description: ""
    });

    const [existingImage, setExistingImage] = useState("");
    const [image, setImage] = useState(null);
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await productAPI.get(`/${id}`);
                const product = response.data.product;

                setForm({
                    name: product.name || "",
                    price: product.price ?? "",
                    category: product.category || "",
                    description: product.description || ""
                });
                setExistingImage(product.image || "");
            } catch (error) {
                setMessage("Failed to load product.");
            }
        };

        fetchProduct();
    }, [id]);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage("");

        try {
            const formData = new FormData();

            Object.keys(form).forEach((key) => {
                formData.append(key, form[key]);
            });

            if (image) {
                formData.append("image", image);
            }

            await productAPI.put(`/${id}`, formData);

            alert("Product updated successfully!");

            navigate("/products");
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Update failed."
            );
        } finally {
            setSaving(false);
        }
    };

    const previewSrc = image ? URL.createObjectURL(image) : existingImage;

    return (
        <div
            style={{
                maxWidth: "820px",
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
                    padding: "24px 28px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "12px",
                    marginBottom: "22px",
                    boxShadow: "0 10px 28px rgba(45, 32, 92, 0.06)"
                }}
            >
                <div>
                    <h1 style={{ margin: 0, fontSize: "26px", fontWeight: 800, color: "#1B1830" }}>
                        Edit Product
                    </h1>
                    <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#625E7A" }}>
                        Update product details, pricing, category, or studio photo.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate("/products")}
                    style={{
                        background: "#FFFFFF",
                        color: "#2D2A40",
                        border: "1px solid #DFD9EE",
                        borderRadius: "10px",
                        padding: "9px 16px",
                        fontSize: "13.5px",
                        fontWeight: 600,
                        cursor: "pointer"
                    }}
                >
                    Back to Products
                </button>
            </div>

            <div
                style={{
                    background: "#FFFFFF",
                    border: "1px solid #ECE7F6",
                    borderRadius: "16px",
                    padding: "24px",
                    boxShadow: "0 6px 22px rgba(27, 24, 48, 0.04)"
                }}
            >
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: "14px" }}>
                        <label
                            style={{
                                display: "block",
                                fontSize: "12.5px",
                                fontWeight: 700,
                                color: "#2C2842",
                                marginBottom: "6px"
                            }}
                        >
                            Product Name
                        </label>
                        <input
                            type="text"
                            name="name"
                            placeholder="Product Name"
                            value={form.name}
                            onChange={handleChange}
                            required
                            style={{
                                width: "100%",
                                boxSizing: "border-box",
                                padding: "10px 12px",
                                borderRadius: "10px",
                                border: "1px solid #E2DDF0",
                                fontSize: "13.5px",
                                color: "#1B1830"
                            }}
                        />
                    </div>

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                            gap: "12px",
                            marginBottom: "14px"
                        }}
                    >
                        <div>
                            <label
                                style={{
                                    display: "block",
                                    fontSize: "12.5px",
                                    fontWeight: 700,
                                    color: "#2C2842",
                                    marginBottom: "6px"
                                }}
                            >
                                Price (₹)
                            </label>
                            <input
                                type="number"
                                name="price"
                                placeholder="Price"
                                value={form.price}
                                onChange={handleChange}
                                required
                                style={{
                                    width: "100%",
                                    boxSizing: "border-box",
                                    padding: "10px 12px",
                                    borderRadius: "10px",
                                    border: "1px solid #E2DDF0",
                                    fontSize: "13.5px",
                                    color: "#1B1830"
                                }}
                            />
                        </div>

                        <div>
                            <label
                                style={{
                                    display: "block",
                                    fontSize: "12.5px",
                                    fontWeight: 700,
                                    color: "#2C2842",
                                    marginBottom: "6px"
                                }}
                            >
                                Category
                            </label>
                            <input
                                type="text"
                                name="category"
                                placeholder="Category"
                                value={form.category}
                                onChange={handleChange}
                                required
                                style={{
                                    width: "100%",
                                    boxSizing: "border-box",
                                    padding: "10px 12px",
                                    borderRadius: "10px",
                                    border: "1px solid #E2DDF0",
                                    fontSize: "13.5px",
                                    color: "#1B1830"
                                }}
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: "14px" }}>
                        <label
                            style={{
                                display: "block",
                                fontSize: "12.5px",
                                fontWeight: 700,
                                color: "#2C2842",
                                marginBottom: "6px"
                            }}
                        >
                            Description
                        </label>
                        <textarea
                            name="description"
                            placeholder="Description"
                            value={form.description}
                            onChange={handleChange}
                            required
                            style={{
                                width: "100%",
                                boxSizing: "border-box",
                                padding: "10px 12px",
                                borderRadius: "10px",
                                border: "1px solid #E2DDF0",
                                fontSize: "13.5px",
                                color: "#1B1830",
                                minHeight: "90px",
                                resize: "vertical"
                            }}
                        />
                    </div>

                    {previewSrc && (
                        <div
                            style={{
                                background: "linear-gradient(145deg, #EFE5D6 0%, #E4D5BF 100%)",
                                borderRadius: "12px",
                                padding: "14px",
                                height: "170px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                marginBottom: "14px"
                            }}
                        >
                            <img
                                src={previewSrc}
                                alt={form.name || "Product preview"}
                                style={{
                                    maxHeight: "100%",
                                    maxWidth: "100%",
                                    objectFit: "contain"
                                }}
                            />
                        </div>
                    )}

                    <div style={{ marginBottom: "18px" }}>
                        <label
                            style={{
                                display: "block",
                                fontSize: "12.5px",
                                fontWeight: 700,
                                color: "#2C2842",
                                marginBottom: "6px"
                            }}
                        >
                            Replace Product Image (Optional)
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setImage(e.target.files[0] || null)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        style={{
                            width: "100%",
                            background: "#5C1700",
                            color: "#FFFFFF",
                            border: "none",
                            borderRadius: "10px",
                            padding: "11px 18px",
                            fontSize: "14px",
                            fontWeight: 700,
                            cursor: "pointer"
                        }}
                    >
                        {saving ? "Updating..." : "Update Product"}
                    </button>
                </form>

                {message && (
                    <p
                        style={{
                            marginTop: "14px",
                            fontWeight: 700,
                            color: "#0B6B64",
                            fontSize: "13.5px"
                        }}
                    >
                        {message}
                    </p>
                )}
            </div>
        </div>
    );
}

export default EditProduct;