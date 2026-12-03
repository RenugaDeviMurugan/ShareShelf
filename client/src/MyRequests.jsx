
import { useState, useEffect } from "react";
import axios from "axios";
import {
    BookOpen,
    CalendarDays,
    MapPin,
    PackageCheck,
    Clock,
    RefreshCw,
    ArrowLeft
} from "lucide-react";

import "./MyRequests.css";

function MyRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [processingId, setProcessingId] = useState("");

    const fetchRequests = async () => {
        setLoading(true);
        setError("");

        try {
            const token = localStorage.getItem("token");

            const response = await axios.get(
                "http://localhost:5001/api/borrow-requests/my-requests",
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
                "Unable to load your borrowing requests."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const requestReturn = async (requestId) => {
        const confirmed = window.confirm(
            "Have you handed this item back to its owner?"
        );

        if (!confirmed) return;

        setProcessingId(requestId);
        setMessage("");
        setError("");

        try {
            const token = localStorage.getItem("token");

            const response = await axios.put(
                `http://localhost:5001/api/borrow-requests/${requestId}/request-return`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setMessage(response.data.message);
            await fetchRequests();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to submit your return request."
            );
        } finally {
            setProcessingId("");
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case "Approved":
                return "approved";
            case "Rejected":
                return "rejected";
            case "Returned":
                return "returned";
            case "ReturnRequested":
                return "return-requested";
            default:
                return "pending";
        }
    };

    if (loading) {
        return (
            <div className="my-requests-page">
                <p className="my-requests-loading">
                    Loading your borrowing requests...
                </p>
            </div>
        );
    }

    return (
        <div className="my-requests-page">
            <div className="my-requests-header">
                <div>
                    <span className="my-requests-eyebrow">
                        YOUR SHARING ACTIVITY
                    </span>
                    <h1>My Borrowing Requests</h1>
                    <p>Track the items you borrow from your community.</p>
                </div>

                <button
                    className="refresh-requests-button"
                    onClick={fetchRequests}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {message && (
                <div className="requests-success-message">
                    <PackageCheck size={19} />
                    {message}
                </div>
            )}

            {error && (
                <div className="requests-error-message">
                    {error}
                </div>
            )}

            {requests.length === 0 ? (
                <div className="requests-empty">
                    <BookOpen size={45} />
                    <h2>No borrowing requests yet</h2>
                    <p>
                        When you request an item, your borrowing activity
                        will appear here.
                    </p>
                </div>
            ) : (
                <div className="my-requests-grid">
                    {requests.map((request) => (
                        <article
                            className="my-request-card"
                            key={request._id}
                        >
                            <div className="my-request-card-top">
                                <div className="my-request-icon">
                                    <BookOpen size={27} />
                                </div>

                                <span
                                    className={`my-request-status ${getStatusClass(
                                        request.status
                                    )}`}
                                >
                                    {request.status === "ReturnRequested"
                                        ? "Return Requested"
                                        : request.status}
                                </span>
                            </div>

                            <div className="my-request-details">
                                <span className="my-request-category">
                                    {request.item?.category || "Community Item"}
                                </span>

                                <h2>
                                    {request.item?.title || "Item unavailable"}
                                </h2>

                                <p>
                                    <MapPin size={15} />
                                    {request.item?.location || "Location unavailable"}
                                </p>

                                <p>
                                    <span>Owner:</span>{" "}
                                    {request.owner?.name || "Community member"}
                                </p>

                                <p>
                                    <CalendarDays size={15} />
                                    Return by:{" "}
                                    {request.requestedReturnDate
                                        ? new Date(
                                            request.requestedReturnDate
                                        ).toLocaleDateString()
                                        : "Not specified"}
                                </p>

                                <p>
                                    <Clock size={15} />
                                    Requested:{" "}
                                    {new Date(
                                        request.createdAt
                                    ).toLocaleDateString()}
                                </p>
                            </div>

                            {request.status === "Approved" && (
                                <button
                                    className="request-return-button"
                                    onClick={() => requestReturn(request._id)}
                                    disabled={processingId === request._id}
                                >
                                    <PackageCheck size={18} />
                                    {processingId === request._id
                                        ? "Submitting..."
                                        : "Mark as Returned"}
                                </button>
                            )}

                            {request.status === "ReturnRequested" && (
                                <div className="return-waiting-message">
                                    <Clock size={18} />
                                    Waiting for owner to confirm your return.
                                </div>
                            )}

                            {request.status === "Returned" && (
                                <div className="return-completed-message">
                                    <PackageCheck size={18} />
                                    Item successfully returned.
                                </div>
                            )}

                            {request.status === "Pending" && (
                                <div className="request-pending-message">
                                    Waiting for owner approval.
                                </div>
                            )}

                            {request.status === "Rejected" && (
                                <div className="request-rejected-message">
                                    This borrowing request was rejected.
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

export default MyRequests;
