import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        phone: "",
        role: "customer",
        adminCode: ""
    });

    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        if (form.password.length < 6) {
            setError("Password must be at least 6 characters long.");
            return;
        }

        if (form.role === "admin" && !form.adminCode.trim()) {
            setError("Please enter the Admin Access Code to register as Admin.");
            return;
        }

        setSubmitting(true);

        try {
            const payload = {
                name: form.name.trim(),
                email: form.email.trim(),
                password: form.password,
                phone: form.phone.trim(),
                role: form.role,
                ...(form.role === "admin" ? { adminCode: form.adminCode.trim() } : {})
            };

            const res = await api.post("/register", payload);

            if (res.data?.token && res.data?.user) {
                localStorage.setItem("token", res.data.token);
                localStorage.setItem("user", JSON.stringify(res.data.user));
                navigate(res.data.user.role === "admin" ? "/admin" : "/dashboard");
                return;
            }

            setMessage(res.data?.message || "Account created! You can now log in.");
            setTimeout(() => navigate("/login"), 1000);
        } catch (err) {
            setError(
                err.response?.data?.message || "Could not create account."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="dashboard-container" style={{ maxWidth: "640px" }}>
            <div className="welcome-banner">
                <h1>Create StudentMart Account</h1>
                <p>Choose whether you are registering as a Customer (Client) or Admin.</p>
            </div>

            <div className="form-container" style={{ width: "520px", maxWidth: "100%", margin: "0 auto" }}>
                <form onSubmit={handleSubmit}>
                    <label>Account Role</label>
                    <select
                        name="role"
                        value={form.role}
                        onChange={handleChange}
                        required
                    >
                        <option value="customer">Customer (Client)</option>
                        <option value="admin">Admin</option>
                    </select>

                    {form.role === "admin" && (
                        <>
                            <label>Admin Access Code</label>
                            <input
                                type="password"
                                name="adminCode"
                                value={form.adminCode}
                                onChange={handleChange}
                                placeholder="Enter Admin Access Code (e.g. STUDENTMART_ADMIN_2026)"
                                required
                            />
                        </>
                    )}

                    <label>Full Name</label>
                    <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Enter full name"
                        required
                    />

                    <label>Email Address</label>
                    <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="Enter email address"
                        required
                    />

                    <label>Phone Number (Optional)</label>
                    <input
                        type="text"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+91 9876543210"
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        placeholder="Create a password"
                        required
                    />

                    <button type="submit" disabled={submitting} style={{ marginTop: "16px" }}>
                        {submitting
                            ? "Creating Account..."
                            : form.role === "admin"
                            ? "Register as Admin"
                            : "Register as Customer (Client)"}
                    </button>
                </form>

                {message && <p className="success-message">{message}</p>}
                {error && <p className="error-message">{error}</p>}

                <p style={{ marginTop: "16px", textAlign: "center", fontSize: "14px" }}>
                    Already have an account?{" "}
                    <Link to="/login" style={{ color: "#4520A8", fontWeight: 700 }}>
                        Login here
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default Register;
