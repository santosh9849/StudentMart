import { useNavigate, Link } from "react-router-dom";
import "./Home.css";

function getStoredUser() {
    const token = localStorage.getItem("token");
    if (!token) return null;
    try {
        return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        return null;
    }
}

function Home() {
    const navigate = useNavigate();
    const user = getStoredUser();
    const isAdmin = user?.role === "admin";

    return (
        <div className="sm-home-v2">
            {/* Hero Banner */}
            <section className="sm-v2-hero">
                <div className="sm-v2-hero-left">
                    <span className="sm-v2-hero-badge">
                        {"\u26A1"} Campus Essentials Tech Store
                    </span>

                    <h1>
                        Welcome to <br />
                        Student<span>Mart</span>
                    </h1>

                    <p className="sm-v2-hero-sub">
                        Your One-Stop Shop for Study &amp; Lifestyle!
                    </p>

                    <p className="sm-v2-hero-desc">
                        Discover laptops, headphones, study books, desk gear, and everyday
                        student must-haves at the best prices on campus!
                    </p>

                    <div className="sm-v2-hero-actions">
                        <button
                            type="button"
                            className="sm-v2-btn-white"
                            onClick={() => navigate("/products")}
                        >
                            <span>{"\uD83D\uDED2"}</span>
                            <span>Shop Now {"\u2192"}</span>
                        </button>

                        {!user ? (
                            <button
                                type="button"
                                className="sm-v2-btn-dark"
                                onClick={() => navigate("/register")}
                            >
                                <span>{"\uD83D\uDC64"}</span>
                                <span>Create Student Account</span>
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="sm-v2-btn-dark"
                                onClick={() => navigate(isAdmin ? "/admin" : "/dashboard")}
                            >
                                <span>{"\u25A3"}</span>
                                <span>Go to Dashboard</span>
                            </button>
                        )}
                    </div>
                </div>

                <div className="sm-v2-hero-right">
                    <div className="sm-v2-top-tags">
                        <span className="sm-v2-pill-green">{"\u2713"} Campus Verified Deals</span>
                        <span className="sm-v2-pill-yellow">{"\u26A1"} Fast Student Checkout</span>
                    </div>

                    <div className="sm-v2-showcase-cards">
                        <div className="sm-v2-mini-card" onClick={() => navigate("/products")}>
                            <div className="sm-v2-mini-thumb">{"\uD83C\uDFA7"}</div>
                            <div className="sm-v2-mini-title">Headphone</div>
                            <div className="sm-v2-mini-price-row">
                                <span className="sm-v2-price-now">{"\u20B9"}2,499</span>
                                <span className="sm-v2-price-old">{"\u20B9"}3,999</span>
                                <span className="sm-v2-cart-dot">{"\uD83D\uDED2"}</span>
                            </div>
                        </div>

                        <div className="sm-v2-mini-card" onClick={() => navigate("/products")}>
                            <div className="sm-v2-mini-thumb">{"\uD83C\uDF92"}</div>
                            <div className="sm-v2-mini-title">Laptop Backpack</div>
                            <div className="sm-v2-mini-price-row">
                                <span className="sm-v2-price-now">{"\u20B9"}1,599</span>
                                <span className="sm-v2-price-old">{"\u20B9"}2,499</span>
                                <span className="sm-v2-cart-dot">{"\uD83D\uDED2"}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Limited Time Offer Banner */}
            <section id="offers" className="sm-v2-promo">
                <div className="sm-v2-promo-left">
                    <span className="sm-v2-promo-badge">{"\uD83C\uDFF7"} Limited Time Offer</span>
                    <h2>UP TO 50% OFF</h2>
                    <p>
                        Save big on laptops, audio gear, backpacks, and study kits.
                        Build your bundle and check out smarter!
                    </p>
                    <button
                        type="button"
                        className="sm-v2-promo-btn"
                        onClick={() => navigate("/products")}
                    >
                        Shop Now {"\u2192"}
                    </button>
                </div>

                <div className="sm-v2-promo-right">
                    <div className="sm-v2-promo-callout">
                        Study Smart<br />Shop Smart
                    </div>
                </div>
            </section>

            {/* Why Choose StudentMart */}
            <section id="about" className="sm-v2-why">
                <div className="sm-v2-why-head">
                    <span className="sm-v2-why-bar" />
                    <div>
                        <h2>Why Choose StudentMart?</h2>
                        <p>Built specifically for students with secure accounts and seamless shopping.</p>
                    </div>
                </div>

                <div className="sm-v2-feature-grid">
                    <div className="sm-v2-feature-card sm-fc-purple" onClick={() => navigate("/products")}>
                        <div className="sm-v2-fc-top">
                            <span className="sm-v2-fc-icon sm-icon-purple">{"\u2713"}</span>
                            <span className="sm-v2-fc-title">Student-Friendly Pricing</span>
                            <span className="sm-v2-fc-arrow sm-arr-purple">{"\u203A"}</span>
                        </div>
                        <p>Transparent pricing with seasonal campus discounts across study and tech essentials.</p>
                    </div>

                    <div className="sm-v2-feature-card sm-fc-blue" onClick={() => navigate("/cart")}>
                        <div className="sm-v2-fc-top">
                            <span className="sm-v2-fc-icon sm-icon-blue">{"\uD83D\uDED2"}</span>
                            <span className="sm-v2-fc-title">Personal Cart</span>
                            <span className="sm-v2-fc-arrow sm-arr-blue">{"\u203A"}</span>
                        </div>
                        <p>Your cart stays saved in your StudentMart account across sessions until you are ready to order.</p>
                    </div>

                    <div className="sm-v2-feature-card sm-fc-green" onClick={() => navigate("/products")}>
                        <div className="sm-v2-fc-top">
                            <span className="sm-v2-fc-icon sm-icon-green">{"\u25A3"}</span>
                            <span className="sm-v2-fc-title">Verified Catalog</span>
                            <span className="sm-v2-fc-arrow sm-arr-green">{"\u203A"}</span>
                        </div>
                        <p>Instant search, category filters, price sorting, and clear order status updates.</p>
                    </div>

                    <div className="sm-v2-feature-card sm-fc-amber" onClick={() => navigate(user ? "/dashboard" : "/login")}>
                        <div className="sm-v2-fc-top">
                            <span className="sm-v2-fc-icon sm-icon-amber">{"\uD83D\uDD12"}</span>
                            <span className="sm-v2-fc-title">Secure Access</span>
                            <span className="sm-v2-fc-arrow sm-arr-amber">{"\u203A"}</span>
                        </div>
                        <p>Dedicated portals for students and administrators with JWT authentication.</p>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer id="contact" className="sm-v2-footer">
                <div className="sm-v2-footer-inner">
                    <div>
                        <h3>StudentMart</h3>
                        <p>Your One-Stop Shop for Study &amp; Lifestyle! Built for modern campus shopping.</p>
                    </div>
                    <div className="sm-v2-footer-links">
                        <Link to="/">Home</Link>
                        <Link to="/products">Products</Link>
                        <a href="/#offers">Offers</a>
                        <Link to="/contact">Contact</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default Home;