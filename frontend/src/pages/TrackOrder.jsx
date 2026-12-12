import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import orderAPI from "../orderAPI";

const ORDER_STAGES = ["Pending", "Confirmed", "Packed", "Shipped", "Delivered"];

function TrackOrder() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const res = await orderAPI.get(`/${id}`);
                setOrder(res.data?.order || res.data || null);
            } catch (err) {
                setError(
                    err.response?.data?.message || "Could not load order tracking details."
                );
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchOrder();
        }
    }, [id]);

    if (loading) {
        return <h2 className="loading">Loading Order Tracking...</h2>;
    }

    if (error || !order) {
        return (
            <div className="dashboard-container">
                <p className="error-message">{error || "Order not found."}</p>
                <button
                    type="button"
                    onClick={() => navigate("/orders")}
                    style={{
                        marginTop: "14px",
                        padding: "10px 16px",
                        borderRadius: "10px",
                        border: "none",
                        background: "linear-gradient(90deg, #6C35D9, #3987F5)",
                        color: "#ffffff",
                        fontWeight: 700,
                        cursor: "pointer"
                    }}
                >
                    Back to My Orders
                </button>
            </div>
        );
    }

    const currentStatus = order.status || "Pending";
    const isCancelled = currentStatus.toLowerCase() === "cancelled";
    const activeIndex = ORDER_STAGES.findIndex(
        (stage) => stage.toLowerCase() === currentStatus.toLowerCase()
    );

    const addr = order.deliveryAddress || order.address || {};
    const formattedAddress =
        typeof addr === "string"
            ? addr
            : [addr.addressLine, addr.city, addr.state, addr.pincode]
                  .filter(Boolean)
                  .join(", ");

    return (
        <div className="dashboard-container" style={{ maxWidth: "900px" }}>
            <div className="welcome-banner">
                <h1>Track Order</h1>
                <p>Order ID: {order._id} — Current Status: {currentStatus}</p>
            </div>

            <div className="profile-card" style={{ marginBottom: "24px" }}>
                <h3>Delivery Progress</h3>
                {isCancelled ? (
                    <p style={{ color: "#dc2626", fontWeight: 700, marginTop: "10px" }}>
                        This order has been Cancelled.
                    </p>
                ) : (
                    <div
                        style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "10px",
                            marginTop: "14px"
                        }}
                    >
                        {ORDER_STAGES.map((stage, idx) => {
                            const reached = activeIndex >= 0 && idx <= activeIndex;
                            return (
                                <span
                                    key={stage}
                                    style={{
                                        padding: "8px 14px",
                                        borderRadius: "999px",
                                        fontSize: "13px",
                                        fontWeight: 700,
                                        background: reached ? "#EDE3FF" : "#f1f5f9",
                                        color: reached ? "#4520A8" : "#64748b",
                                        border: reached
                                            ? "1px solid #6C35D9"
                                            : "1px solid #e2e8f0"
                                    }}
                                >
                                    {reached ? "✓ " : ""}
                                    {stage}
                                </span>
                            );
                        })}
                    </div>
                )}

                <div style={{ marginTop: "18px", fontSize: "14px", color: "#334155" }}>
                    <p>
                        <strong>Recipient:</strong> {order.customerName || "—"} ({order.phone || "—"})
                    </p>
                    <p style={{ marginTop: "6px" }}>
                        <strong>Delivery Address:</strong> {formattedAddress || "Not provided"}
                    </p>
                    <p style={{ marginTop: "6px" }}>
                        <strong>Total Amount:</strong> ₹{order.totalAmount ?? 0}
                    </p>
                </div>
            </div>

            <div className="profile-card">
                <h3>Items in Order</h3>
                {(order.items || []).length === 0 ? (
                    <p style={{ fontSize: "14px", fontWeight: 400, marginTop: "8px" }}>
                        Item details unavailable.
                    </p>
                ) : (
                    <div style={{ marginTop: "12px", display: "grid", gap: "10px" }}>
                        {(order.items || []).map((item, index) => (
                            <div
                                key={item._id || index}
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    padding: "10px 12px",
                                    borderRadius: "10px",
                                    background: "#F8F7FF",
                                    fontSize: "14px"
                                }}
                            >
                                <span>
                                    <strong>{item.product?.name || item.name || "Product"}</strong> ×{" "}
                                    {item.quantity || 1}
                                </span>
                                <strong>
                                    ₹{(item.product?.price || item.price || 0) * (item.quantity || 1)}
                                </strong>
                            </div>
                        ))}
                    </div>
                )}

                <button
                    type="button"
                    onClick={() => navigate("/orders")}
                    style={{
                        marginTop: "18px",
                        padding: "10px 16px",
                        borderRadius: "10px",
                        border: "none",
                        background: "linear-gradient(90deg, #6C35D9, #3987F5)",
                        color: "#ffffff",
                        fontWeight: 700,
                        cursor: "pointer"
                    }}
                >
                    Back to My Orders
                </button>
            </div>
        </div>
    );
}

export default TrackOrder;