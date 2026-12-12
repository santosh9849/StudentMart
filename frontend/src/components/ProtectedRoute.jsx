import { Navigate, Outlet, useLocation } from "react-router-dom";

function normalizeRole(rawRole) {
    const cleaned = String(rawRole || "").trim().toLowerCase();
    if (cleaned === "admin" || cleaned === "administrator") return "admin";
    if (!cleaned) return "";
    return "customer";
}

function ProtectedRoute({ allowedRoles = [] }) {
    const location = useLocation();
    const token = localStorage.getItem("token");

    let user = null;
    try {
        user = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        user = null;
    }

    if (!token || !user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    const userRole = normalizeRole(user.role);
    const normalizedAllowed = allowedRoles.map(normalizeRole);

    if (normalizedAllowed.length > 0 && !normalizedAllowed.includes(userRole)) {
        return (
            <Navigate
                to={userRole === "admin" ? "/admin" : "/dashboard"}
                replace
            />
        );
    }

    return <Outlet />;
}

export default ProtectedRoute;