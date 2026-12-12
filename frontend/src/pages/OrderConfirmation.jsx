import { useLocation, useNavigate } from "react-router-dom";

function OrderConfirmation() {
    const location = useLocation();
    const navigate = useNavigate();

    const order = location.state?.order;

    if (!order) {
        return (
            <div className="dashboard-container">
                <div className="profile-card">
                    <h2>Order details not found.</h2>
                    <div className="dashboard-actions">
                        <button type="button" onClick={() => navigate("/products")}>
                            Continue Shopping
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const addr = order.deliveryAddress || order.address || "";
    const formattedAddress =
        typeof addr === "string"
            ? addr
            : [addr.addressLine, addr.landmark, addr.city, addr.state, addr.pincode]
                  .filter(Boolean)
                  .join(", ");

    return (
        <div className="dashboard-container">
            <div className="welcome-banner">
                <h1>Order Placed Successfully!</h1>
                <p>Thank you for shopping with StudentMart.</p>
            </div>

            <div className="profile-card">
                <h3>Order Summary</h3>
                <p style={{ marginTop: "8px" }}>
                    Order Number: {order.orderNumber || order._id}
                </p>
                <p style={{ marginTop: "8px" }}>
                    Customer Name: {order.customerName || "—"}
                </p>
                {formattedAddress && (
                    <p style={{ marginTop: "8px", fontSize: "14px", fontWeight: 400 }}>
                        Delivery Address: {formattedAddress}
                    </p>
                )}
                <p style={{ marginTop: "8px", color: "#6C35D9" }}>
                    Total Amount: ₹{Number(order.totalAmount || 0)}
                </p>
                <p style={{ marginTop: "8px" }}>
                    Order Status: {order.status || "Pending"}
                </p>

                <h3 style={{ marginTop: "20px" }}>Ordered Products</h3>
                {(order.items || []).map((item, index) => {
                    const name = item.product?.name || item.name || "Product";
                    const price = Number(item.product?.price ?? item.price ?? 0);
                    const qty = Number(item.quantity || 1);
                    return (
                        <p key={item._id || index} style={{ fontSize: "15px", marginTop: "6px" }}>
                            {name} × {qty} — ₹{price * qty}
                        </p>
                    );
                })}

                <div className="dashboard-actions">
                    <button type="button" onClick={() => navigate("/orders")}>
                        View My Orders
                    </button>
                    <button type="button" onClick={() => navigate("/products")}>
                        Continue Shopping
                    </button>
                </div>
            </div>
        </div>
    );
}

export default OrderConfirmation;