import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import orderAPI from "../orderAPI";

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await orderAPI.get("/my-orders");
                const data = response.data;
                const list = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.orders)
                    ? data.orders
                    : [];
                setOrders(list);
            } catch (error) {
                setMessage(
                    error.response?.data?.message || "Failed to load orders."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    if (loading) return <h2 className="loading">Loading your orders...</h2>;

    return (
        <div className="dashboard-container">
            <div className="welcome-banner">
                <h1>My Orders</h1>
                <p>View your order history and track delivery progress.</p>
            </div>

            {message && <p className="error-message">{message}</p>}

            {orders.length === 0 ? (
                <div className="profile-card">
                    <h3>You have not placed any orders yet.</h3>
                    <div className="dashboard-actions">
                        <button type="button" onClick={() => navigate("/products")}>
                            Shop Products
                        </button>
                    </div>
                </div>
            ) : (
                <div className="profile-grid">
                    {orders.map((order) => (
                        <div className="profile-card" key={order._id}>
                            <h3>Order: {order.orderNumber || order._id}</h3>
                            <p style={{ fontSize: "14px", fontWeight: 400 }}>
                                Date:{" "}
                                {order.createdAt
                                    ? new Date(order.createdAt).toLocaleDateString()
                                    : "—"}
                            </p>

                            <div style={{ marginTop: "12px" }}>
                                {(order.items || []).map((item, index) => {
                                    const name = item.product?.name || item.name || "Product";
                                    const price = Number(item.product?.price ?? item.price ?? 0);
                                    const qty = Number(item.quantity || 1);
                                    return (
                                        <p
                                            key={item._id || index}
                                            style={{
                                                fontSize: "14px",
                                                fontWeight: 500,
                                                marginBottom: "6px"
                                            }}
                                        >
                                            {name} × {qty} — ₹{price * qty}
                                        </p>
                                    );
                                })}
                            </div>

                            <p style={{ marginTop: "10px", color: "#6C35D9" }}>
                                Total: ₹{Number(order.totalAmount || 0)}
                            </p>
                            <p style={{ fontSize: "14px", marginTop: "6px" }}>
                                Status: {order.status || "Pending"}
                            </p>

                            <div className="dashboard-actions" style={{ marginTop: "14px" }}>
                                <button
                                    type="button"
                                    onClick={() => navigate(`/track-order/${order._id}`)}
                                >
                                    Track Order
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default MyOrders;