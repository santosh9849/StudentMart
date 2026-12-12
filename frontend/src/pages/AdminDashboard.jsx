import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import productAPI from "../productAPI";

function getInitials(name = "") {
    const parts = String(name || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    if (parts.length === 0) return "U";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function AdminDashboard() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalCustomers: 0,
        totalAdmins: 0,
        totalProducts: 0,
        totalOrders: 0
    });
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const storedUser = (() => {
        try {
            return JSON.parse(localStorage.getItem("user") || "null");
        } catch {
            return null;
        }
    })();

    useEffect(() => {
        const loadAdminData = async () => {
            const errors = [];

            const [statsResult, productsResult, customersResult] = await Promise.allSettled([
                API.get("/admin-stats"),
                productAPI.get("/"),
                API.get("/all")
            ]);

            if (statsResult.status === "fulfilled") {
                setStats((prev) => ({ ...prev, ...(statsResult.value.data || {}) }));
            } else {
                errors.push(
                    statsResult.reason?.response?.data?.message || "Could not load admin stats."
                );
            }

            if (productsResult.status === "fulfilled") {
                const pData = productsResult.value.data;
                const list = Array.isArray(pData)
                    ? pData
                    : Array.isArray(pData?.products)
                    ? pData.products
                    : [];
                setProducts(list);
            } else {
                errors.push(
                    productsResult.reason?.response?.data?.message || "Could not load products."
                );
            }

            if (customersResult.status === "fulfilled") {
                const cData = customersResult.value.data;
                const allUsers = Array.isArray(cData)
                    ? cData
                    : Array.isArray(cData?.users)
                    ? cData.users
                    : [];
                const onlyCustomers = allUsers.filter(
                    (u) => String(u?.role || "customer").trim().toLowerCase() !== "admin"
                );
                setCustomers(onlyCustomers);
            } else {
                errors.push(
                    customersResult.reason?.response?.data?.message || "Could not load customers."
                );
            }

            if (errors.length > 0) {
                setError(`Failed to load Admin Dashboard data: ${errors.join(" • ")}`);
            }

            setLoading(false);
        };

        loadAdminData();
    }, []);

    if (loading) {
        return <h2 className="loading">Loading Admin Dashboard...</h2>;
    }

    const categoryCounts = products.reduce((acc, item) => {
        if (item?.category) {
            acc[item.category] = (acc[item.category] || 0) + 1;
        }
        return acc;
    }, {});

    const uniqueCategories = Object.keys(categoryCounts);

    const recentProducts = [...products]
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 5);

    const totalProductsCount = products.length || stats.totalProducts || 0;
    const totalCustomersCount = customers.length || stats.totalCustomers || 0;
    const totalOrdersCount = stats.totalOrders || 0;

    return (
        <div
            style={{
                maxWidth: "1240px",
                margin: "0 auto",
                padding: "18px 20px 48px",
                color: "#1B1826"
            }}
        >
            <div
                style={{
                    background: "#FCF6F3",
                    border: "1px solid #EFE4DF",
                    borderRadius: "20px",
                    padding: "26px 28px",
                    boxShadow: "0 12px 32px rgba(42, 24, 18, 0.06)"
                }}
            >
                {/* Top Header */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        flexWrap: "wrap",
                        gap: "16px",
                        marginBottom: "22px"
                    }}
                >
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                        <div
                            style={{
                                width: "30px",
                                height: "30px",
                                borderRadius: "8px",
                                background: "#5C1700",
                                color: "#FFFFFF",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: 800,
                                fontSize: "14px",
                                marginTop: "3px",
                                flexShrink: 0
                            }}
                        >
                            A
                        </div>
                        <div>
                            <h1
                                style={{
                                    margin: 0,
                                    fontSize: "26px",
                                    fontWeight: 800,
                                    color: "#1B1826",
                                    letterSpacing: "-0.02em"
                                }}
                            >
                                Admin Control Center
                            </h1>
                            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#6E6674" }}>
                                Welcome back, {storedUser?.name || "Admin"}. Manage products, categories, and registered customers.
                            </p>
                        </div>
                    </div>

                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <button
                            type="button"
                            onClick={() => navigate("/products#add-product")}
                            style={{
                                background: "#5C1700",
                                color: "#FFFFFF",
                                border: "none",
                                borderRadius: "8px",
                                padding: "8px 14px",
                                fontSize: "12.5px",
                                fontWeight: 700,
                                cursor: "pointer"
                            }}
                        >
                            + Add New Product
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate("/products#manage-products")}
                            style={{
                                background: "#FFFFFF",
                                color: "#2A2430",
                                border: "1px solid #E4D9D4",
                                borderRadius: "8px",
                                padding: "8px 14px",
                                fontSize: "12.5px",
                                fontWeight: 600,
                                cursor: "pointer"
                            }}
                        >
                            Manage Products
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate("/profile")}
                            style={{
                                background: "#F9ECE8",
                                color: "#3A2520",
                                border: "1px solid #EBD8D2",
                                borderRadius: "8px",
                                padding: "8px 14px",
                                fontSize: "12.5px",
                                fontWeight: 600,
                                cursor: "pointer"
                            }}
                        >
                            My Profile
                        </button>
                    </div>
                </div>

                {error && (
                    <p
                        className="error-message"
                        style={{
                            margin: "0 0 16px",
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

                {/* 4 KPI Summary Cards */}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                        gap: "14px",
                        marginBottom: "24px"
                    }}
                >
                    <div
                        style={{
                            background: "#FFFFFF",
                            border: "1px solid #EFE5E0",
                            borderRadius: "12px",
                            padding: "14px 16px"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "11.5px",
                                fontWeight: 600,
                                color: "#6E6674"
                            }}
                        >
                            <span>Total Products</span>
                            <span style={{ color: "#8B5E3C" }}>{"\u25A3"}</span>
                        </div>
                        <div
                            style={{
                                marginTop: "10px",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "baseline"
                            }}
                        >
                            <span style={{ fontSize: "24px", fontWeight: 800, color: "#1B1826" }}>
                                {totalProductsCount}
                            </span>
                            <span style={{ fontSize: "11px", color: "#8C8494" }}>In catalog</span>
                        </div>
                    </div>

                    <div
                        style={{
                            background: "#FFFFFF",
                            border: "1px solid #EFE5E0",
                            borderRadius: "12px",
                            padding: "14px 16px"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "11.5px",
                                fontWeight: 600,
                                color: "#6E6674"
                            }}
                        >
                            <span>Total Customers</span>
                            <span style={{ color: "#0B6B64" }}>{"\u263B"}</span>
                        </div>
                        <div
                            style={{
                                marginTop: "10px",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "baseline"
                            }}
                        >
                            <span style={{ fontSize: "24px", fontWeight: 800, color: "#1B1826" }}>
                                {totalCustomersCount}
                            </span>
                            <span style={{ fontSize: "11px", color: "#8C8494" }}>Registered</span>
                        </div>
                    </div>

                    <div
                        style={{
                            background: "#FFFFFF",
                            border: "1px solid #EFE5E0",
                            borderRadius: "12px",
                            padding: "14px 16px"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "11.5px",
                                fontWeight: 600,
                                color: "#6E6674"
                            }}
                        >
                            <span>Product Categories</span>
                            <span style={{ color: "#0B6B64" }}>{"\u25C8"}</span>
                        </div>
                        <div
                            style={{
                                marginTop: "10px",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "baseline"
                            }}
                        >
                            <span style={{ fontSize: "24px", fontWeight: 800, color: "#1B1826" }}>
                                {uniqueCategories.length}
                            </span>
                            <span style={{ fontSize: "11px", color: "#8C8494" }}>Active groups</span>
                        </div>
                    </div>

                    <div
                        style={{
                            background: "#FFFFFF",
                            border: "1px solid #EFE5E0",
                            borderRadius: "12px",
                            padding: "14px 16px"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "11.5px",
                                fontWeight: 600,
                                color: "#6E6674"
                            }}
                        >
                            <span>Total Orders</span>
                            <span style={{ color: "#5C1700" }}>{"\u2630"}</span>
                        </div>
                        <div
                            style={{
                                marginTop: "10px",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "baseline"
                            }}
                        >
                            <span style={{ fontSize: "24px", fontWeight: 800, color: "#1B1826" }}>
                                {totalOrdersCount}
                            </span>
                            <span style={{ fontSize: "11px", color: "#8C8494" }}>
                                {totalOrdersCount === 0 ? "Awaiting orders" : "Total orders"}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Categories & Recently Added Products */}
                <h2
                    style={{
                        margin: "0 0 12px",
                        fontSize: "15px",
                        fontWeight: 700,
                        color: "#1B1826"
                    }}
                >
                    Categories &amp; Recently Added Products
                </h2>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                        gap: "16px",
                        marginBottom: "24px"
                    }}
                >
                    <div
                        style={{
                            background: "#FFFFFF",
                            border: "1px solid #EFE5E0",
                            borderRadius: "14px",
                            padding: "16px 18px"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginBottom: "12px"
                            }}
                        >
                            <span style={{ fontSize: "13px", fontWeight: 700, color: "#1B1826" }}>
                                Active Categories
                            </span>
                            <span
                                style={{
                                    background: "#F7D9D9",
                                    color: "#8B3A3A",
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    padding: "2px 8px",
                                    borderRadius: "999px"
                                }}
                            >
                                {uniqueCategories.length}
                            </span>
                        </div>

                        {uniqueCategories.length === 0 ? (
                            <p style={{ margin: 0, fontSize: "12.5px", color: "#7C7484" }}>
                                No categories yet
                            </p>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                {uniqueCategories.map((catName) => {
                                    const count = categoryCounts[catName] || 0;
                                    return (
                                        <div
                                            key={catName}
                                            style={{
                                                background: "#FCF3F0",
                                                border: "1px solid #F3E2DC",
                                                borderRadius: "8px",
                                                padding: "9px 12px",
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                                fontSize: "12.5px"
                                            }}
                                        >
                                            <span style={{ fontWeight: 700, color: "#2A2430" }}>
                                                {"\u25A2"} {catName}
                                            </span>
                                            <span style={{ fontSize: "11.5px", color: "#7C7484" }}>
                                                {count} {count === 1 ? "item" : "items"}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div
                        style={{
                            background: "#FFFFFF",
                            border: "1px solid #EFE5E0",
                            borderRadius: "14px",
                            padding: "16px 18px"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginBottom: "10px"
                            }}
                        >
                            <span style={{ fontSize: "13px", fontWeight: 700, color: "#1B1826" }}>
                                Recently Added Products
                            </span>
                            <button
                                type="button"
                                onClick={() => navigate("/products#manage-products")}
                                style={{
                                    background: "transparent",
                                    border: "none",
                                    color: "#7C7484",
                                    fontSize: "11.5px",
                                    fontWeight: 600,
                                    cursor: "pointer"
                                }}
                            >
                                View all
                            </button>
                        </div>

                        {recentProducts.length === 0 ? (
                            <p style={{ margin: 0, fontSize: "12.5px", color: "#7C7484" }}>
                                No products added yet
                            </p>
                        ) : (
                            <div>
                                {recentProducts.map((item, idx) => (
                                    <div
                                        key={item._id}
                                        style={{
                                            padding: "9px 2px",
                                            borderBottom:
                                                idx < recentProducts.length - 1
                                                    ? "1px solid #F3ECE8"
                                                    : "none",
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            gap: "10px"
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "8px",
                                                flexWrap: "wrap"
                                            }}
                                        >
                                            <span
                                                style={{
                                                    fontSize: "12.5px",
                                                    fontWeight: 700,
                                                    color: "#1B1826"
                                                }}
                                            >
                                                {item.name}
                                            </span>
                                            {item.category && (
                                                <span
                                                    style={{
                                                        background: "#D9F2EC",
                                                        color: "#0B6B64",
                                                        fontSize: "10.5px",
                                                        fontWeight: 700,
                                                        padding: "2px 8px",
                                                        borderRadius: "999px"
                                                    }}
                                                >
                                                    {item.category}
                                                </span>
                                            )}
                                        </div>

                                        <span
                                            style={{
                                                fontSize: "12.5px",
                                                fontWeight: 800,
                                                color: "#1B1826",
                                                whiteSpace: "nowrap"
                                            }}
                                        >
                                            {"\u20B9"}
                                            {Number(item.price || 0).toLocaleString("en-IN")}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Customer Directory */}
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
                    <h2 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#1B1826" }}>
                        Customer Directory
                    </h2>
                    <span style={{ fontSize: "11.5px", color: "#7C7484" }}>
                        {customers.length} registered {customers.length === 1 ? "customer" : "customers"}
                    </span>
                </div>

                {customers.length === 0 ? (
                    <div
                        style={{
                            background: "#FFFFFF",
                            border: "1px solid #EFE5E0",
                            borderRadius: "12px",
                            padding: "16px",
                            fontSize: "12.5px",
                            color: "#7C7484"
                        }}
                    >
                        No customers registered yet.
                    </div>
                ) : (
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                            gap: "12px"
                        }}
                    >
                        {customers.map((customer, index) => {
                            const formattedAddr = [
                                customer.location?.addressLine || customer.address,
                                customer.location?.city,
                                customer.location?.pincode
                            ]
                                .filter(Boolean)
                                .join(", ");

                            const avatarTint =
                                index % 2 === 0
                                    ? { bg: "#F7E4DC", fg: "#8A3A24" }
                                    : { bg: "#DCF2EC", fg: "#0B6B64" };

                            return (
                                <div
                                    key={customer._id}
                                    style={{
                                        background: "#FFFFFF",
                                        border: "1px solid #EFE5E0",
                                        borderRadius: "12px",
                                        padding: "14px 16px"
                                    }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "10px",
                                            marginBottom: "10px"
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: "32px",
                                                height: "32px",
                                                borderRadius: "50%",
                                                background: avatarTint.bg,
                                                color: avatarTint.fg,
                                                fontSize: "11.5px",
                                                fontWeight: 800,
                                                display: "inline-flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                flexShrink: 0
                                            }}
                                        >
                                            {getInitials(customer.name)}
                                        </div>
                                        <div style={{ minWidth: 0 }}>
                                            <div
                                                style={{
                                                    fontSize: "13px",
                                                    fontWeight: 700,
                                                    color: "#1B1826",
                                                    whiteSpace: "nowrap",
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis"
                                                }}
                                            >
                                                {customer.name}
                                            </div>
                                            <div
                                                style={{
                                                    fontSize: "11px",
                                                    color: "#7C7484",
                                                    whiteSpace: "nowrap",
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis"
                                                }}
                                            >
                                                {customer.email}
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ fontSize: "11.5px", color: "#5E5866", lineHeight: 1.55 }}>
                                        <div>
                                            {"\u260E"} {customer.phone || "Not provided"}
                                        </div>
                                        <div>
                                            {"\u2302"} {formattedAddr || "Not provided"}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminDashboard;