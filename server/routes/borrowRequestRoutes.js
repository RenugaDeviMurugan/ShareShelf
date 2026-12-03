
const express = require("express");
const router = express.Router();

const {
    createBorrowRequest,
    getReceivedRequests,
    getMyRequests,
    updateRequestStatus,
    requestItemReturn,
    confirmItemReturn
} = require("../controllers/borrowRequestController");

const protect = require("../middleware/authMiddleware");

// All routes require authentication
router.use(protect);

// Submit a borrowing request
router.post("/", createBorrowRequest);

// View requests received by the owner
router.get("/received", getReceivedRequests);

// View requests submitted by the borrower
router.get("/my-requests", getMyRequests);

// Approve or reject a borrowing request
router.put("/:id/status", updateRequestStatus);

// Borrower requests return confirmation
router.put("/:id/request-return", requestItemReturn);

// Owner confirms the returned item
router.put("/:id/confirm-return", confirmItemReturn);

module.exports = router;
