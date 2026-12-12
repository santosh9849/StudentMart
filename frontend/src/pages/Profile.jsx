import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Profile() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [detectingLocation, setDetectingLocation] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [accountMeta, setAccountMeta] = useState({
        id: "",
        role: "customer"
    });

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        age: "",
        addressLine: "",
        landmark: "",
        city: "",
        state: "",
        pincode: "",
        latitude: "",
        longitude: ""
    });

    useEffect(() => {
        let active = true;

        const fetchProfile = async () => {
            try {
                const res = await api.get("/profile");
                const u = res.data?.user || {};
                const loc = u.location || {};

                if (!active) return;

                setAccountMeta({
                    id: u.id || u._id || "",
                    role: u.role || "customer"
                });

                setForm({
                    name: u.name || "",
                    email: u.email || "",
                    phone: u.phone || "",
                    age: u.age ?? "",
                    addressLine: loc.addressLine || u.address || "",
                    landmark: loc.landmark || "",
                    city: loc.city || "",
                    state: loc.state || "",
                    pincode: loc.pincode || "",
                    latitude: loc.latitude ?? "",
                    longitude: loc.longitude ?? ""
                });
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message || "Failed to load profile details."
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchProfile();
        return () => {
            active = false;
        };
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleDetectLocation = () => {
        setMessage("");
        setError("");

        if (!navigator.geolocation) {
            setError("Geolocation is not supported by your browser.");
            return;
        }

        setDetectingLocation(true);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = Number(position.coords.latitude.toFixed(6));
                const lng = Number(position.coords.longitude.toFixed(6));

                let cityFromGeo = form.city;
                let stateFromGeo = form.state;
                let pincodeFromGeo = form.pincode;
                let lineFromGeo = form.addressLine;

                try {
                    const geoRes = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
                    );
                    if (geoRes.ok) {
                        const geoData = await geoRes.json();
                        const addr = geoData.address || {};
                        cityFromGeo =
                            addr.city ||
                            addr.town ||
                            addr.village ||
                            addr.county ||
                            cityFromGeo;
                        stateFromGeo = addr.state || stateFromGeo;
                        pincodeFromGeo = addr.postcode || pincodeFromGeo;
                        if (!lineFromGeo && geoData.display_name) {
                            lineFromGeo = geoData.display_name
                                .split(",")
                                .slice(0, 2)
                                .join(", ")
                                .trim();
                        }
                    }
                } catch {
                    // Keep GPS coordinates even if reverse geocoding is unavailable
                }

                setForm((prev) => ({
                    ...prev,
                    latitude: lat,
                    longitude: lng,
                    addressLine: lineFromGeo,
                    city: cityFromGeo,
                    state: stateFromGeo,
                    pincode: pincodeFromGeo
                }));

                setDetectingLocation(false);
                setMessage(
                    `Detected GPS coordinates (${lat}, ${lng}). Review fields and click Save Profile.`
                );
            },
            (geoErr) => {
                setDetectingLocation(false);
                setError(
                    geoErr.message ||
                        "Location permission denied or unavailable. Enter address manually."
                );
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage("");
        setError("");

        const locationPayload = {
            addressLine: form.addressLine.trim(),
            landmark: form.landmark.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
            pincode: form.pincode.trim(),
            latitude: form.latitude === "" ? null : Number(form.latitude),
            longitude: form.longitude === "" ? null : Number(form.longitude)
        };

        const combinedAddress = [
            locationPayload.addressLine,
            locationPayload.landmark,
            locationPayload.city,
            locationPayload.state,
            locationPayload.pincode
        ]
            .filter(Boolean)
            .join(", ");

        try {
            const res = await api.put("/profile", {
                name: form.name.trim(),
                phone: form.phone.trim(),
                age: form.age === "" ? null : Number(form.age),
                address: combinedAddress,
                location: locationPayload
            });

            const updatedUser = res.data?.user;
            if (updatedUser) {
                const existingStored = JSON.parse(
                    localStorage.getItem("user") || "{}"
                );
                localStorage.setItem(
                    "user",
                    JSON.stringify({ ...existingStored, ...updatedUser })
                );
                window.dispatchEvent(new Event("auth-change"));
            }

            setMessage(
                res.data?.message || "Profile and location saved successfully!"
            );
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <h2 className="loading">Loading Profile...</h2>;
    }

    const isAdmin = String(accountMeta.role || "").trim().toLowerCase() === "admin";
    const roleTitle = isAdmin ? "Administrator" : "Customer";

    const fullFormattedLocation = [
        form.addressLine,
        form.landmark,
        form.city,
        form.state,
        form.pincode
    ]
        .filter(Boolean)
        .join(", ");

    const hasCoordinates =
        form.latitude !== "" &&
        form.longitude !== "" &&
        !Number.isNaN(Number(form.latitude)) &&
        !Number.isNaN(Number(form.longitude));

    const mapsUrl = hasCoordinates
        ? `https://www.google.com/maps?q=${form.latitude},${form.longitude}`
        : "";

    const profileStyles = `
        .tc-profile-page {
            min-height: 100vh;
            background: #FFF8F6;
            color: #241916;
            font-family: "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            padding-bottom: 48px;
        }
        .tc-profile-header {
            background: #FFFFFF;
            border-bottom: 1px solid #DEC0B7;
            padding: 24px 32px;
        }
        .tc-profile-header-inner {
            max-width: 1240px;
            margin: 0 auto;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
        }
        .tc-profile-main {
            max-width: 1240px;
            margin: 0 auto;
            padding: 28px 32px 0;
            display: flex;
            flex-direction: column;
            gap: 24px;
        }
        @media (max-width: 640px) {
            .tc-profile-header { padding: 18px 16px; }
            .tc-profile-main { padding: 20px 16px 0; }
        }
        .tc-profile-summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
            gap: 18px;
        }
        .tc-profile-summary-card {
            background: #FFFFFF;
            border: 1px solid #DEC0B7;
            border-radius: 14px;
            padding: 16px 18px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            gap: 10px;
        }
        .tc-profile-form-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
            gap: 22px;
            align-items: stretch;
        }
        .tc-profile-panel {
            background: #FFFFFF;
            border: 1px solid #DEC0B7;
            border-radius: 16px;
            padding: 22px 24px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            gap: 18px;
        }
        .tc-profile-field {
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-bottom: 14px;
            text-align: left;
        }
        .tc-profile-field label {
            font-size: 12px;
            font-weight: 600;
            color: #241916;
        }
        .tc-profile-input {
            width: 100%;
            box-sizing: border-box;
            border-radius: 10px;
            border: 1px solid #DEC0B7;
            background: #FFFFFF;
            padding: 10px 13px;
            font-size: 13.5px;
            color: #241916;
            outline: none;
            transition: border-color 120ms ease-out, box-shadow 120ms ease-out;
        }
        .tc-profile-input:focus {
            border-color: #781F00;
            box-shadow: 0 0 0 2px rgba(120, 31, 0, 0.14);
        }
        .tc-profile-input:disabled {
            background: #F9EAE5;
            color: #57423C;
            cursor: not-allowed;
        }
        .tc-profile-row-2 {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 14px;
        }
        .tc-profile-row-3 {
            display: grid;
            grid-template-columns: 1fr 1fr 1fr;
            gap: 12px;
        }
        @media (max-width: 560px) {
            .tc-profile-row-2,
            .tc-profile-row-3 {
                grid-template-columns: 1fr;
            }
        }
    `;

    return (
        <div className="tc-profile-page">
            <style>{profileStyles}</style>

            <header className="tc-profile-header">
                <div className="tc-profile-header-inner">
                    <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <span
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: "32px",
                                    height: "32px",
                                    borderRadius: "8px",
                                    background: "#781F00",
                                    color: "#FFFFFF",
                                    fontWeight: 700,
                                    fontSize: "15px",
                                    flexShrink: 0
                                }}
                            >
                                S
                            </span>
                            <h1
                                style={{
                                    margin: 0,
                                    fontSize: "26px",
                                    lineHeight: "32px",
                                    fontWeight: 700,
                                    color: "#241916",
                                    letterSpacing: "-0.3px"
                                }}
                            >
                                My Profile ({roleTitle})
                            </h1>
                        </div>
                        <p style={{ margin: "4px 0 0", fontSize: "13.5px", color: "#57423C" }}>
                            {isAdmin
                                ? "View and update your administrator account credentials and campus or office location."
                                : "View and update your customer account details and saved delivery location."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate(isAdmin ? "/admin" : "/dashboard")}
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "8px 14px",
                            borderRadius: "8px",
                            border: "1px solid #DEC0B7",
                            background: "#FFFFFF",
                            color: "#241916",
                            fontSize: "13px",
                            fontWeight: 600,
                            cursor: "pointer"
                        }}
                    >
                        <span>{"\u2190"}</span>
                        <span>{isAdmin ? "Control Center" : "Dashboard"}</span>
                    </button>
                </div>
            </header>

            <main className="tc-profile-main">
                {message && (
                    <div
                        role="status"
                        className="success-message"
                        style={{
                            margin: 0,
                            padding: "12px 16px",
                            borderRadius: "12px",
                            background: "#99EFE5",
                            border: "1px solid #006A63",
                            color: "#006F67",
                            fontSize: "13.5px",
                            fontWeight: 700
                        }}
                    >
                        {message}
                    </div>
                )}

                {error && (
                    <div
                        role="alert"
                        className="error-message"
                        style={{
                            margin: 0,
                            padding: "12px 16px",
                            borderRadius: "12px",
                            background: "#FFDAD6",
                            border: "1px solid #BA1A1A",
                            color: "#93000A",
                            fontSize: "13.5px",
                            fontWeight: 700
                        }}
                    >
                        {error}
                    </div>
                )}

                <section aria-label="Account summary" className="tc-profile-summary-grid">
                    <div className="tc-profile-summary-card">
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                fontSize: "12px",
                                fontWeight: 600,
                                color: "#57423C"
                            }}
                        >
                            <span>Account Holder</span>
                            <span style={{ color: "#781F00", fontSize: "14px" }}>{"\u2714"}</span>
                        </div>
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                gap: "8px",
                                flexWrap: "wrap"
                            }}
                        >
                            <p style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: "#241916" }}>
                                {form.name || "—"}
                            </p>
                            <span
                                style={{
                                    padding: "3px 10px",
                                    borderRadius: "999px",
                                    fontSize: "11.5px",
                                    fontWeight: 700,
                                    background: "#99EFE5",
                                    color: "#006F67"
                                }}
                            >
                                Role: {roleTitle}
                            </span>
                        </div>
                    </div>

                    <div className="tc-profile-summary-card">
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                fontSize: "12px",
                                fontWeight: 600,
                                color: "#57423C"
                            }}
                        >
                            <span>Email &amp; Contact</span>
                            <span style={{ color: "#006A63", fontSize: "14px" }}>{"\u2709"}</span>
                        </div>
                        <div>
                            <p style={{ margin: 0, fontSize: "14.5px", fontWeight: 700, color: "#241916" }}>
                                {form.email || "Not provided"}
                            </p>
                            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#57423C" }}>
                                Phone: {form.phone || "Not added"}
                                {form.age !== "" ? ` • Age: ${form.age}` : ""}
                            </p>
                        </div>
                    </div>

                    <div className="tc-profile-summary-card">
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                fontSize: "12px",
                                fontWeight: 600,
                                color: "#57423C"
                            }}
                        >
                            <span>{isAdmin ? "Office / Campus Location" : "Saved Delivery Location"}</span>
                            <span style={{ color: "#781F00", fontSize: "14px" }}>{"\u2316"}</span>
                        </div>
                        <div>
                            <p
                                style={{
                                    margin: 0,
                                    fontSize: "13px",
                                    fontWeight: fullFormattedLocation ? 600 : 400,
                                    color: fullFormattedLocation ? "#241916" : "#57423C"
                                }}
                            >
                                {fullFormattedLocation || "No address saved yet"}
                            </p>
                            {hasCoordinates && (
                                <a
                                    href={mapsUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{
                                        display: "inline-block",
                                        marginTop: "6px",
                                        fontSize: "12px",
                                        color: "#781F00",
                                        fontWeight: 700
                                    }}
                                >
                                    Open Saved Pin on Google Maps
                                </a>
                            )}
                        </div>
                    </div>
                </section>

                <form onSubmit={handleSave}>
                    <div className="tc-profile-form-grid">
                        {/* Left Column: Account Credentials */}
                        <div className="tc-profile-panel">
                            <div>
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "flex-start",
                                        paddingBottom: "12px",
                                        marginBottom: "16px",
                                        borderBottom: "1px solid #DEC0B7"
                                    }}
                                >
                                    <div>
                                        <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#241916" }}>
                                            Account Credentials
                                        </h2>
                                        <p style={{ margin: "3px 0 0", fontSize: "12px", color: "#57423C" }}>
                                            Personal details and {roleTitle.toLowerCase()} role settings.
                                        </p>
                                    </div>
                                    <span style={{ color: "#781F00", fontSize: "14px", fontWeight: 700 }}>
                                        ID
                                    </span>
                                </div>

                                <div className="tc-profile-field">
                                    <label htmlFor="profile-name">Full Name</label>
                                    <input
                                        id="profile-name"
                                        className="tc-profile-input"
                                        type="text"
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="tc-profile-field">
                                    <label htmlFor="profile-email">Email Address</label>
                                    <input
                                        id="profile-email"
                                        className="tc-profile-input"
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        disabled
                                    />
                                </div>

                                <div className="tc-profile-field">
                                    <label htmlFor="profile-role">Account Type</label>
                                    <input
                                        id="profile-role"
                                        className="tc-profile-input"
                                        type="text"
                                        value={roleTitle}
                                        disabled
                                    />
                                </div>

                                <div className="tc-profile-row-2">
                                    <div className="tc-profile-field" style={{ marginBottom: 0 }}>
                                        <label htmlFor="profile-phone">Phone Number</label>
                                        <input
                                            id="profile-phone"
                                            className="tc-profile-input"
                                            type="text"
                                            name="phone"
                                            value={form.phone}
                                            onChange={handleChange}
                                            placeholder="+91 9876543210"
                                        />
                                    </div>

                                    <div className="tc-profile-field" style={{ marginBottom: 0 }}>
                                        <label htmlFor="profile-age">Age</label>
                                        <input
                                            id="profile-age"
                                            className="tc-profile-input"
                                            type="number"
                                            name="age"
                                            value={form.age}
                                            onChange={handleChange}
                                            placeholder="Enter age"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Location Details */}
                        <div className="tc-profile-panel">
                            <div>
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "flex-start",
                                        flexWrap: "wrap",
                                        gap: "10px",
                                        paddingBottom: "12px",
                                        marginBottom: "16px",
                                        borderBottom: "1px solid #DEC0B7"
                                    }}
                                >
                                    <div>
                                        <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#241916" }}>
                                            {isAdmin ? "Admin Location Details" : "Customer Delivery Location"}
                                        </h2>
                                        <p style={{ margin: "3px 0 0", fontSize: "12px", color: "#57423C" }}>
                                            {isAdmin
                                                ? "Set your campus or office dispatch address."
                                                : "Saved address auto-fills during checkout."}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleDetectLocation}
                                        disabled={detectingLocation}
                                        style={{
                                            padding: "7px 12px",
                                            borderRadius: "8px",
                                            border: "1px solid #DEC0B7",
                                            background: "#FFF1ED",
                                            color: "#781F00",
                                            fontSize: "12px",
                                            fontWeight: 700,
                                            cursor: "pointer"
                                        }}
                                    >
                                        {detectingLocation
                                            ? "Detecting GPS..."
                                            : "Detect My Current Location"}
                                    </button>
                                </div>

                                <div className="tc-profile-field">
                                    <label htmlFor="profile-address">Street / Hostel / Room Address</label>
                                    <input
                                        id="profile-address"
                                        className="tc-profile-input"
                                        type="text"
                                        name="addressLine"
                                        value={form.addressLine}
                                        onChange={handleChange}
                                        placeholder="Hostel Block B, Room 204 / Street Address"
                                    />
                                </div>

                                <div className="tc-profile-field">
                                    <label htmlFor="profile-landmark">Landmark (Optional)</label>
                                    <input
                                        id="profile-landmark"
                                        className="tc-profile-input"
                                        type="text"
                                        name="landmark"
                                        value={form.landmark}
                                        onChange={handleChange}
                                        placeholder="Near Main Gate / Library"
                                    />
                                </div>

                                <div className="tc-profile-row-3">
                                    <div className="tc-profile-field" style={{ marginBottom: 0 }}>
                                        <label htmlFor="profile-city">City</label>
                                        <input
                                            id="profile-city"
                                            className="tc-profile-input"
                                            type="text"
                                            name="city"
                                            value={form.city}
                                            onChange={handleChange}
                                            placeholder="Bengaluru"
                                        />
                                    </div>

                                    <div className="tc-profile-field" style={{ marginBottom: 0 }}>
                                        <label htmlFor="profile-state">State</label>
                                        <input
                                            id="profile-state"
                                            className="tc-profile-input"
                                            type="text"
                                            name="state"
                                            value={form.state}
                                            onChange={handleChange}
                                            placeholder="Karnataka"
                                        />
                                    </div>

                                    <div className="tc-profile-field" style={{ marginBottom: 0 }}>
                                        <label htmlFor="profile-pincode">PIN Code</label>
                                        <input
                                            id="profile-pincode"
                                            className="tc-profile-input"
                                            type="text"
                                            name="pincode"
                                            value={form.pincode}
                                            onChange={handleChange}
                                            placeholder="560024"
                                        />
                                    </div>
                                </div>

                                {hasCoordinates && (
                                    <p style={{ fontSize: "12px", color: "#57423C", margin: "12px 0 0" }}>
                                        GPS: {form.latitude}, {form.longitude} —{" "}
                                        <a
                                            href={mapsUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            style={{ color: "#781F00", fontWeight: 700 }}
                                        >
                                            View on Google Maps
                                        </a>
                                    </p>
                                )}
                            </div>

                            <div
                                style={{
                                    paddingTop: "14px",
                                    borderTop: "1px solid #DEC0B7",
                                    display: "flex",
                                    justifyContent: "flex-end"
                                }}
                            >
                                <button
                                    type="submit"
                                    disabled={saving}
                                    style={{
                                        padding: "10px 18px",
                                        borderRadius: "8px",
                                        border: "none",
                                        background: "#781F00",
                                        color: "#FFFFFF",
                                        fontSize: "13px",
                                        fontWeight: 700,
                                        cursor: "pointer"
                                    }}
                                >
                                    {saving ? "Saving..." : "Save Profile & Location"}
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </main>
        </div>
    );
}

export default Profile;