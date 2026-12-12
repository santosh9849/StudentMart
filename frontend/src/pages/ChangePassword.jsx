import { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

function ChangePassword() {
    const [formData, setFormData] = useState({
        oldPassword: "",
        newPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [success, setSuccess] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setSuccess(false);

        if (formData.newPassword.length < 8) {
            setMessage("New password must be at least 8 characters.");
            return;
        }

        try {
            const token = localStorage.getItem("token");

            const response = await API.put(
                "/change-password",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setMessage(response.data.message || "Password changed successfully!");
            setSuccess(true);

            setFormData({
                oldPassword: "",
                newPassword: ""
            });
        } catch (error) {
            setMessage(error.response?.data?.message || "Password change failed");
        }
    };

    return (
        <div className="sm-cp-shell">
            <div className="sm-cp-card">
                <div className="sm-cp-icon-badge" aria-hidden="true">
                    {"\u21BB"}
                </div>

                <h2 className="sm-cp-title">Change Password</h2>
                <p className="sm-cp-subtitle">
                    Keep your account secure with a strong password.
                </p>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: "14px" }}>
                        <label className="sm-cp-label" htmlFor="oldPassword">
                            Current Password
                        </label>
                        <input
                            id="oldPassword"
                            className="sm-cp-input"
                            type={showPassword ? "text" : "password"}
                            name="oldPassword"
                            placeholder="Enter current password"
                            value={formData.oldPassword}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label className="sm-cp-label" htmlFor="newPassword">
                            New Password
                        </label>
                        <input
                            id="newPassword"
                            className="sm-cp-input"
                            type={showPassword ? "text" : "password"}
                            name="newPassword"
                            placeholder="Enter new password"
                            value={formData.newPassword}
                            onChange={handleChange}
                            minLength={8}
                            required
                        />
                        <div className="sm-cp-hint">
                            Use at least 8 characters combining letters, numbers, or symbols.
                        </div>
                    </div>

                    <label className="sm-cp-checkbox-row">
                        <input
                            type="checkbox"
                            checked={showPassword}
                            onChange={(e) => setShowPassword(e.target.checked)}
                        />
                        <span>Show passwords</span>
                    </label>

                    <button type="submit" className="sm-cp-btn-primary">
                        <span>{"\uD83D\uDEE1"}</span>
                        <span>Update Password</span>
                    </button>
                </form>

                {message && (
                    <p
                        className={success ? "success-message" : "error-message"}
                        style={{
                            marginTop: "12px",
                            marginBottom: "4px",
                            fontSize: "13px",
                            fontWeight: 600,
                            textAlign: "center",
                            color: success ? "#15803D" : "#DC2626"
                        }}
                    >
                        {message}
                    </p>
                )}

                <button
                    type="button"
                    className="sm-cp-btn-secondary"
                    onClick={() => navigate("/dashboard")}
                >
                    <span>{"\u2190"}</span>
                    <span>Back to Dashboard</span>
                </button>
            </div>
        </div>
    );
}

export default ChangePassword;
