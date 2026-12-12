import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import productAPI from "../productAPI";
import cartAPI from "../cartAPI";
import offerAPI from "../offerAPI";
import wishlistAPI from "../wishlistAPI";

function getStoredUser() {
    const token = localStorage.getItem("token");
    if (!token) return null;
    try {
        return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        return null;
    }
}

const PRICE_RANGES = [
    { id: "all", label: "All Prices" },
    { id: "under-1000", label: "Under \u20B91,000" },
    { id: "1000-2500", label: "\u20B91,000 \u2013 \u20B92,500" },
    { id: "2500-plus", label: "\u20B92,500+" }
];

function matchesPriceRange(priceValue, rangeId) {
    const price = Number(priceValue || 0);
    if (rangeId === "under-1000") return price < 1000;
    if (rangeId === "1000-2500") return price >= 1000 && price <= 2500;
    if (rangeId === "2500-plus") return price > 2500;
    return true;
}

function Products() {
    const navigate = useNavigate();
    const location = useLocation();
    const user = getStoredUser();
    const isAdmin = user?.role === "admin";
    const isCustomer = Boolean(user && user.role !== "admin");

    const queryParams = new URLSearchParams(location.search);
    const activeView = isAdmin ? queryParams.get("view") || "overview" : "manage";

    const showAddSection = isAdmin && (activeView === "add" || activeView === "overview");
    const showManageSection = !isAdmin || activeView === "manage" || activeView === "overview";

    const [products, setProducts] = useState([]);
    const [offers, setOffers] = useState([]);
    const [wishlistIds, setWishlistIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [offerMessage, setOfferMessage] = useState("");
    const [image, setImage] = useState(null);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [priceRange, setPriceRange] = useState("all");
    const [sortOrder, setSortOrder] = useState("");

    const [form, setForm] = useState({
        name: "",
        price: "",
        category: "",
        description: ""
    });

    const [offerForm, setOfferForm] = useState({
        productId: "",
        title: "",
        description: "",
        discountPercent: "",
        couponCode: "",
        validUntil: ""
    });

    const fetchProducts = async () => {
        try {
            const response = await productAPI.get("/");
            setProducts(response.data.products || []);
        } catch (error) {
            console.error("Error fetching products:", error);
            setMessage("Failed to load products.");
        } finally {
            setLoading(false);
        }
    };

    const fetchOffers = async () => {
        try {
            const response = await offerAPI.get("/");
            setOffers(response.data?.offers || []);
        } catch (error) {
            console.error("Error fetching offers:", error);
        }
    };

    const fetchWishlistIds = async () => {
        if (!isCustomer) return;
        try {
            const res = await wishlistAPI.get("/");
            const ids = (res.data?.products || [])
                .filter(Boolean)
                .map((p) => p._id);
            setWishlistIds(ids);
        } catch {
            // Non-blocking if wishlist endpoint isn't needed yet
        }
    };

    useEffect(() => {
        fetchProducts();
        if (isAdmin) {
            fetchOffers();
        }
        if (isCustomer) {
            fetchWishlistIds();
        }
    }, [isAdmin, isCustomer]);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleOfferChange = (e) => {
        setOfferForm({
            ...offerForm,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!isAdmin) {
            setMessage("Only Admin accounts can add products.");
            return;
        }

        if (!image) {
            setMessage("Please select a product image.");
            return;
        }

        try {
            const formData = new FormData();
            Object.keys(form).forEach((key) => {
                formData.append(key, form[key]);
            });
            formData.append("image", image);

            await productAPI.post("/", formData);

            setMessage("Product added successfully!");
            setForm({
                name: "",
                price: "",
                category: "",
                description: ""
            });
            setImage(null);
            e.target.reset();

            await fetchProducts();
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Something went wrong."
            );
        }
    };

    const handleOfferSubmit = async (e) => {
        e.preventDefault();
        if (!isAdmin) return;

        setOfferMessage("");

        try {
            const response = await offerAPI.post("/", offerForm);
            setOfferMessage(
                response.data?.message || "Offer added and published to Customer Offers list!"
            );
            setOfferForm({
                productId: "",
                title: "",
                description: "",
                discountPercent: "",
                couponCode: "",
                validUntil: ""
            });
            await fetchOffers();
        } catch (error) {
            setOfferMessage(
                error.response?.data?.message || "Failed to add offer."
            );
        }
    };

    const handleDeleteOffer = async (offerId) => {
        if (!isAdmin) return;
        const confirmDelete = window.confirm("Remove this offer from Customer Offers?");
        if (!confirmDelete) return;

        try {
            await offerAPI.delete(`/${offerId}`);
            setOfferMessage("Offer removed successfully.");
            await fetchOffers();
        } catch (error) {
            setOfferMessage(
                error.response?.data?.message || "Failed to delete offer."
            );
        }
    };

    const handleAddToCart = async (productId) => {
        if (!user) {
            navigate("/login");
            return;
        }

        if (isAdmin) {
            setMessage("Admin accounts cannot add items to a shopping cart.");
            return;
        }

        try {
            await cartAPI.post("/add", { productId });
            setMessage("Product added to cart successfully!");
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Failed to add product to cart."
            );
        }
    };

    const handleToggleWishlist = async (productId) => {
        if (!user) {
            navigate("/login");
            return;
        }

        if (isAdmin) {
            setMessage("Admin accounts cannot save items to a customer wishlist.");
            return;
        }

        try {
            const res = await wishlistAPI.post("/toggle", { productId });
            const updatedIds = (res.data?.products || [])
                .filter(Boolean)
                .map((p) => p._id);
            setWishlistIds(updatedIds);
            setMessage(res.data?.message || "Wishlist updated!");
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Failed to update wishlist."
            );
        }
    };

    const handleDelete = async (id) => {
        if (!isAdmin) return;

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmDelete) return;

        try {
            await productAPI.delete(`/${id}`);
            setMessage("Product deleted successfully!");
            await fetchProducts();
            await fetchOffers();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Failed to delete product."
            );
        }
    };

    const filteredProducts = products.filter((product) => {
        const query = search.trim().toLowerCase();
        const matchesSearch =
            !query ||
            product.name?.toLowerCase().includes(query) ||
            product.category?.toLowerCase().includes(query) ||
            product.description?.toLowerCase().includes(query);

        const matchesCategory =
            category === "All" || product.category === category;

        const matchesPrice = matchesPriceRange(product.price, priceRange);

        return matchesSearch && matchesCategory && matchesPrice;
    });

    const sortedProducts = [...filteredProducts].sort((a, b) => {
        if (sortOrder === "low-high") {
            return Number(a.price) - Number(b.price);
        }

        if (sortOrder === "high-low") {
            return Number(b.price) - Number(a.price);
        }

        return 0;
    });

    const uniqueCategories = [
        ...new Set(products.map((product) => product.category).filter(Boolean))
    ];

    const categoryCounts = uniqueCategories.reduce((acc, cat) => {
        acc[cat] = products.filter((p) => p.category === cat).length;
        return acc;
    }, {});

    const visibleCatalogValue = sortedProducts.reduce(
        (sum, item) => sum + Number(item.price || 0),
        0
    );

    const hasActiveFilters =
        Boolean(search.trim()) ||
        category !== "All" ||
        priceRange !== "all" ||
        Boolean(sortOrder);

    const handleResetFilters = () => {
        setSearch("");
        setCategory("All");
        setPriceRange("all");
        setSortOrder("");
    };

    const heroTitle = !isAdmin
        ? "StudentMart Storefront"
        : activeView === "add"
        ? "Add Product & Offers"
        : activeView === "manage"
        ? "Manage Available Products"
        : "Product Management";

    const heroSubtitle = !isAdmin
        ? "Browse, filter, and shop verified campus essentials and student deals."
        : activeView === "manage"
        ? "Browse, filter, and update active inventory across your storefront catalog."
        : "Create new catalog listings and publish promotional customer offers.";

    const studioStyles = `
        .pm-shell {
            max-width: 1240px;
            margin: 0 auto;
            padding: 18px 20px 48px;
            color: #1B1830;
        }
        .pm-hero {
            background: linear-gradient(115deg, #E7DCFF 0%, #F4F0FF 48%, #DCF5F1 100%);
            border: 1px solid #E5DCFA;
            border-radius: 18px;
            padding: 26px 28px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 16px;
            box-shadow: 0 10px 28px rgba(45, 32, 92, 0.06);
            margin-bottom: 22px;
        }
        .pm-hero-title-row {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .pm-hero h1 {
            margin: 0;
            font-size: 28px;
            font-weight: 800;
            color: #1B1830;
            letter-spacing: -0.02em;
        }
        .pm-count-badge {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 26px;
            height: 26px;
            padding: 0 8px;
            border-radius: 999px;
            background: #E2DDF2;
            color: #4A4463;
            font-size: 13px;
            font-weight: 700;
        }
        .pm-hero p {
            margin: 6px 0 0;
            font-size: 14px;
            color: #625E7A;
        }
        .pm-btn-maroon {
            background: #5C1700;
            color: #FFFFFF;
            border: none;
            border-radius: 10px;
            padding: 10px 18px;
            font-size: 13.5px;
            font-weight: 700;
            cursor: pointer;
            transition: background 0.18s ease, transform 0.12s ease;
        }
        .pm-btn-maroon:hover {
            background: #751E00;
            transform: translateY(-1px);
        }
        .pm-btn-teal {
            background: #0B6B64;
            color: #FFFFFF;
            border: none;
            border-radius: 10px;
            padding: 11px 18px;
            font-size: 13.5px;
            font-weight: 700;
            cursor: pointer;
            transition: background 0.18s ease, transform 0.12s ease;
        }
        .pm-btn-teal:hover {
            background: #095650;
            transform: translateY(-1px);
        }
        .pm-btn-ghost {
            background: #FFFFFF;
            color: #2D2A40;
            border: 1px solid #DFD9EE;
            border-radius: 10px;
            padding: 9px 16px;
            font-size: 13.5px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.15s ease;
        }
        .pm-btn-ghost:hover {
            background: #F7F4FF;
            border-color: #C7B9EE;
        }
        .pm-kpi-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
            gap: 16px;
            margin-bottom: 22px;
        }
        .pm-kpi-card {
            background: rgba(255, 255, 255, 0.9);
            border: 1px solid #EAE4F6;
            border-radius: 14px;
            padding: 18px 20px;
            box-shadow: 0 4px 16px rgba(27, 24, 48, 0.03);
        }
        .pm-kpi-card.mode-card {
            background: #FDF5F3;
            border-color: #F3DFDA;
        }
        .pm-kpi-label {
            font-size: 12.5px;
            font-weight: 600;
            color: #6B6682;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .pm-kpi-bottom {
            margin-top: 12px;
            display: flex;
            justify-content: space-between;
            align-items: baseline;
        }
        .pm-kpi-value {
            font-size: 30px;
            font-weight: 800;
            color: #1B1830;
            line-height: 1;
        }
        .pm-pill-mint {
            background: #BCECE4;
            color: #0B6B64;
            font-size: 11.5px;
            font-weight: 700;
            padding: 3px 10px;
            border-radius: 999px;
        }
        .pm-forms-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
            gap: 22px;
            align-items: start;
            margin-bottom: 28px;
        }
        .pm-studio-card {
            background: #FFFFFF;
            border: 1px solid #ECE7F6;
            border-radius: 16px;
            padding: 24px;
            box-shadow: 0 6px 22px rgba(27, 24, 48, 0.04);
        }
        .pm-studio-card-header {
            border-bottom: 1px solid #F1EDF8;
            padding-bottom: 14px;
            margin-bottom: 18px;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 10px;
        }
        .pm-studio-card-header h2 {
            margin: 0;
            font-size: 18px;
            font-weight: 700;
            color: #1B1830;
        }
        .pm-studio-card-header p {
            margin: 4px 0 0;
            font-size: 12.5px;
            color: #6E6A85;
        }
        .pm-field-group {
            margin-bottom: 14px;
            text-align: left;
        }
        .pm-field-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
        }
        .pm-label {
            display: block;
            font-size: 12.5px;
            font-weight: 700;
            color: #2C2842;
            margin-bottom: 6px;
        }
        .pm-input, .pm-select, .pm-textarea {
            width: 100%;
            box-sizing: border-box;
            padding: 10px 12px;
            border-radius: 10px;
            border: 1px solid #E2DDF0;
            background: #FFFFFF;
            color: #1B1830;
            font-size: 13.5px;
            outline: none;
            transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }
        .pm-input:focus, .pm-select:focus, .pm-textarea:focus {
            border-color: #6C35D9;
            box-shadow: 0 0 0 3px rgba(108, 53, 217, 0.1);
        }
        .pm-textarea {
            min-height: 82px;
            resize: vertical;
        }
        .pm-dropzone {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            border: 1.5px dashed #E5CFC9;
            background: #FCF4F2;
            border-radius: 12px;
            padding: 18px 14px;
            cursor: pointer;
            text-align: center;
            transition: border-color 0.15s ease, background 0.15s ease;
        }
        .pm-dropzone:hover {
            border-color: #5C1700;
            background: #F9ECE8;
        }
        .pm-catalog-layout {
            display: grid;
            grid-template-columns: 235px 1fr;
            gap: 22px;
            align-items: start;
        }
        @media (max-width: 860px) {
            .pm-catalog-layout {
                grid-template-columns: 1fr;
            }
            .pm-field-row {
                grid-template-columns: 1fr;
            }
        }
        .pm-sidebar-rail {
            background: #EFEAFF;
            border: 1.5px solid #6D5CE7;
            border-radius: 14px;
            padding: 12px;
            display: flex;
            flex-direction: column;
            gap: 12px;
        }
        .pm-rail-box {
            background: #F8F6FF;
            border: 1px dashed #9D8DF1;
            border-radius: 10px;
            padding: 12px;
        }
        .pm-rail-title {
            font-size: 12.5px;
            font-weight: 800;
            color: #1B1830;
            margin: 0 0 8px;
        }
        .pm-rail-item {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 7px 10px;
            margin-bottom: 4px;
            border: none;
            border-radius: 8px;
            background: transparent;
            color: #3D3856;
            font-size: 12.5px;
            font-weight: 600;
            cursor: pointer;
            text-align: left;
            transition: background 0.15s ease;
        }
        .pm-rail-item:hover {
            background: #EAE3FF;
        }
        .pm-rail-item.active {
            background: #F5D6D6;
            color: #5C1700;
            font-weight: 700;
        }
        .pm-toolbar {
            background: #FFFFFF;
            border: 1px solid #EAE4F6;
            border-radius: 14px;
            padding: 12px 14px;
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            align-items: center;
            margin-bottom: 18px;
            box-shadow: 0 4px 14px rgba(27, 24, 48, 0.03);
        }
        .pm-cards-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(245px, 1fr));
            gap: 18px;
        }
        .pm-product-card {
            background: #FFFFFF;
            border: 1px solid #ECE7F6;
            border-radius: 16px;
            padding: 14px;
            display: flex;
            flex-direction: column;
            box-shadow: 0 6px 20px rgba(27, 24, 48, 0.04);
            transition: transform 0.18s ease, box-shadow 0.18s ease;
        }
        .pm-product-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 12px 26px rgba(27, 24, 48, 0.08);
        }
        .pm-photo-frame {
            background: linear-gradient(145deg, #EFE5D6 0%, #E4D5BF 100%);
            border-radius: 12px;
            height: 168px;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            margin-bottom: 12px;
            padding: 10px;
        }
        .pm-photo-frame img {
            width: 100%;
            height: 100%;
            object-fit: contain;
        }
        .pm-card-meta {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 8px;
            margin-bottom: 8px;
        }
        .pm-cat-pill {
            background: #D9F2EC;
            color: #0B6B64;
            font-size: 11px;
            font-weight: 700;
            padding: 3px 9px;
            border-radius: 999px;
        }
        .pm-card-price {
            font-size: 15px;
            font-weight: 800;
            color: #1B1830;
        }
        .pm-card-title {
            margin: 0 0 6px;
            font-size: 15.5px;
            font-weight: 800;
            color: #1B1830;
            text-align: left;
        }
        .pm-card-desc {
            margin: 0 0 14px;
            font-size: 12.5px;
            line-height: 1.45;
            color: #6B6682;
            text-align: left;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
            flex-grow: 1;
        }
        .pm-card-subactions {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 10px;
            padding-top: 8px;
            border-top: 1px solid #F3EFFA;
        }
        .pm-link-btn {
            background: transparent;
            border: none;
            padding: 4px 6px;
            font-size: 12.5px;
            font-weight: 700;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 4px;
        }
        .pm-link-btn.edit {
            color: #3D3856;
        }
        .pm-link-btn.edit:hover {
            color: #5C1700;
        }
        .pm-link-btn.delete {
            color: #C82333;
        }
        .pm-link-btn.delete:hover {
            color: #991B1B;
        }
        .pm-link-btn.wish {
            color: #0B6B64;
        }
    `;

    return (
        <div className="pm-shell">
            <style>{studioStyles}</style>

            <div className="pm-hero">
                <div>
                    <div className="pm-hero-title-row">
                        <h1>{heroTitle}</h1>
                        <span className="pm-count-badge">{products.length}</span>
                    </div>
                    <p>{heroSubtitle}</p>
                </div>

                {isAdmin && (
                    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                        {activeView === "manage" ? (
                            <button
                                type="button"
                                className="pm-btn-maroon"
                                onClick={() => navigate("/products?view=add")}
                            >
                                + Add Product
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="pm-btn-ghost"
                                onClick={() => navigate("/products?view=manage")}
                            >
                                View Catalog
                            </button>
                        )}
                    </div>
                )}
            </div>

            {isAdmin && (
                <div className="pm-kpi-grid">
                    <div className="pm-kpi-card">
                        <div className="pm-kpi-label">
                            <span>Total Products</span>
                            <span style={{ color: "#5C1700", fontWeight: 800 }}>Catalog</span>
                        </div>
                        <div className="pm-kpi-bottom">
                            <span className="pm-kpi-value">{products.length}</span>
                            <span className="pm-pill-mint">Active</span>
                        </div>
                    </div>

                    <div className="pm-kpi-card">
                        <div className="pm-kpi-label">
                            <span>Active Customer Offers</span>
                            <span style={{ color: "#0B6B64", fontWeight: 800 }}>Deals</span>
                        </div>
                        <div className="pm-kpi-bottom">
                            <span className="pm-kpi-value">{offers.length}</span>
                            <span style={{ fontSize: "12px", color: "#6E6A85", fontWeight: 600 }}>
                                Live promotions
                            </span>
                        </div>
                    </div>

                    <div className="pm-kpi-card mode-card">
                        <div className="pm-kpi-label">
                            <span>Quick Mode Switch</span>
                        </div>
                        <div style={{ display: "flex", gap: "8px", marginTop: "12px", flexWrap: "wrap" }}>
                            <button
                                type="button"
                                className={activeView === "add" || activeView === "overview" ? "pm-btn-maroon" : "pm-btn-ghost"}
                                onClick={() => navigate("/products?view=add")}
                            >
                                Add Product &amp; Offer
                            </button>
                            <button
                                type="button"
                                className={activeView === "manage" ? "pm-btn-maroon" : "pm-btn-ghost"}
                                onClick={() => navigate("/products?view=manage")}
                            >
                                Manage Products
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showAddSection && (
                <div className="pm-forms-grid">
                    <section id="add-product" className="pm-studio-card">
                        <div className="pm-studio-card-header">
                            <div>
                                <h2>Add New Product</h2>
                                <p>Add an item with pricing, category, and product photography.</p>
                            </div>
                            <span
                                style={{
                                    width: "26px",
                                    height: "26px",
                                    borderRadius: "7px",
                                    border: "1.5px solid #5C1700",
                                    color: "#5C1700",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontWeight: 800
                                }}
                            >
                                +
                            </span>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="pm-field-group">
                                <label className="pm-label">Product Name</label>
                                <input
                                    className="pm-input"
                                    type="text"
                                    name="name"
                                    placeholder="e.g. Wireless Noise-Canceling Headphones"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="pm-field-row pm-field-group">
                                <div>
                                    <label className="pm-label">Price ({"\u20B9"})</label>
                                    <input
                                        className="pm-input"
                                        type="number"
                                        name="price"
                                        placeholder="e.g. 1999"
                                        value={form.price}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="pm-label">Category</label>
                                    <input
                                        className="pm-input"
                                        type="text"
                                        name="category"
                                        list="studentmart-categories"
                                        placeholder="e.g. Electronics"
                                        value={form.category}
                                        onChange={handleChange}
                                        required
                                    />
                                    <datalist id="studentmart-categories">
                                        <option value="Electronics" />
                                        <option value="Accessories" />
                                        <option value="Lifestyle" />
                                        <option value="Stationery" />
                                        {uniqueCategories.map((cat) => (
                                            <option key={cat} value={cat} />
                                        ))}
                                    </datalist>
                                </div>
                            </div>

                            <div className="pm-field-group">
                                <label className="pm-label">Product Description</label>
                                <textarea
                                    className="pm-textarea"
                                    name="description"
                                    placeholder="Describe key features, materials, and compatibility..."
                                    value={form.description}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="pm-field-group">
                                <label className="pm-label">Product Image</label>
                                <label className="pm-dropzone">
                                    <span style={{ fontSize: "18px", color: "#5C1700", fontWeight: 800 }}>
                                        {image ? "Selected Photo:" : "\u2601 Choose product photo"}
                                    </span>
                                    <span style={{ fontSize: "12px", color: "#7A748E", marginTop: "4px" }}>
                                        {image ? image.name : "PNG or JPG up to 5 MB"}
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => setImage(e.target.files[0])}
                                        style={{ display: "none" }}
                                        required
                                    />
                                </label>
                            </div>

                            <button
                                type="submit"
                                className="pm-btn-maroon"
                                style={{ width: "100%", marginTop: "6px" }}
                            >
                                + Add Product
                            </button>
                        </form>

                        {message && (
                            <p style={{ marginTop: "14px", fontWeight: 700, color: "#0B6B64", fontSize: "13.5px" }}>
                                {message}
                            </p>
                        )}
                    </section>

                    <section id="add-offer" className="pm-studio-card">
                        <div className="pm-studio-card-header">
                            <div>
                                <h2>Add Offer for Customers</h2>
                                <p>Attach a discount percentage and optional coupon code to any product.</p>
                            </div>
                            <span
                                style={{
                                    width: "26px",
                                    height: "26px",
                                    borderRadius: "7px",
                                    border: "1.5px solid #0B6B64",
                                    color: "#0B6B64",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontWeight: 800,
                                    fontSize: "13px"
                                }}
                            >
                                %
                            </span>
                        </div>

                        <form onSubmit={handleOfferSubmit}>
                            <div className="pm-field-group">
                                <label className="pm-label">Select Product for Offer</label>
                                <select
                                    className="pm-select"
                                    name="productId"
                                    value={offerForm.productId}
                                    onChange={handleOfferChange}
                                    required
                                >
                                    <option value="">Select Product for Offer</option>
                                    {products.map((prod) => (
                                        <option key={prod._id} value={prod._id}>
                                            {prod.name} ({"\u20B9"}{prod.price})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="pm-field-group">
                                <label className="pm-label">Offer Title</label>
                                <input
                                    className="pm-input"
                                    type="text"
                                    name="title"
                                    placeholder="e.g. Semester Tech Sale"
                                    value={offerForm.title}
                                    onChange={handleOfferChange}
                                    required
                                />
                            </div>

                            <div className="pm-field-row pm-field-group">
                                <div>
                                    <label className="pm-label">Discount Percentage</label>
                                    <input
                                        className="pm-input"
                                        type="number"
                                        name="discountPercent"
                                        placeholder="e.g. 25"
                                        min={1}
                                        max={95}
                                        value={offerForm.discountPercent}
                                        onChange={handleOfferChange}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="pm-label">Coupon Code (Optional)</label>
                                    <input
                                        className="pm-input"
                                        type="text"
                                        name="couponCode"
                                        placeholder="e.g. STUDENT25"
                                        value={offerForm.couponCode}
                                        onChange={handleOfferChange}
                                    />
                                </div>
                            </div>

                            <div className="pm-field-group">
                                <label className="pm-label">Valid Until</label>
                                <input
                                    className="pm-input"
                                    type="date"
                                    name="validUntil"
                                    value={offerForm.validUntil}
                                    onChange={handleOfferChange}
                                />
                            </div>

                            <div className="pm-field-group">
                                <label className="pm-label">Offer Details for Customers</label>
                                <textarea
                                    className="pm-textarea"
                                    name="description"
                                    placeholder="Explain eligibility, minimum order terms, or redemption notes..."
                                    value={offerForm.description}
                                    onChange={handleOfferChange}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="pm-btn-teal"
                                style={{ width: "100%", marginTop: "6px" }}
                            >
                                Publish Offer to Customer List
                            </button>
                        </form>

                        {offerMessage && (
                            <p style={{ marginTop: "14px", fontWeight: 700, color: "#0B6B64", fontSize: "13.5px" }}>
                                {offerMessage}
                            </p>
                        )}

                        {offers.length > 0 && (
                            <div style={{ marginTop: "22px", borderTop: "1px solid #F1EDF8", paddingTop: "16px" }}>
                                <h3 style={{ color: "#1B1830", fontSize: "14.5px", marginBottom: "10px" }}>
                                    Active Offers on Customer List ({offers.length})
                                </h3>
                                {offers.map((offer) => {
                                    const originalPrice = offer.product?.price || 0;
                                    const discountedPrice = Math.round(
                                        originalPrice * (1 - offer.discountPercent / 100)
                                    );
                                    return (
                                        <div
                                            key={offer._id}
                                            style={{
                                                background: "#F9F7FE",
                                                border: "1px solid #E7E0F7",
                                                borderRadius: "10px",
                                                padding: "12px 14px",
                                                marginBottom: "10px",
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                                gap: "10px"
                                            }}
                                        >
                                            <div>
                                                <strong style={{ color: "#1B1830", fontSize: "13.5px" }}>
                                                    {offer.title}
                                                </strong>{" "}
                                                <span className="pm-pill-mint">{offer.discountPercent}% OFF</span>
                                                <p style={{ fontSize: "12.5px", color: "#5E5A75", margin: "4px 0 0" }}>
                                                    {offer.product?.name} ({"\u20B9"}{originalPrice} {"\u2192"} {"\u20B9"}{discountedPrice})
                                                    {offer.couponCode ? ` \u2022 Code: ${offer.couponCode}` : ""}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteOffer(offer._id)}
                                                style={{
                                                    padding: "6px 10px",
                                                    borderRadius: "8px",
                                                    border: "none",
                                                    background: "#FEE2E2",
                                                    color: "#B91C1C",
                                                    cursor: "pointer",
                                                    fontWeight: 700,
                                                    fontSize: "12px"
                                                }}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </div>
            )}

            {!showAddSection && message && (
                <p style={{ marginBottom: "14px", fontWeight: 700, color: "#0B6B64" }}>
                    {message}
                </p>
            )}

            {showManageSection && (
                <section id="manage-products" className="pm-catalog-layout">
                    <aside className="pm-sidebar-rail">
                        <div className="pm-rail-box">
                            <h3 className="pm-rail-title">Categories</h3>
                            <button
                                type="button"
                                className={`pm-rail-item ${category === "All" ? "active" : ""}`}
                                onClick={() => setCategory("All")}
                            >
                                <span>All Categories</span>
                                <span>{products.length}</span>
                            </button>
                            {uniqueCategories.map((cat) => (
                                <button
                                    key={cat}
                                    type="button"
                                    className={`pm-rail-item ${category === cat ? "active" : ""}`}
                                    onClick={() => setCategory(cat)}
                                >
                                    <span>{cat}</span>
                                    <span>{categoryCounts[cat] || 0}</span>
                                </button>
                            ))}
                        </div>

                        <div className="pm-rail-box">
                            <h3 className="pm-rail-title">Price Range</h3>
                            {PRICE_RANGES.map((range) => (
                                <button
                                    key={range.id}
                                    type="button"
                                    className={`pm-rail-item ${priceRange === range.id ? "active" : ""}`}
                                    onClick={() => setPriceRange(range.id)}
                                >
                                    <span>{range.label}</span>
                                </button>
                            ))}
                        </div>

                        <div className="pm-rail-box">
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center"
                                }}
                            >
                                <span style={{ fontSize: "12px", fontWeight: 700, color: "#5E5A75" }}>
                                    Catalog Value
                                </span>
                                <span
                                    style={{
                                        width: "8px",
                                        height: "8px",
                                        borderRadius: "50%",
                                        background: "#0B6B64",
                                        display: "inline-block"
                                    }}
                                />
                            </div>
                            <p
                                style={{
                                    margin: "8px 0 4px",
                                    fontSize: "20px",
                                    fontWeight: 800,
                                    color: "#1B1830"
                                }}
                            >
                                {"\u20B9"}{visibleCatalogValue.toLocaleString("en-IN")}
                            </p>
                            <p style={{ margin: 0, fontSize: "11px", color: "#6E6A85" }}>
                                Sum of currently visible items
                            </p>
                        </div>
                    </aside>

                    <div>
                        <div className="pm-toolbar">
                            <input
                                className="pm-input"
                                type="text"
                                placeholder="Search by name, category..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                style={{ flex: "1 1 240px" }}
                            />

                            <select
                                className="pm-select"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                style={{ width: "auto", minWidth: "155px" }}
                            >
                                <option value="All">All Categories</option>
                                {uniqueCategories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>

                            <select
                                className="pm-select"
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value)}
                                style={{ width: "auto", minWidth: "155px" }}
                            >
                                <option value="">Sort by Price</option>
                                <option value="low-high">Price: Low to High</option>
                                <option value="high-low">Price: High to Low</option>
                            </select>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    className="pm-btn-ghost"
                                    onClick={handleResetFilters}
                                >
                                    Reset
                                </button>
                            )}
                        </div>

                        {loading ? (
                            <p>Loading products...</p>
                        ) : sortedProducts.length === 0 ? (
                            <div className="pm-studio-card">
                                <p style={{ margin: 0, fontWeight: 600 }}>No matching products found.</p>
                            </div>
                        ) : (
                            <div className="pm-cards-grid">
                                {sortedProducts.map((product) => {
                                    const isSaved = wishlistIds.includes(product._id);

                                    return (
                                        <div className="pm-product-card" key={product._id}>
                                            <div className="pm-photo-frame">
                                                <img
                                                    src={
                                                        product.image ||
                                                        "https://placehold.co/300x200"
                                                    }
                                                    alt={product.name}
                                                />
                                            </div>

                                            <div className="pm-card-meta">
                                                <span className="pm-cat-pill">
                                                    {product.category || "General"}
                                                </span>
                                                <span className="pm-card-price">
                                                    {"\u20B9"}{Number(product.price || 0).toLocaleString("en-IN")}
                                                </span>
                                            </div>

                                            <h3 className="pm-card-title">{product.name}</h3>

                                            <p className="pm-card-desc">
                                                {product.description}
                                            </p>

                                            <button
                                                type="button"
                                                className="pm-btn-maroon"
                                                style={{ width: "100%" }}
                                                onClick={() =>
                                                    navigate(`/products/${product._id}`)
                                                }
                                            >
                                                View Details
                                            </button>

                                            {isAdmin && (
                                                <div className="pm-card-subactions">
                                                    <button
                                                        type="button"
                                                        className="pm-link-btn edit"
                                                        onClick={() =>
                                                            navigate(`/edit-product/${product._id}`)
                                                        }
                                                    >
                                                        {"\u270E"} Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="pm-link-btn delete"
                                                        onClick={() => handleDelete(product._id)}
                                                    >
                                                        {"\uD83D\uDDD1"} Delete
                                                    </button>
                                                </div>
                                            )}

                                            {(!user || isCustomer) && (
                                                <div className="pm-card-subactions">
                                                    <button
                                                        type="button"
                                                        className="pm-link-btn edit"
                                                        onClick={() => handleAddToCart(product._id)}
                                                    >
                                                        + Add to Cart
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="pm-link-btn wish"
                                                        onClick={() => handleToggleWishlist(product._id)}
                                                    >
                                                        {isSaved ? "\u2665 Saved" : "\u2661 Wishlist"}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>
            )}
        </div>
    );
}

export default Products;