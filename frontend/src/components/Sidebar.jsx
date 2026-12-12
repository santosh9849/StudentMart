import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Sidebar.css";

function Sidebar({ user, onLogout }) {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    const normalizedRole = String(user?.role || "customer").trim().toLowerCase();
    const role = normalizedRole === "admin" || normalizedRole === "administrator"
        ? "admin"
        : "customer";

    const adminItems = [
        { label: "\u25A3 Dashboard", path: "/admin", icon: "" },
        { label: "\u263A My Profile", path: "/profile", icon: "" },
        { label: "Product Management", path: "/products", icon: "" },
        { label: "Add Product", path: "/products?view=add", icon: "" },
        { label: "Order Management", path: "/admin/orders", icon: "" },
        { label: "Contact", path: "/contact", icon: "" },
        { label: "\u21BB Change Password", path: "/change-password", icon: "" }
    ];

    const customerItems = [
        { label: "\u25A3 Dashboard", path: "/dashboard", icon: "" },
        { label: "\u263A My Profile", path: "/profile", icon: "" },
        { label: "\u25A4 Products", path: "/products", icon: "" },
        { label: "\u2661 Wishlist", path: "/wishlist", icon: "" },
        { label: "\u2726 Shopping Cart", path: "/cart", icon: "" },
        { label: "\u2630 My Orders", path: "/orders", icon: "" },
        { label: "\u2605 Student Offers", path: "/offers", icon: "" },
        { label: "\u21BB Change Password", path: "/change-password", icon: "" }
    ];

    const navItems = role === "admin" ? adminItems : customerItems;

    useEffect(() => {
        document.documentElement.style.setProperty(
            "--studentmart-sidebar-width",
            collapsed ? "88px" : "310px"
        );
        return () => {
            document.documentElement.style.removeProperty("--studentmart-sidebar-width");
        };
    }, [collapsed]);

    const handleLogoutClick = () => {
        setMobileOpen(false);
        if (onLogout) {
            onLogout();
        } else {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.dispatchEvent(new Event("auth-change"));
            navigate("/login");
        }
    };

    const isItemActive = (itemPath) => {
        const currentFull = `${location.pathname}${location.search}`;
        if (itemPath === "/products") {
            return location.pathname === "/products" && !location.search;
        }
        return currentFull === itemPath;
    };

    return (
        <div className="sidebar-shell">
            <button
                type="button"
                className="mobile-menu-btn"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label="Toggle Menu"
            >
                {mobileOpen ? " Close" : " Menu"}
            </button>

            <div
                className={`sidebar-backdrop ${mobileOpen ? "open" : ""}`}
                onClick={() => setMobileOpen(false)}
            />

            <aside
                className={`sidebar ${collapsed ? "collapsed" : ""} ${
                    mobileOpen ? "mobile-open" : ""
                }`}
            >
                <div>
                    <div className="sidebar-header">
                        <Link
                            to="/"
                            className="sidebar-brand"
                            onClick={() => setMobileOpen(false)}
                            title="StudentMart"
                        >
                            {collapsed ? "SM" : "StudentMart"}
                        </Link>

                        <button
                            type="button"
                            className="sidebar-collapse-btn"
                            onClick={() => setCollapsed((prev) => !prev)}
                            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                            aria-label="Collapse sidebar"
                        >
                            {collapsed ? "" : ""}
                        </button>
                    </div>

                    {!collapsed && (
                        <div className="sidebar-role-badge">
                            {role === "admin" ? "Admin Portal" : "Student Portal"}
                        </div>
                    )}

                    <nav className="sidebar-nav" aria-label="Sidebar Navigation">
                        {navItems.map((item) => (
                            <Link
                                key={item.label}
                                to={item.path}
                                className={`sidebar-link ${
                                    isItemActive(item.path) ? "active" : ""
                                }`}
                                onClick={() => setMobileOpen(false)}
                                title={item.label}
                            >
                                <span className="sidebar-icon">{item.icon}</span>
                                {!collapsed && <span>{item.label}</span>}
                            </Link>
                        ))}
                    </nav>
                </div>

                <div className="sidebar-footer">
                    <button
                        type="button"
                        className="sidebar-logout-btn"
                        onClick={handleLogoutClick}
                        title="Logout"
                    >
                        <span className="sidebar-icon"></span>
                        {!collapsed && <span>Logout</span>}
                    </button>
                </div>
            </aside>
        </div>
    );
}

export default Sidebar;




