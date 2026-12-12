import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

function normalizeRole(rawRole) {
    const val = String(rawRole || "customer").trim().toLowerCase();
    if (val === "admin" || val === "administrator") return "admin";
    return "customer";
}

function Login() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await api.post("/login", {
                email: form.email.trim(),
                password: form.password
            });

            const token = res.data?.token;
            const rawUser = res.data?.user || {};

            if (!token) {
                setError("Authentication token missing from server response.");
                setLoading(false);
                return;
            }

            const role = normalizeRole(rawUser.role);
            const normalizedUser = {
                ...rawUser,
                role
            };

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(normalizedUser));
            window.dispatchEvent(new Event("auth-change"));

            navigate(role === "admin" ? "/admin" : "/dashboard", { replace: true });
        } catch (err) {
            const serverMsg =
                err.response?.data?.message ||
                (err.code === "ERR_NETWORK"
                    ? "Cannot reach backend server on http://localhost:5000. Make sure the backend is running."
                    : "Login failed. Please check your email and password.");
            setError(serverMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                width: "100%",
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "32px 16px",
                boxSizing: "border-box",
                background:
                    "radial-gradient(circle at top left, rgba(108, 53, 217, 0.12), transparent 45%), radial-gradient(circle at bottom right, rgba(57, 135, 245, 0.12), transparent 45%), #F8F7FF"
            }}
        >
            <div
                style={{
                    width: "100%",
                    maxWidth: "440px",
                    background: "#ffffff",
                    borderRadius: "20px",
                    border: "1px solid #EDE3FF",
                    boxShadow: "0 20px 45px rgba(23, 21, 43, 0.08)",
                    padding: "32px 28px"
                }}
            >
                <div style={{ textAlign: "center", marginBottom: "24px" }}>
                    <span
                        style={{
                            display: "inline-block",
                            padding: "4px 12px",
                            borderRadius: "999px",
                            fontSize: "11px",
                            fontWeight: 800,
                            letterSpacing: "0.04em",
                            textTransform: "uppercase",
                            background: "#EDE3FF",
                            color: "#4520A8",
                            marginBottom: "10px"
                        }}
                    >
                        StudentMart Portal
                    </span>
                    <h1
                        style={{
                            margin: 0,
                            fontSize: "26px",
                            fontWeight: 800,
                            background: "linear-gradient(90deg, #6C35D9, #3987F5)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent"
                        }}
                    >
                        Welcome Back
                    </h1>
                    <p
                        style={{
                            margin: "6px 0 0",
                            fontSize: "14px",
                            color: "#64748b"
                        }}
                    >
                        Sign in to access your Customer or Admin workspace
                    </p>
                </div>

                {error && (
                    <div
                        role="alert"
                        style={{
                            marginBottom: "18px",
                            padding: "12px 14px",
                            borderRadius: "12px",
                            background: "#fef2f2",
                            border: "1px solid #fecaca",
                            color: "#b91c1c",
                            fontSize: "13px",
                            fontWeight: 600
                        }}
                    >
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: "grid", gap: "16px" }}>
                    <div>
                        <label
                            htmlFor="login-email"
                            style={{
                                display: "block",
                                fontSize: "13px",
                                fontWeight: 700,
                                color: "#17152B",
                                marginBottom: "6px"
                            }}
                        >
                            Email Address
                        </label>
                        <input
                            id="login-email"
                            type="email"
                            name="email"
                            placeholder="you@example.com"
                            value={form.email}
                            onChange={handleChange}
                            required
                            style={{
                                width: "100%",
                                padding: "11px 14px",
                                borderRadius: "10px",
                                border: "1.5px solid #e2e8f0",
                                fontSize: "14px",
                                outline: "none",
                                boxSizing: "border-box"
                            }}
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="login-password"
                            style={{
                                display: "block",
                                fontSize: "13px",
                                fontWeight: 700,
                                color: "#17152B",
                                marginBottom: "6px"
                            }}
                        >
                            Password
                        </label>
                        <div style={{ position: "relative" }}>
                            <input
                                id="login-password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter your password"
                                value={form.password}
                                onChange={handleChange}
                                required
                                style={{
                                    width: "100%",
                                    padding: "11px 64px 11px 14px",
                                    borderRadius: "10px",
                                    border: "1.5px solid #e2e8f0",
                                    fontSize: "14px",
                                    outline: "none",
                                    boxSizing: "border-box"
                                }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                style={{
                                    position: "absolute",
                                    right: "10px",
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    border: "none",
                                    background: "transparent",
                                    color: "#4520A8",
                                    fontWeight: 700,
                                    fontSize: "12px",
                                    cursor: "pointer"
                                }}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            marginTop: "6px",
                            width: "100%",
                            padding: "12px 16px",
                            borderRadius: "12px",
                            border: "none",
                            background: "linear-gradient(90deg, #6C35D9, #3987F5)",
                            color: "#ffffff",
                            fontSize: "15px",
                            fontWeight: 700,
                            cursor: loading ? "not-allowed" : "pointer",
                            opacity: loading ? 0.75 : 1,
                            boxShadow: "0 8px 20px rgba(108, 53, 217, 0.25)"
                        }}
                    >
                        {loading ? "Signing in..." : "Login"}
                    </button>
                </form>

                <div
                    style={{
                        marginTop: "22px",
                        paddingTop: "16px",
                        borderTop: "1px solid #f1f5f9",
                        textAlign: "center",
                        fontSize: "13.5px",
                        color: "#475569"
                    }}
                >
                    New to StudentMart?{" "}
                    <Link
                        to="/register"
                        style={{
                            color: "#4520A8",
                            fontWeight: 700,
                            textDecoration: "none"
                        }}
                    >
                        Create an Account
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default Login;