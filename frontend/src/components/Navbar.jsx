import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

function Navbar({ user, onLogout, withSidebar = false }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(() =>
        typeof window !== "undefined" ? window.innerWidth <= 768 : false
    );
    const dropdownRef = useRef(null);

    const isAuthenticated = Boolean(user);
    const isAdmin = user?.role === "admin";
    const roleLabel = isAdmin ? "Admin" : "Customer";

    const initials = (user?.name || "U")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("");

    const savedLocation = [
        user?.location?.addressLine || user?.address,
        user?.location?.city,
        user?.location?.pincode
    ]
        .filter(Boolean)
        .join(", ");

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 768);
        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    useEffect(() => {
        setMenuOpen(false);
    }, [location.pathname, location.search]);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, []);

    const handleLogout = () => {
        setMenuOpen(false);
        if (onLogout) {
            onLogout();
        } else {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login");
        }
    };

    const isActiveLink = (path) =>
        path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

    const navLinkStyle = (path) => {
        const active = isActiveLink(path);
        if (!withSidebar && active) {
            return {
                textDecoration: "none",
                color: "#FFFFFF",
                background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
                fontWeight: 700,
                fontSize: "15.5px",
                padding: "8px 18px",
                borderRadius: "999px",
                display: "inline-flex",
                alignItems: "center",
                gap: "7px",
                boxShadow: "0 4px 12px rgba(79, 70, 229, 0.28)",
                transition: "all 0.18s ease"
            };
        }
        return {
            textDecoration: "none",
            color: active ? "#08216B" : "#334155",
            background: active ? "#EEF3FF" : "transparent",
            fontWeight: active ? 700 : 600,
            fontSize: "15.5px",
            padding: "8px 14px",
            borderRadius: "999px",
            display: "inline-flex",
            alignItems: "center",
            gap: "7px",
            transition: "all 0.18s ease"
        };
    };

    const headerMarginLeft = withSidebar && !isMobile
        ? "var(--studentmart-sidebar-width, 310px)"
        : "0";

    return (
        <header
            style={{
                position: "sticky",
                top: 0,
                zIndex: 900,
                background: "rgba(255, 255, 255, 0.96)",
                backdropFilter: "blur(8px)",
                borderBottom: "1px solid #E2E8F0",
                boxShadow: "0 2px 12px rgba(15, 23, 42, 0.04)",
                padding: isMobile ? "10px 14px 10px 76px" : "12px 28px",
                marginLeft: headerMarginLeft,
                width: withSidebar && !isMobile
                    ? "calc(100% - var(--studentmart-sidebar-width, 310px))"
                    : "100%",
                transition: "margin-left 0.2s ease, width 0.2s ease, padding 0.2s ease",
                boxSizing: "border-box"
            }}
        >
            <div
                style={{
                    width: "100%",
                    maxWidth: "100%",
                    margin: withSidebar ? "0" : "0 auto",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "12px"
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: "22px", flexWrap: "wrap" }}>
                    {(!withSidebar || isMobile) && (
                        <Link
                            to="/"
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "10px",
                                fontSize: isMobile ? "20px" : "23px",
                                fontWeight: 800,
                                textDecoration: "none",
                                color: "#1E1B4B",
                                letterSpacing: "-0.02em"
                            }}
                        >
                            <span
                                style={{
                                    width: "36px",
                                    height: "36px",
                                    borderRadius: "10px",
                                    background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                                    color: "#FFFFFF",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: "17px",
                                    boxShadow: "0 4px 10px rgba(99, 102, 241, 0.25)"
                                }}
                            >
                                {"\uD83D\uDECD"}
                            </span>
                            <span>StudentMart</span>
                        </Link>
                    )}

                    <nav style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <Link to="/" style={navLinkStyle("/")}>
                            <span>{"\u2302"}</span>
                            <span>Home</span>
                        </Link>
                        <Link to="/products" style={navLinkStyle("/products")}>
                            <span>{"\u25A4"}</span>
                            <span>Products</span>
                        </Link>
                        {isAuthenticated && !isAdmin && (
                            <Link to="/offers" style={navLinkStyle("/offers")}>
                                <span>{"\u2605"}</span>
                                <span>Offers</span>
                            </Link>
                        )}
                        <Link to="/contact" style={navLinkStyle("/contact")}>
                            <span>{"\u2709"}</span>
                            <span>Contact</span>
                        </Link>
                    </nav>
                </div>

                {isAuthenticated ? (
                    <div ref={dropdownRef} style={{ position: "relative" }}>
                        <button
                            type="button"
                            onClick={() => setMenuOpen((prev) => !prev)}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                                padding: "5px 14px 5px 6px",
                                borderRadius: "999px",
                                border: "1px solid #CBD5E1",
                                background: "#F8FAFC",
                                boxShadow: "0 1px 3px rgba(15, 23, 42, 0.04)",
                                cursor: "pointer"
                            }}
                            title="View Account Holder Details"
                        >
                            <span
                                style={{
                                    width: "34px",
                                    height: "34px",
                                    borderRadius: "50%",
                                    background: "#08216B",
                                    color: "#FFFFFF",
                                    fontWeight: 700,
                                    fontSize: "13px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center"
                                }}
                            >
                                {initials}
                            </span>

                            <span style={{ textAlign: "left", lineHeight: 1.25 }}>
                                <span style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#0F172A" }}>
                                    {user.name}
                                </span>
                                <span
                                    style={{
                                        display: "inline-block",
                                        fontSize: "11px",
                                        fontWeight: 600,
                                        color: isAdmin ? "#08216B" : "#475569"
                                    }}
                                >
                                    {roleLabel} Account {"\u25BE"}
                                </span>
                            </span>
                        </button>

                        {menuOpen && (
                            <div
                                style={{
                                    position: "absolute",
                                    right: 0,
                                    top: "calc(100% + 10px)",
                                    width: "300px",
                                    maxWidth: "calc(100vw - 24px)",
                                    background: "#FFFFFF",
                                    borderRadius: "14px",
                                    border: "1px solid #E2E8F0",
                                    boxShadow: "0 16px 36px rgba(15, 23, 42, 0.14)",
                                    padding: "16px",
                                    zIndex: 1000
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        marginBottom: "8px"
                                    }}
                                >
                                    <span
                                        style={{
                                            fontSize: "11px",
                                            fontWeight: 700,
                                            textTransform: "uppercase",
                                            padding: "3px 10px",
                                            borderRadius: "999px",
                                            background: "#EEF3FF",
                                            color: "#08216B"
                                        }}
                                    >
                                        {roleLabel}
                                    </span>
                                    <span style={{ fontSize: "11px", color: "#64748B" }}>
                                        Active Session
                                    </span>
                                </div>

                                <div style={{ fontWeight: 800, fontSize: "15.5px", color: "#0F172A" }}>
                                    {user.name}
                                </div>
                                <div style={{ fontSize: "13px", color: "#475569", marginTop: "2px" }}>
                                    {user.email}
                                </div>
                                {user.phone && (
                                    <div style={{ fontSize: "12px", color: "#475569", marginTop: "4px" }}>
                                        Phone: {user.phone}
                                    </div>
                                )}
                                <div style={{ fontSize: "12px", color: "#475569", marginTop: "4px" }}>
                                    Location: {savedLocation || "Not set yet"}
                                </div>

                                <hr style={{ margin: "12px 0", border: "none", borderTop: "1px solid #E2E8F0" }} />

                                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMenuOpen(false);
                                            navigate("/profile");
                                        }}
                                        style={{
                                            padding: "9px 12px",
                                            borderRadius: "9px",
                                            border: "none",
                                            background: "#08216B",
                                            color: "#FFFFFF",
                                            fontWeight: 600,
                                            cursor: "pointer"
                                        }}
                                    >
                                        Open My Profile & Details
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMenuOpen(false);
                                            navigate(isAdmin ? "/admin" : "/dashboard");
                                        }}
                                        style={{
                                            padding: "8px 12px",
                                            borderRadius: "9px",
                                            border: "1px solid #CBD5E1",
                                            background: "#F8FAFC",
                                            color: "#08216B",
                                            fontWeight: 600,
                                            cursor: "pointer"
                                        }}
                                    >
                                        Go to {roleLabel} Dashboard
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        style={{
                                            padding: "8px 12px",
                                            borderRadius: "9px",
                                            border: "none",
                                            background: "#FEE2E2",
                                            color: "#DC2626",
                                            fontWeight: 700,
                                            cursor: "pointer"
                                        }}
                                    >
                                        Logout
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                        <Link
                            to="/login"
                            style={{
                                padding: "8px 16px",
                                borderRadius: "999px",
                                textDecoration: "none",
                                color: "#1E293B",
                                fontWeight: 600,
                                fontSize: "14.5px",
                                background: "#FFFFFF",
                                border: "1px solid #CBD5E1",
                                boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "7px"
                            }}
                        >
                            <span>{"\uD83D\uDC64"}</span>
                            <span>Student Portal {"\u2192"}</span>
                        </Link>
                        <Link
                            to="/register"
                            style={{
                                padding: "8px 14px",
                                borderRadius: "999px",
                                textDecoration: "none",
                                color: "#08216B",
                                fontWeight: 700,
                                fontSize: "14px",
                                background: "#EEF3FF"
                            }}
                        >
                            Register
                        </Link>
                    </div>
                )}
            </div>
        </header>
    );
}

export default Navbar;