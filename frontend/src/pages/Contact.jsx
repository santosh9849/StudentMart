import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getApiBaseUrl } from "../apiBase";

function getStoredUser() {
    const token = localStorage.getItem("token");
    if (!token) return null;
    try {
        return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        return null;
    }
}

const DEFAULT_CONTACT = {
    email: "support@studentmart.edu",
    phone: "+91 9876543210",
    address: "Campus Innovation Hub, Bengaluru, Karnataka",
    hours: "Mon - Sat, 9:00 AM - 6:00 PM",
    facebook: "https://facebook.com",
    instagram: "https://instagram.com",
    linkedin: "https://linkedin.com",
    twitter: "https://x.com",
    website: "https://studentmart.edu"
};

function Contact() {
    const navigate = useNavigate();
    const user = getStoredUser();
    const isAdmin = String(user?.role || "").trim().toLowerCase() === "admin";

    const [contact, setContact] = useState(DEFAULT_CONTACT);
    const [form, setForm] = useState(DEFAULT_CONTACT);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchContact = async () => {
            try {
                const res = await axios.get(getApiBaseUrl("api/contact"));
                const data = res.data?.contact || res.data || {};
                const merged = {
                    email: data.email || DEFAULT_CONTACT.email,
                    phone: data.phone || DEFAULT_CONTACT.phone,
                    address: data.address || DEFAULT_CONTACT.address,
                    hours: data.hours || DEFAULT_CONTACT.hours,
                    facebook: data.facebook || DEFAULT_CONTACT.facebook,
                    instagram: data.instagram || DEFAULT_CONTACT.instagram,
                    linkedin: data.linkedin || DEFAULT_CONTACT.linkedin,
                    twitter: data.twitter || DEFAULT_CONTACT.twitter,
                    website: data.website || DEFAULT_CONTACT.website
                };
                setContact(merged);
                setForm(merged);
            } catch {
                // Fall back to default contact details if backend route returns empty/404
            } finally {
                setLoading(false);
            }
        };

        fetchContact();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSaveContact = async (e) => {
        e.preventDefault();
        if (!isAdmin) return;

        setSaving(true);
        setMessage("");
        setError("");

        try {
            const token = localStorage.getItem("token");
            const res = await axios.put(
                getApiBaseUrl("api/contact"),
                form,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            const saved = res.data?.contact || res.data || form;
            const merged = {
                email: saved.email || form.email,
                phone: saved.phone || form.phone,
                address: saved.address || form.address,
                hours: saved.hours || form.hours,
                facebook: saved.facebook || form.facebook,
                instagram: saved.instagram || form.instagram,
                linkedin: saved.linkedin || form.linkedin,
                twitter: saved.twitter || form.twitter,
                website: saved.website || form.website
            };
            setContact(merged);
            setForm(merged);
            setMessage("Contact & social media details updated successfully!");
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to update contact details."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <h2 className="loading">Loading Contact Details...</h2>;
    }

    const socialLinks = [
        { label: "Facebook", url: contact.facebook, isWebsite: false },
        { label: "Instagram", url: contact.instagram, isWebsite: false },
        { label: "LinkedIn", url: contact.linkedin, isWebsite: false },
        { label: "Twitter / X", url: contact.twitter, isWebsite: false },
        { label: "Website", url: contact.website, isWebsite: true }
    ].filter((item) => Boolean(item.url && item.url.trim()));

    const contactStyles = `
        .sm-contact-page {
            max-width: 1240px;
            margin: 0 auto;
            padding: 18px 20px 48px;
            color: #1B1826;
        }
        .sm-contact-shell {
            background: #FCF6F3;
            border: 1px solid #EFE4DF;
            border-radius: 20px;
            padding: 26px 28px;
            box-shadow: 0 12px 32px rgba(42, 24, 18, 0.06);
        }
        .sm-contact-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            flex-wrap: wrap;
            gap: 16px;
            margin-bottom: 22px;
        }
        .sm-contact-top-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 14px;
            margin-bottom: 22px;
        }
        .sm-contact-summary-card {
            background: #FFFFFF;
            border: 1px solid #EFE5E0;
            border-radius: 12px;
            padding: 14px 16px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            gap: 10px;
        }
        .sm-contact-form-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
            gap: 18px;
            align-items: stretch;
        }
        .sm-contact-panel {
            background: #FFFFFF;
            border: 1px solid #EFE5E0;
            border-radius: 14px;
            padding: 20px 22px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            gap: 16px;
        }
        .sm-contact-panel-header {
            padding-bottom: 12px;
            margin-bottom: 14px;
            border-bottom: 1px solid #F3ECE8;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 10px;
        }
        .sm-contact-field {
            display: flex;
            flex-direction: column;
            gap: 5px;
            margin-bottom: 12px;
            text-align: left;
        }
        .sm-contact-field label {
            font-size: 12px;
            font-weight: 700;
            color: #2A2430;
        }
        .sm-contact-input {
            width: 100%;
            box-sizing: border-box;
            border-radius: 8px;
            border: 1px solid #E5DBD6;
            background: #FFFFFF;
            padding: 9px 12px;
            font-size: 13px;
            color: #1B1826;
            outline: none;
            transition: border-color 120ms ease-out, box-shadow 120ms ease-out;
        }
        .sm-contact-input:focus {
            border-color: #5C1700;
            box-shadow: 0 0 0 2px rgba(92, 23, 0, 0.12);
        }
        .sm-contact-row-2 {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
        }
        @media (max-width: 560px) {
            .sm-contact-shell { padding: 18px 16px; }
            .sm-contact-row-2 { grid-template-columns: 1fr; }
        }
        .sm-contact-chip {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            padding: 4px 10px;
            border-radius: 999px;
            font-size: 11px;
            font-weight: 700;
            text-decoration: none;
            background: #FBF1EE;
            color: #3A2520;
            border: 1px solid #EFE0DA;
        }
        .sm-contact-chip.website {
            background: #D9F2EC;
            color: #0B6B64;
            border-color: #BCE5DC;
        }
    `;

    return (
        <div className="sm-contact-page">
            <style>{contactStyles}</style>

            <div className="sm-contact-shell">
                {/* Header */}
                <div className="sm-contact-header">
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
                            S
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
                                Contact &amp; Social Channels
                            </h1>
                            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#6E6674" }}>
                                {isAdmin
                                    ? "Update StudentMart's official support details and social media links."
                                    : "Reach out to the StudentMart team or connect with us on social media."}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate(isAdmin ? "/admin" : "/dashboard")}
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
                        {"\u2190"} {isAdmin ? "Control Center" : "Dashboard"}
                    </button>
                </div>

                {message && (
                    <p
                        className="success-message"
                        style={{
                            marginBottom: "14px",
                            padding: "10px 14px",
                            borderRadius: "10px",
                            background: "#D9F2EC",
                            color: "#0B6B64",
                            fontSize: "12.5px",
                            fontWeight: 700
                        }}
                    >
                        {message}
                    </p>
                )}
                {error && (
                    <p
                        className="error-message"
                        style={{
                            marginBottom: "14px",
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

                {/* Top 3 Summary Cards */}
                <div className="sm-contact-top-grid">
                    <div className="sm-contact-summary-card">
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "11.5px",
                                fontWeight: 600,
                                color: "#6E6674"
                            }}
                        >
                            <span>Support Email &amp; Phone</span>
                            <span style={{ color: "#8B5E3C" }}>{"\u2709"}</span>
                        </div>
                        <div>
                            <div style={{ fontSize: "13px", fontWeight: 800, color: "#1B1826" }}>
                                {contact.email}
                            </div>
                            <div style={{ fontSize: "11.5px", color: "#7C7484", marginTop: "2px" }}>
                                {contact.phone}
                            </div>
                        </div>
                    </div>

                    <div className="sm-contact-summary-card">
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "11.5px",
                                fontWeight: 600,
                                color: "#6E6674"
                            }}
                        >
                            <span>Campus Address &amp; Hours</span>
                            <span style={{ color: "#6E6674" }}>{"\u23F0"}</span>
                        </div>
                        <div>
                            <div style={{ fontSize: "12.5px", fontWeight: 700, color: "#1B1826" }}>
                                {contact.address}
                            </div>
                            <div style={{ fontSize: "11.5px", color: "#7C7484", marginTop: "2px" }}>
                                {contact.hours}
                            </div>
                        </div>
                    </div>

                    <div className="sm-contact-summary-card">
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "11.5px",
                                fontWeight: 600,
                                color: "#6E6674"
                            }}
                        >
                            <span>Official Links</span>
                            <span style={{ color: "#0B6B64" }}>{"\u21D7"}</span>
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                            {socialLinks.map((link) => (
                                <a
                                    key={link.label}
                                    href={link.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={`sm-contact-chip ${link.isWebsite ? "website" : ""}`}
                                >
                                    <span>{link.label}</span>
                                    <span>{"\u2197"}</span>
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Two-Column Admin Form */}
                {isAdmin && (
                    <form onSubmit={handleSaveContact}>
                        <div className="sm-contact-form-grid">
                            {/* Left Column: Support & Campus Details */}
                            <div className="sm-contact-panel">
                                <div>
                                    <div className="sm-contact-panel-header">
                                        <div>
                                            <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#1B1826" }}>
                                                Support &amp; Campus Details
                                            </h2>
                                            <p style={{ margin: "3px 0 0", fontSize: "11.5px", color: "#7C7484" }}>
                                                Shown on customer help pages and order receipts.
                                            </p>
                                        </div>
                                        <span style={{ color: "#8B5E3C", fontSize: "14px" }}>{"\u2302"}</span>
                                    </div>

                                    <div className="sm-contact-field">
                                        <label htmlFor="sm-contact-email">Support Email</label>
                                        <input
                                            id="sm-contact-email"
                                            className="sm-contact-input"
                                            type="email"
                                            name="email"
                                            value={form.email}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="sm-contact-field">
                                        <label htmlFor="sm-contact-phone">Phone Number</label>
                                        <input
                                            id="sm-contact-phone"
                                            className="sm-contact-input"
                                            type="text"
                                            name="phone"
                                            value={form.phone}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="sm-contact-field">
                                        <label htmlFor="sm-contact-address">Address</label>
                                        <input
                                            id="sm-contact-address"
                                            className="sm-contact-input"
                                            type="text"
                                            name="address"
                                            value={form.address}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="sm-contact-field" style={{ marginBottom: 0 }}>
                                        <label htmlFor="sm-contact-hours">Support Hours</label>
                                        <input
                                            id="sm-contact-hours"
                                            className="sm-contact-input"
                                            type="text"
                                            name="hours"
                                            value={form.hours}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Social Media & Website Links */}
                            <div className="sm-contact-panel">
                                <div>
                                    <div className="sm-contact-panel-header">
                                        <div>
                                            <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#1B1826" }}>
                                                Social Media &amp; Website Links
                                            </h2>
                                            <p style={{ margin: "3px 0 0", fontSize: "11.5px", color: "#7C7484" }}>
                                                Admin-only URLs published to the StudentMart footer.
                                            </p>
                                        </div>
                                        <span style={{ color: "#0B6B64", fontSize: "14px" }}>{"\u26D3"}</span>
                                    </div>

                                    <div className="sm-contact-field">
                                        <label htmlFor="sm-contact-facebook">Facebook URL</label>
                                        <input
                                            id="sm-contact-facebook"
                                            className="sm-contact-input"
                                            type="url"
                                            name="facebook"
                                            value={form.facebook}
                                            onChange={handleChange}
                                            placeholder="https://facebook.com/yourpage"
                                        />
                                    </div>

                                    <div className="sm-contact-field">
                                        <label htmlFor="sm-contact-instagram">Instagram URL</label>
                                        <input
                                            id="sm-contact-instagram"
                                            className="sm-contact-input"
                                            type="url"
                                            name="instagram"
                                            value={form.instagram}
                                            onChange={handleChange}
                                            placeholder="https://instagram.com/yourpage"
                                        />
                                    </div>

                                    <div className="sm-contact-field">
                                        <label htmlFor="sm-contact-linkedin">LinkedIn URL</label>
                                        <input
                                            id="sm-contact-linkedin"
                                            className="sm-contact-input"
                                            type="url"
                                            name="linkedin"
                                            value={form.linkedin}
                                            onChange={handleChange}
                                            placeholder="https://linkedin.com/company/yourpage"
                                        />
                                    </div>

                                    <div className="sm-contact-row-2">
                                        <div className="sm-contact-field" style={{ marginBottom: 0 }}>
                                            <label htmlFor="sm-contact-twitter">Twitter / X URL</label>
                                            <input
                                                id="sm-contact-twitter"
                                                className="sm-contact-input"
                                                type="url"
                                                name="twitter"
                                                value={form.twitter}
                                                onChange={handleChange}
                                                placeholder="https://x.com/yourpage"
                                            />
                                        </div>

                                        <div className="sm-contact-field" style={{ marginBottom: 0 }}>
                                            <label htmlFor="sm-contact-website">Website URL</label>
                                            <input
                                                id="sm-contact-website"
                                                className="sm-contact-input"
                                                type="url"
                                                name="website"
                                                value={form.website}
                                                onChange={handleChange}
                                                placeholder="https://studentmart.edu"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: "8px" }}>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        style={{
                                            background: "#5C1700",
                                            color: "#FFFFFF",
                                            border: "none",
                                            borderRadius: "8px",
                                            padding: "9px 16px",
                                            fontSize: "12.5px",
                                            fontWeight: 700,
                                            cursor: "pointer"
                                        }}
                                    >
                                        {saving ? "Saving..." : "Save Contact & Social Links"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

export default Contact;
