import { useEffect, useState } from "react";
import orderAPI from "../orderAPI";

const ORDER_STATUSES = [
    "Pending",
    "Confirmed",
    "Packed",
    "Shipped",
    "Delivered",
    "Cancelled"
];

function getStatusBadgeStyle(status) {
    switch (status) {
        case "Delivered":
            return { background: "#dcfce7", color: "#15803d" };
        case "Shipped":
        case "Packed":
            return { background: "#E6F2FF", color: "#2563EB" };
        case "Confirmed":
            return { background: "#EDE3FF", color: "#4520A8" };
        case "Cancelled":
            return { background: "#fee2e2", color: "#dc2626" };
        default:
            return { background: "#fef3c7", color: "#b45309" };
    }
}

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [updatingId, setUpdatingId] = useState("");

    const fetchAllOrders = async () => {
        try {
            const res = await orderAPI.get("/all");
            const fetchedOrders = res.data?.orders || [];
            setOrders(fetchedOrders);
            if (selectedOrder) {
                const refreshed = fetchedOrders.find((o) => o._id === selectedOrder._id);
                if (refreshed) setSelectedOrder(refreshed);
            }
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load customer orders."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllOrders();
    }, []);

    const handleStatusChange = async (orderId, newStatus) => {
        setUpdatingId(orderId);
        setMessage("");
        setError("");

        try {
            const res = await orderAPI.put(`/${orderId}/status`, {
                status: newStatus
            });
            const updatedOrder = res.data?.order;

            setOrders((prev) =>
                prev.map((order) =>
                    order._id === orderId
                        ? { ...order, status: updatedOrder?.status || newStatus }
                        : order
                )
            );

            if (selectedOrder?._id === orderId) {
                setSelectedOrder((prev) => ({
                    ...prev,
                    status: updatedOrder?.status || newStatus
                }));
            }

            setMessage(res.data?.message || `Order updated to ${newStatus}.`);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to update order status."
            );
        } finally {
            setUpdatingId("");
        }
    };

    const filteredOrders = orders.filter((order) => {
        const matchesStatus =
            statusFilter === "All" || order.status === statusFilter;

        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
            !q ||
            order.orderNumber?.toLowerCase().includes(q) ||
            order.customerName?.toLowerCase().includes(q) ||
            order.email?.toLowerCase().includes(q);

        return matchesStatus && matchesSearch;
    });

    if (loading) {
        return <h2 className="loading">Loading All Customer Orders...</h2>;
    }

    return (
        <div className="dashboard-container" style={{ maxWidth: "1260px" }}>
            <div className="welcome-banner">
                <h1>Admin Order Management</h1>
                <p>
                    Inspect customer orders, view ordered items and delivery addresses, and update live delivery status.
                </p>
            </div>

            {message && (
                <p
                    className="success-message"
                    style={{ marginBottom: "14px", fontWeight: 700 }}
                >
                    {message}
                </p>
            )}
            {error && (
                <p
                    className="error-message"
                    style={{ marginBottom: "14px", fontWeight: 700 }}
                >
                    {error}
                </p>
            )}

            {/* Summary Cards */}
            <div className="profile-grid" style={{ marginBottom: "24px" }}>
                <div className="profile-card">
                    <h3>Total Orders</h3>
                    <p>{orders.length}</p>
                </div>
                <div className="profile-card">
                    <h3>Pending / Processing</h3>
                    <p>
                        {
                            orders.filter((o) =>
                                ["Pending", "Confirmed", "Packed"].includes(o.status)
                            ).length
                        }
                    </p>
                </div>
                <div className="profile-card">
                    <h3>Shipped</h3>
                    <p>{orders.filter((o) => o.status === "Shipped").length}</p>
                </div>
                <div className="profile-card">
                    <h3>Delivered</h3>
                    <p>{orders.filter((o) => o.status === "Delivered").length}</p>
                </div>
            </div>

            {/* Filter & Search Bar */}
            <div
                style={{
                    display: "flex",
                    gap: "12px",
                    flexWrap: "wrap",
                    marginBottom: "18px"
                }}
            >
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{
                        padding: "10px 14px",
                        borderRadius: "10px",
                        border: "1px solid #cbd5e1",
                        background: "#ffffff"
                    }}
                >
                    <option value="All">All Order Statuses</option>
                    {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                            {st}
                        </option>
                    ))}
                </select>

                <input
                    type="text"
                    placeholder="Search by Order #, Customer, or Email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                        padding: "10px 14px",
                        borderRadius: "10px",
                        border: "1px solid #cbd5e1",
                        background: "#ffffff",
                        minWidth: "260px"
                    }}
                />
            </div>

            {/* Orders Table */}
            {filteredOrders.length === 0 ? (
                <div className="profile-card">
                    <h3>No orders match your filter.</h3>
                </div>
            ) : (
                <div
                    style={{
                        background: "#ffffff",
                        borderRadius: "16px",
                        border: "1px solid #EDE3FF",
                        boxShadow: "0 8px 24px rgba(23, 21, 43, 0.05)",
                        overflowX: "auto"
                    }}
                >
                    <table
                        style={{
                            width: "100%",
                            borderCollapse: "collapse",
                            textAlign: "left",
                            fontSize: "14px"
                        }}
                    >
                        <thead>
                            <tr
                                style={{
                                    background: "#EDE3FF",
                                    color: "#4520A8"
                                }}
                            >
                                <th style={{ padding: "14px 16px" }}>Order #</th>
                                <th style={{ padding: "14px 16px" }}>Customer</th>
                                <th style={{ padding: "14px 16px" }}>Items</th>
                                <th style={{ padding: "14px 16px" }}>Total</th>
                                <th style={{ padding: "14px 16px" }}>Date</th>
                                <th style={{ padding: "14px 16px" }}>Status</th>
                                <th style={{ padding: "14px 16px" }}>Update Status</th>
                                <th style={{ padding: "14px 16px" }}>Inspect</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map((order) => {
                                const badgeStyle = getStatusBadgeStyle(order.status);
                                return (
                                    <tr
                                        key={order._id}
                                        style={{
                                            borderBottom: "1px solid #f1f5f9",
                                            background:
                                                selectedOrder?._id === order._id
                                                    ? "#F8F7FF"
                                                    : "#ffffff"
                                        }}
                                    >
                                        <td style={{ padding: "14px 16px", fontWeight: 700 }}>
                                            {order.orderNumber}
                                        </td>
                                        <td style={{ padding: "14px 16px" }}>
                                            <div style={{ fontWeight: 600 }}>
                                                {order.customerName}
                                            </div>
                                            <div style={{ fontSize: "12px", color: "#64748b" }}>
                                                {order.email} | {order.phone}
                                            </div>
                                        </td>
                                        <td style={{ padding: "14px 16px" }}>
                                            {(order.items || []).reduce(
                                                (sum, i) => sum + i.quantity,
                                                0
                                            )}{" "}
                                            item(s)
                                        </td>
                                        <td
                                            style={{
                                                padding: "14px 16px",
                                                fontWeight: 700,
                                                color: "#6C35D9"
                                            }}
                                        >
                                            ₹{order.totalAmount}
                                        </td>
                                        <td style={{ padding: "14px 16px" }}>
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: "14px 16px" }}>
                                            <span
                                                style={{
                                                    ...badgeStyle,
                                                    padding: "4px 10px",
                                                    borderRadius: "999px",
                                                    fontSize: "12px",
                                                    fontWeight: 700
                                                }}
                                            >
                                                {order.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: "14px 16px" }}>
                                            <select
                                                value={order.status}
                                                disabled={updatingId === order._id}
                                                onChange={(e) =>
                                                    handleStatusChange(
                                                        order._id,
                                                        e.target.value
                                                    )
                                                }
                                                style={{
                                                    padding: "7px 10px",
                                                    borderRadius: "8px",
                                                    border: "1px solid #cbd5e1",
                                                    fontWeight: 600
                                                }}
                                            >
                                                {ORDER_STATUSES.map((st) => (
                                                    <option key={st} value={st}>
                                                        {st}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td style={{ padding: "14px 16px" }}>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedOrder(order)}
                                                style={{
                                                    padding: "7px 12px",
                                                    borderRadius: "8px",
                                                    border: "none",
                                                    background:
                                                        "linear-gradient(90deg, #6C35D9, #3987F5)",
                                                    color: "#ffffff",
                                                    fontWeight: 600,
                                                    cursor: "pointer"
                                                }}
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Order Inspection Drawer / Panel */}
            {selectedOrder && (
                <div
                    className="profile-card"
                    style={{
                        marginTop: "26px",
                        border: "2px solid #6C35D9"
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "12px",
                            marginBottom: "16px"
                        }}
                    >
                        <h2 style={{ color: "#4520A8" }}>
                            Order Details — {selectedOrder.orderNumber}
                        </h2>
                        <button
                            type="button"
                            onClick={() => setSelectedOrder(null)}
                            style={{
                                padding: "8px 14px",
                                borderRadius: "8px",
                                border: "none",
                                background: "#EDE3FF",
                                color: "#4520A8",
                                fontWeight: 700,
                                cursor: "pointer"
                            }}
                        >
                            Close Details
                        </button>
                    </div>

                    <div className="profile-grid">
                        <div className="profile-card">
                            <h3>Customer Information</h3>
                            <p style={{ fontSize: "15px" }}>
                                Name: {selectedOrder.customerName}
                            </p>
                            <p style={{ fontSize: "14px", fontWeight: 400, marginTop: "6px" }}>
                                Email: {selectedOrder.email}
                            </p>
                            <p style={{ fontSize: "14px", fontWeight: 400, marginTop: "4px" }}>
                                Phone: {selectedOrder.phone}
                            </p>
                        </div>

                        <div className="profile-card">
                            <h3>Delivery Address</h3>
                            <p style={{ fontSize: "15px" }}>
                                {selectedOrder.deliveryAddress?.addressLine || "—"}
                            </p>
                            {selectedOrder.deliveryAddress?.landmark && (
                                <p style={{ fontSize: "14px", fontWeight: 400, marginTop: "4px" }}>
                                    Landmark: {selectedOrder.deliveryAddress.landmark}
                                </p>
                            )}
                            <p style={{ fontSize: "14px", fontWeight: 400, marginTop: "6px" }}>
                                {[
                                    selectedOrder.deliveryAddress?.city,
                                    selectedOrder.deliveryAddress?.state
                                ]
                                    .filter(Boolean)
                                    .join(", ") || "—"}
                            </p>
                            <p style={{ fontSize: "14px", fontWeight: 400, marginTop: "4px" }}>
                                PIN Code: {selectedOrder.deliveryAddress?.pincode || "—"}
                            </p>
                        </div>
                    </div>

                    <h3 style={{ marginTop: "20px", marginBottom: "12px", color: "#4520A8" }}>
                        Ordered Items (Total: ₹{selectedOrder.totalAmount})
                    </h3>

                    <div className="profile-grid">
                        {(selectedOrder.items || []).map((item, idx) => (
                            <div className="profile-card" key={idx}>
                                {item.image && (
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        style={{
                                            width: "100%",
                                            height: "110px",
                                            objectFit: "contain",
                                            marginBottom: "10px"
                                        }}
                                    />
                                )}
                                <h3>{item.name}</h3>
                                <p style={{ fontSize: "14px" }}>
                                    ₹{item.price} × {item.quantity} = ₹
                                    {item.price * item.quantity}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminOrders;