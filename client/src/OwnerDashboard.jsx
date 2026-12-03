
import { useEffect, useState } from "react";
import axios from "axios";

import {
    LayoutDashboard,
    BookOpen,
    Clock,
    CheckCircle,
    XCircle,
    MapPin,
    CalendarDays,
    RefreshCw,
    PackageCheck
} from "lucide-react";

import "./OwnerDashboard.css";

function OwnerDashboard() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState("");

    const fetchRequests = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const response = await axios.get(
                "http://localhost:5001/api/borrow-requests/received",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setRequests(response.data.requests || []);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to load borrowing requests."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    // Approve or reject a borrowing request
    const updateStatus = async (requestId, status) => {
        try {
            setUpdatingId(requestId);

            const token = localStorage.getItem("token");

            await axios.put(
                `http://localhost:5001/api/borrow-requests/${requestId}/status`,
                { status },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            await fetchRequests();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to update request status."
            );
        } finally {
            setUpdatingId("");
        }
    };

    // Owner confirms the returned item
    const confirmReturn = async (requestId) => {
        const confirmed = window.confirm(
            "Have you physically received this item from the borrower?"
        );

        if (!confirmed) return;

        try {
            setUpdatingId(requestId);

            const token = localStorage.getItem("token");

            await axios.put(
                `http://localhost:5001/api/borrow-requests/${requestId}/confirm-return`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Return confirmed! The item is now available again.");

            await fetchRequests();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to confirm item return."
            );
        } finally {
            setUpdatingId("");
        }
    };

    const pendingCount = requests.filter(
        (request) => request.status === "Pending"
    ).length;

    const approvedCount = requests.filter(
        (request) => request.status === "Approved"
    ).length;

    const rejectedCount = requests.filter(
        (request) => request.status === "Rejected"
    ).length;

    const returnedCount = requests.filter(
        (request) => request.status === "Returned"
    ).length;

    return (
        <div className="owner-dashboard">
            <header className="dashboard-header">
                <div className="dashboard-brand">
                    <span className="dashboard-logo">S</span>
                    <span>ShareShelf</span>
                </div>

                <span className="dashboard-label">
                    Owner Dashboard
                </span>
            </header>

            <main className="dashboard-main">
                <section className="dashboard-welcome">
                    <div>
                        <span className="dashboard-eyebrow">
                            YOUR COMMUNITY ACTIVITY
                        </span>

                        <h1>Owner Dashboard</h1>

                        <p>
                            Manage your shared items and borrowing requests.
                        </p>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={fetchRequests}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </section>

                <section className="dashboard-stats">
                    <div className="stat-card">
                        <div className="stat-icon">
                            <LayoutDashboard size={22} />
                        </div>
                        <span>Total Requests</span>
                        <h2>{requests.length}</h2>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon pending-icon">
                            <Clock size={22} />
                        </div>
                        <span>Pending</span>
                        <h2>{pendingCount}</h2>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon approved-icon">
                            <CheckCircle size={22} />
                        </div>
                        <span>Approved</span>
                        <h2>{approvedCount}</h2>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon rejected-icon">
                            <XCircle size={22} />
                        </div>
                        <span>Rejected</span>
                        <h2>{rejectedCount}</h2>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon approved-icon">
                            <PackageCheck size={22} />
                        </div>
                        <span>Returned</span>
                        <h2>{returnedCount}</h2>
                    </div>
                </section>

                <section className="requests-section">
                    <div className="requests-heading">
                        <div>
                            <h2>Borrowing Requests</h2>
                            <p>
                                Review requests received for your items.
                            </p>
                        </div>
                    </div>

                    {loading ? (
                        <p className="dashboard-message">
                            Loading requests...
                        </p>
                    ) : error ? (
                        <p className="dashboard-message error-message">
                            {error}
                        </p>
                    ) : requests.length === 0 ? (
                        <div className="dashboard-empty">
                            <BookOpen size={38} />
                            <h3>No requests yet</h3>
                            <p>
                                New borrowing requests will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="requests-list">
                            {requests.map((request) => (
                                <article
                                    className="request-card"
                                    key={request._id}
                                >
                                    <div className="request-top">
                                        <div>
                                            <span className="request-category">
                                                {request.item?.category || "Item"}
                                            </span>

                                            <h3>
                                                {request.item?.title || "Unavailable item"}
                                            </h3>
                                        </div>

                                        <span
                                            className={`status-badge ${request.status.toLowerCase()}`}
                                        >
                                            {request.status === "ReturnRequested"
                                                ? "Return Requested"
                                                : request.status}
                                        </span>
                                    </div>

                                    <div className="request-details">
                                        <p>
                                            <strong>Borrower:</strong>{" "}
                                            {request.requester?.name || "Unknown"}
                                        </p>

                                        <p>
                                            <strong>Email:</strong>{" "}
                                            {request.requester?.email || "Not available"}
                                        </p>

                                        <p>
                                            <MapPin size={15} />
                                            {request.item?.location || "Location unavailable"}
                                        </p>

                                        <p>
                                            <CalendarDays size={15} />
                                            Return by:{" "}
                                            {new Date(
                                                request.requestedReturnDate
                                            ).toLocaleDateString()}
                                        </p>

                                        {request.returnRequestedAt && (
                                            <p>
                                                <strong>Return requested:</strong>{" "}
                                                {new Date(
                                                    request.returnRequestedAt
                                                ).toLocaleDateString()}
                                            </p>
                                        )}

                                        {request.returnedAt && (
                                            <p>
                                                <strong>Return confirmed:</strong>{" "}
                                                {new Date(
                                                    request.returnedAt
                                                ).toLocaleDateString()}
                                            </p>
                                        )}
                                    </div>

                                    {request.message && (
                                        <div className="borrower-message">
                                            <strong>Borrower's message</strong>
                                            <p>{request.message}</p>
                                        </div>
                                    )}

                                    {request.status === "Pending" && (
                                        <div className="request-actions">
                                            <button
                                                className="approve-button"
                                                disabled={updatingId === request._id}
                                                onClick={() =>
                                                    updateStatus(request._id, "Approved")
                                                }
                                            >
                                                <CheckCircle size={17} />
                                                Approve
                                            </button>

                                            <button
                                                className="reject-button"
                                                disabled={updatingId === request._id}
                                                onClick={() =>
                                                    updateStatus(request._id, "Rejected")
                                                }
                                            >
                                                <XCircle size={17} />
                                                Reject
                                            </button>
                                        </div>
                                    )}

                                    {request.status === "ReturnRequested" && (
                                        <div className="request-actions">
                                            <button
                                                className="approve-button"
                                                disabled={updatingId === request._id}
                                                onClick={() =>
                                                    confirmReturn(request._id)
                                                }
                                            >
                                                <PackageCheck size={17} />
                                                {updatingId === request._id
                                                    ? "Confirming..."
                                                    : "Confirm Return"}
                                            </button>
                                        </div>
                                    )}

                                    {request.status === "Returned" && (
                                        <div className="request-actions">
                                            <span className="return-confirmed-label">
                                                <CheckCircle size={17} />
                                                Item successfully returned
                                            </span>
                                        </div>
                                    )}
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default OwnerDashboard;
