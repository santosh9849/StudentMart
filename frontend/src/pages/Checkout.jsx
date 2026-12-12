import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import cartAPI from "../cartAPI";
import orderAPI from "../orderAPI";

function Checkout() {
    const navigate = useNavigate();

    const [cart, setCart] = useState({ items: [] });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        customerName: "",
        email: "",
        phone: "",
        deliveryAddress: {
            addressLine: "",
            landmark: "",
            city: "",
            state: "",
            pincode: "",
            latitude: null,
            longitude: null
        }
    });

    useEffect(() => {
        const applyUserDefaults = (u) => {
            if (!u || typeof u !== "object") return;
            const loc = u.location && typeof u.location === "object" ? u.location : {};
            setForm((prev) => ({
                customerName: prev.customerName || u.name || "",
                email: prev.email || u.email || "",
                phone: prev.phone || u.phone || "",
                deliveryAddress: {
                    addressLine:
                        prev.deliveryAddress.addressLine || loc.addressLine || u.address || "",
                    landmark: prev.deliveryAddress.landmark || loc.landmark || "",
                    city: prev.deliveryAddress.city || loc.city || "",
                    state: prev.deliveryAddress.state || loc.state || "",
                    pincode: prev.deliveryAddress.pincode || loc.pincode || "",
                    latitude: prev.deliveryAddress.latitude ?? loc.latitude ?? null,
                    longitude: prev.deliveryAddress.longitude ?? loc.longitude ?? null
                }
            }));
        };

        try {
            const cached = JSON.parse(localStorage.getItem("user") || "null");
            applyUserDefaults(cached);
        } catch {
            // ignore storage parse error
        }

        const loadCheckoutData = async () => {
            try {
                const [cartRes, profileRes] = await Promise.allSettled([
                    cartAPI.get("/"),
                    API.get("/profile")
                ]);

                if (cartRes.status === "fulfilled") {
                    setCart(cartRes.value.data || { items: [] });
                } else {
                    setMessage(
                        cartRes.reason?.response?.data?.message || "Failed to load cart."
                    );
                }

                if (profileRes.status === "fulfilled") {
                    const freshUser = profileRes.value.data?.user || profileRes.value.data;
                    applyUserDefaults(freshUser);
                }
            } finally {
                setLoading(false);
            }
        };

        loadCheckoutData();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (["addressLine", "landmark", "city", "state", "pincode"].includes(name)) {
            setForm((prev) => ({
                ...prev,
                deliveryAddress: {
                    ...prev.deliveryAddress,
                    [name]: value
                }
            }));
        } else {
            setForm((prev) => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const validItems = (cart.items || []).filter((item) => item.product);

    const totalAmount = validItems.reduce((total, item) => {
        return total + (item.product?.price || 0) * item.quantity;
    }, 0);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setSubmitting(true);

        try {
            const response = await orderAPI.post("/place", form);

            navigate("/order-confirmation", {
                state: { order: response.data.order }
            });
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Failed to place order."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <h2 className="loading">Loading checkout...</h2>;

    if (validItems.length === 0) {
        return (
            <div className="dashboard-container">
                <div className="profile-card">
                    <h2>Your cart is empty. Add products before checkout.</h2>
                    <div className="dashboard-actions">
                        <button type="button" onClick={() => navigate("/products")}>
                            Browse Products
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="form-container" style={{ width: "520px", maxWidth: "94%" }}>
            <h2>Checkout</h2>

            {message && <p className="error-message">{message}</p>}

            <form onSubmit={handleSubmit}>
                <label>Full Name</label>
                <input
                    type="text"
                    name="customerName"
                    placeholder="Full Name"
                    value={form.customerName}
                    onChange={handleChange}
                    required
                />

                <label>Email</label>
                <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <label>Phone Number</label>
                <input
                    type="tel"
                    name="phone"
                    placeholder="Phone Number"
                    value={form.phone}
                    onChange={handleChange}
                    required
                />

                <label>Street / Hostel Address</label>
                <input
                    type="text"
                    name="addressLine"
                    placeholder="House No. / Street Address"
                    value={form.deliveryAddress.addressLine}
                    onChange={handleChange}
                    required
                />

                <label>Landmark (Optional)</label>
                <input
                    type="text"
                    name="landmark"
                    placeholder="Near Hostel Gate / Campus Block"
                    value={form.deliveryAddress.landmark}
                    onChange={handleChange}
                />

                <label>City</label>
                <input
                    type="text"
                    name="city"
                    placeholder="City"
                    value={form.deliveryAddress.city}
                    onChange={handleChange}
                    required
                />

                <label>State</label>
                <input
                    type="text"
                    name="state"
                    placeholder="State"
                    value={form.deliveryAddress.state}
                    onChange={handleChange}
                    required
                />

                <label>PIN Code</label>
                <input
                    type="text"
                    name="pincode"
                    placeholder="PIN Code"
                    value={form.deliveryAddress.pincode}
                    onChange={handleChange}
                    required
                />

                <div style={{ marginTop: "12px", marginBottom: "14px" }}>
                    <h3 style={{ marginBottom: "8px", color: "#4520A8" }}>Order Summary</h3>
                    {validItems.map((item) => (
                        <p key={item.product._id} style={{ textAlign: "left", marginTop: "4px" }}>
                            {item.product.name} × {item.quantity} = ₹{item.product.price * item.quantity}
                        </p>
                    ))}
                    <p style={{ textAlign: "left", fontWeight: 800, marginTop: "10px" }}>
                        Total Amount: ₹{totalAmount}
                    </p>
                </div>

                <button type="submit" disabled={submitting}>
                    {submitting ? "Placing Order..." : "Place Order"}
                </button>
            </form>
        </div>
    );
}

export default Checkout;