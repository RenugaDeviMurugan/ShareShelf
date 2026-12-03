
import { useState, useEffect } from "react";
import axios from "axios";
import OwnerDashboard from "./OwnerDashboard";
import MyRequests from "./MyRequests";

import {
  Search,
  Plus,
  BookOpen,
  Laptop,
  Wrench,
  Armchair,
  MapPin,
  Heart,
  ArrowRight,
  Users,
  ShieldCheck,
  LayoutDashboard,
  ClipboardList,
  X
} from "lucide-react";

import "./App.css";

const categories = [
  "All Items",
  "Books",
  "Electronics",
  "Tools",
  "Furniture",
  "Other"
];

const categoryIcons = {
  Books: BookOpen,
  Electronics: Laptop,
  Tools: Wrench,
  Furniture: Armchair,
  Other: BookOpen
};

function App() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Items");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showDashboard, setShowDashboard] = useState(false);
  const [showMyRequests, setShowMyRequests] = useState(false);
  const [showListItem, setShowListItem] = useState(false);

  const [selectedItem, setSelectedItem] = useState(null);
  const [requestMessage, setRequestMessage] = useState("");
  const [requestedReturnDate, setRequestedReturnDate] = useState("");
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestError, setRequestError] = useState("");

  const [notice, setNotice] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Books",
    location: "",
    condition: "Good"
  });

  useEffect(() => {
    if (showDashboard || showMyRequests || showListItem) return;

    const fetchItems = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await axios.get(
          "http://localhost:5001/api/items",
          {
            params: {
              search: search.trim(),
              category: activeCategory,
              location: location.trim()
            }
          }
        );

        setItems(response.data.items || []);
      } catch (error) {
        console.error("Error fetching items:", error);
        setError("Unable to load items. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    const delaySearch = setTimeout(fetchItems, 400);

    return () => clearTimeout(delaySearch);
  }, [
    search,
    activeCategory,
    location,
    showDashboard,
    showMyRequests,
    showListItem
  ]);

  const handleFormChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAddItem = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please log in before listing an item.");
      return;
    }

    setFormLoading(true);
    setError("");

    try {
      await axios.post(
        "http://localhost:5001/api/items",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setNotice("Your item has been successfully listed!");

      setFormData({
        title: "",
        description: "",
        category: "Books",
        location: "",
        condition: "Good"
      });

      setShowListItem(false);
    } catch (error) {
      console.error("Error adding item:", error);

      setError(
        error.response?.data?.message ||
        "Unable to list your item. Please try again."
      );
    } finally {
      setFormLoading(false);
    }
  };

  // Submit a borrowing request
  const handleBorrowRequest = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      setRequestError("Please log in before sending a borrowing request.");
      return;
    }

    if (!selectedItem?._id) {
      setRequestError("Unable to identify this item. Please try again.");
      return;
    }

    setRequestLoading(true);
    setRequestError("");

    try {
      await axios.post(
        "http://localhost:5001/api/borrow-requests",
        {
          itemId: selectedItem._id,
          message: requestMessage.trim(),
          requestedReturnDate
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setNotice("Your borrowing request has been submitted successfully!");

      setSelectedItem(null);
      setRequestMessage("");
      setRequestedReturnDate("");
      setRequestError("");
    } catch (error) {
      console.error("Error submitting borrowing request:", error);

      setRequestError(
        error.response?.data?.message ||
        "Unable to submit your request. Please try again."
      );
    } finally {
      setRequestLoading(false);
    }
  };

  const goHome = () => {
    setShowDashboard(false);
    setShowMyRequests(false);
    setShowListItem(false);
    setError("");
  };

  // Dashboard, requests and listing pages
  if (showDashboard || showMyRequests || showListItem) {
    return (
      <div>
        <button
          onClick={goHome}
          style={{
            margin: "15px",
            padding: "10px 18px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            background: "#fff",
            cursor: "pointer",
            fontWeight: "600"
          }}
        >
          ← Back to Home
        </button>

        {showDashboard && <OwnerDashboard />}

        {showMyRequests && <MyRequests />}

        {showListItem && (
          <div style={{
            maxWidth: "650px",
            margin: "25px auto 60px",
            padding: "35px",
            background: "#fff",
            borderRadius: "18px",
            border: "1px solid #e5e7df",
            boxShadow: "0 12px 35px rgba(20, 60, 48, 0.08)"
          }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "15px"
            }}>
              <div>
                <span style={{
                  color: "#c66b4e",
                  fontSize: "12px",
                  fontWeight: "700",
                  letterSpacing: "2px"
                }}>
                  SHARE WITH YOUR COMMUNITY
                </span>

                <h2 style={{
                  color: "#173f35",
                  margin: "10px 0"
                }}>
                  List an Item
                </h2>

                <p style={{ color: "#777", marginTop: 0 }}>
                  Give useful items a second life by sharing them.
                </p>
              </div>

              <button
                onClick={goHome}
                style={{
                  border: "none",
                  background: "#f4f5ef",
                  borderRadius: "50%",
                  padding: "9px",
                  cursor: "pointer"
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddItem}>
              <label style={formLabel}>Item Title</label>

              <input
                style={formInput}
                type="text"
                name="title"
                placeholder="e.g. Engineering Mathematics Book"
                value={formData.title}
                onChange={handleFormChange}
                required
              />

              <label style={formLabel}>Description</label>

              <textarea
                style={{
                  ...formInput,
                  minHeight: "110px",
                  resize: "vertical"
                }}
                name="description"
                placeholder="Describe your item and its condition..."
                value={formData.description}
                onChange={handleFormChange}
                required
              />

              <label style={formLabel}>Category</label>

              <select
                style={formInput}
                name="category"
                value={formData.category}
                onChange={handleFormChange}
                required
              >
                {categories
                  .filter((category) => category !== "All Items")
                  .map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
              </select>

              <label style={formLabel}>Location</label>

              <input
                style={formInput}
                type="text"
                name="location"
                placeholder="e.g. Sattur"
                value={formData.location}
                onChange={handleFormChange}
                required
              />

              <label style={formLabel}>Item Condition</label>

              <select
                style={formInput}
                name="condition"
                value={formData.condition}
                onChange={handleFormChange}
              >
                <option value="New">New</option>
                <option value="Like New">Like New</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
              </select>

              {error && (
                <p style={{
                  color: "#b42318",
                  background: "#fff1f0",
                  padding: "12px",
                  borderRadius: "8px"
                }}>
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={formLoading}
                style={{
                  width: "100%",
                  padding: "15px",
                  marginTop: "22px",
                  background: "#174b3e",
                  color: "#fff",
                  border: "none",
                  borderRadius: "10px",
                  fontSize: "15px",
                  fontWeight: "700",
                  cursor: formLoading ? "wait" : "pointer"
                }}
              >
                {formLoading ? "Listing Item..." : "Publish Item"}
              </button>
            </form>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="logo">
          <span className="logo-icon">S</span>
          <span>ShareShelf</span>
        </div>

        <nav>
          <a href="#home">Home</a>
          <a href="#browse">Browse Items</a>
          <a href="#about">About</a>
        </nav>

        <div style={{
          display: "flex",
          gap: "10px",
          alignItems: "center",
          flexWrap: "wrap"
        }}>
          <button
            className="login-button"
            onClick={() => setShowMyRequests(true)}
          >
            <ClipboardList size={17} />
            My Requests
          </button>

          <button
            className="login-button"
            onClick={() => setShowDashboard(true)}
          >
            <LayoutDashboard size={17} />
            Owner Dashboard
          </button>
        </div>
      </header>

      <main>
        {/* Hero section */}
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">
              A COMMUNITY THAT SHARES
            </span>

            <h1>
              Share More.
              <br />
              Spend Less.
              <br />
              <span>Waste Less.</span>
            </h1>

            <p>
              Borrow what you need. Share what you have.
              Build a smarter and more connected community.
            </p>

            <div className="hero-actions">
              <button
                className="primary-button"
                onClick={() =>
                  document.getElementById("browse")?.scrollIntoView({
                    behavior: "smooth"
                  })
                }
              >
                Explore Items <ArrowRight size={18} />
              </button>

              <button
                className="secondary-button"
                onClick={() => setShowListItem(true)}
              >
                <Plus size={18} /> Share an Item
              </button>
            </div>

            <div className="hero-stats">
              <div>
                <strong>Community</strong>
                <span>Driven sharing</span>
              </div>

              <div>
                <strong>Affordable</strong>
                <span>Borrow instead of buy</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-card">
              <div className="visual-icon">
                <BookOpen size={42} />
              </div>

              <h3>One community.</h3>

              <h3 className="accent-text">
                Endless possibilities.
              </h3>

              <p>Every shared item makes a difference.</p>

              <div className="visual-bottom">
                <Users size={19} />

                <span>
                  Share resources. Build connections.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Browse items section */}
        <section className="browse-section" id="browse">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                DISCOVER & BORROW
              </span>

              <h2>Explore shared items</h2>

              <p>
                Find useful things shared by people around you.
              </p>
            </div>

            <button
              className="share-button"
              onClick={() => setShowListItem(true)}
            >
              <Plus size={18} /> List an Item
            </button>
          </div>

          {notice && (
            <p style={{
              color: "#176b45",
              background: "#eaf7ef",
              padding: "12px 16px",
              borderRadius: "9px"
            }}>
              {notice}
            </p>
          )}

          <div className="search-box">
            <Search size={21} />

            <input
              type="text"
              placeholder="Search for books, tools, electronics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="search-box">
            <MapPin size={21} />

            <input
              type="text"
              placeholder="Filter by location..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="categories">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  activeCategory === category
                    ? "category active"
                    : "category"
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Item cards */}
          <div className="items-grid">
            {loading ? (
              <p className="empty-message">
                Loading available items...
              </p>
            ) : error ? (
              <p className="empty-message">{error}</p>
            ) : items.length > 0 ? (
              items.map((item) => {
                const ItemIcon =
                  categoryIcons[item.category] || BookOpen;

                return (
                  <article className="item-card" key={item._id}>
                    <div className="item-image">
                      <ItemIcon size={48} strokeWidth={1.5} />

                      <button
                        className="favorite-button"
                        aria-label="Add to favorites"
                      >
                        <Heart size={19} />
                      </button>
                    </div>

                    <div className="item-details">
                      <span className="item-category">
                        {item.category}
                      </span>

                      <h3>{item.title}</h3>

                      <p>
                        Shared by{" "}
                        {item.owner?.name || "Community member"}
                      </p>

                      <div className="item-location">
                        <MapPin size={15} />
                        {item.location}
                      </div>

                      <button
                        className="request-button"
                        onClick={() => {
                          setSelectedItem(item);
                          setRequestMessage("");
                          setRequestedReturnDate("");
                          setRequestError("");
                        }}
                      >
                        View Details <ArrowRight size={16} />
                      </button>
                    </div>
                  </article>
                );
              })
            ) : (
              <p className="empty-message">
                No items found. Try another search.
              </p>
            )}
          </div>
        </section>

        {/* Item details and borrowing request modal */}
        {selectedItem && (
          <div
            role="presentation"
            onClick={(e) => {
              if (e.target === e.currentTarget && !requestLoading) {
                setSelectedItem(null);
                setRequestError("");
              }
            }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 1000,
              background: "rgba(12, 31, 25, 0.68)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "20px",
              overflowY: "auto"
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="item-dialog-title"
              style={{
                width: "100%",
                maxWidth: "560px",
                maxHeight: "90vh",
                overflowY: "auto",
                background: "#fffdf8",
                borderRadius: "20px",
                padding: "28px",
                boxSizing: "border-box",
                boxShadow: "0 24px 70px rgba(0,0,0,0.25)"
              }}
            >
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "15px"
              }}>
                <div>
                  <span style={{
                    color: "#c66b4e",
                    fontSize: "12px",
                    fontWeight: "700",
                    letterSpacing: "1.5px"
                  }}>
                    ITEM DETAILS
                  </span>

                  <h2 id="item-dialog-title" style={{
                    color: "#173f35",
                    margin: "8px 0 5px",
                    fontSize: "26px"
                  }}>
                    {selectedItem.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!requestLoading) {
                      setSelectedItem(null);
                      setRequestError("");
                    }
                  }}
                  aria-label="Close item details"
                  style={{
                    border: "none",
                    background: "#f0f2eb",
                    borderRadius: "50%",
                    padding: "9px",
                    cursor: requestLoading ? "not-allowed" : "pointer"
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              <div style={{
                background: "#f1f4ed",
                borderRadius: "12px",
                padding: "16px",
                margin: "15px 0"
              }}>
                <p style={{
                  color: "#43574d",
                  lineHeight: 1.7,
                  margin: 0
                }}>
                  {selectedItem.description || "No description provided."}
                </p>
              </div>

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                gap: "12px",
                marginBottom: "20px"
              }}>
                <div>
                  <span style={detailLabel}>Category</span>
                  <strong style={detailValue}>
                    {selectedItem.category || "—"}
                  </strong>
                </div>

                <div>
                  <span style={detailLabel}>Condition</span>
                  <strong style={detailValue}>
                    {selectedItem.condition || "Not specified"}
                  </strong>
                </div>

                <div>
                  <span style={detailLabel}>Location</span>
                  <strong style={detailValue}>
                    {selectedItem.location || "Not specified"}
                  </strong>
                </div>

                <div>
                  <span style={detailLabel}>Shared by</span>
                  <strong style={detailValue}>
                    {selectedItem.owner?.name || "Community member"}
                  </strong>
                </div>
              </div>

              <div style={{
                borderTop: "1px solid #e6e9e1",
                paddingTop: "18px"
              }}>
                <h3 style={{
                  color: "#173f35",
                  margin: "0 0 5px"
                }}>
                  Request to borrow this item
                </h3>

                <p style={{
                  color: "#788078",
                  fontSize: "13px",
                  margin: "0 0 12px"
                }}>
                  Choose the date you expect to return the item.
                </p>

                <form onSubmit={handleBorrowRequest}>
                  <label style={formLabel}>
                    Expected Return Date
                  </label>

                  <input
                    style={formInput}
                    type="date"
                    value={requestedReturnDate}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setRequestedReturnDate(e.target.value)}
                    required
                  />

                  <label style={formLabel}>
                    Message to the owner (optional)
                  </label>

                  <textarea
                    style={{
                      ...formInput,
                      minHeight: "85px",
                      resize: "vertical"
                    }}
                    value={requestMessage}
                    onChange={(e) => setRequestMessage(e.target.value)}
                    placeholder="Tell the owner why you need this item..."
                    maxLength={500}
                  />

                  {requestError && (
                    <p style={{
                      color: "#b42318",
                      background: "#fff1f0",
                      padding: "11px 12px",
                      borderRadius: "8px",
                      fontSize: "13px"
                    }}>
                      {requestError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={requestLoading}
                    style={{
                      width: "100%",
                      padding: "14px",
                      marginTop: "18px",
                      background: requestLoading ? "#789087" : "#174b3e",
                      color: "#fff",
                      border: "none",
                      borderRadius: "10px",
                      fontSize: "15px",
                      fontWeight: "700",
                      cursor: requestLoading ? "wait" : "pointer"
                    }}
                  >
                    {requestLoading
                      ? "Submitting Request..."
                      : "Send Borrowing Request"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Trust section */}
        <section className="trust-section" id="about">
          <div>
            <ShieldCheck size={30} />
            <h3>Built on trust</h3>
            <p>
              Encouraging responsible sharing within communities.
            </p>
          </div>

          <div>
            <Users size={30} />
            <h3>For everyone</h3>
            <p>
              Connecting college students and local communities.
            </p>
          </div>

          <div>
            <Heart size={30} />
            <h3>Share sustainably</h3>
            <p>
              Reduce unnecessary purchases and resource waste.
            </p>
          </div>
        </section>
      </main>

      <footer>
        <div className="logo">
          <span className="logo-icon">S</span>
          <span>ShareShelf</span>
        </div>

        <p>Share More. Spend Less. Waste Less.</p>
        <span>© 2026 ShareShelf</span>
      </footer>
    </div>
  );
}

const formLabel = {
  display: "block",
  marginTop: "18px",
  marginBottom: "8px",
  color: "#24483e",
  fontWeight: "600",
  fontSize: "14px"
};

const detailLabel = {
  display: "block",
  color: "#8a938b",
  fontSize: "12px",
  marginBottom: "5px"
};

const detailValue = {
  display: "block",
  color: "#24483e",
  fontSize: "14px",
  fontWeight: "650"
};

const formInput = {
  width: "100%",
  boxSizing: "border-box",
  padding: "13px 14px",
  border: "1px solid #dce3dc",
  borderRadius: "9px",
  outline: "none",
  fontSize: "14px",
  fontFamily: "inherit",
  background: "#fcfdfb"
};

export default App;
