
const BorrowRequest = require("../models/BorrowRequest");
const Item = require("../models/Item");

// Create a borrowing request
const createBorrowRequest = async (req, res) => {
    try {
        const { itemId, message, requestedReturnDate } = req.body;

        if (!itemId || !requestedReturnDate) {
            return res.status(400).json({
                success: false,
                message: "Item ID and return date are required"
            });
        }

        const item = await Item.findById(itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        if (!item.isAvailable) {
            return res.status(400).json({
                success: false,
                message: "This item is not currently available"
            });
        }

        if (item.owner.toString() === req.user.id) {
            return res.status(400).json({
                success: false,
                message: "You cannot borrow your own item"
            });
        }

        const returnDate = new Date(requestedReturnDate);

        if (Number.isNaN(returnDate.getTime()) || returnDate <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid future return date"
            });
        }

        const existingRequest = await BorrowRequest.findOne({
            item: itemId,
            requester: req.user.id,
            status: { $in: ["Pending", "Approved", "ReturnRequested"] }
        });

        if (existingRequest) {
            return res.status(400).json({
                success: false,
                message: "You already have an active request for this item"
            });
        }

        const borrowRequest = await BorrowRequest.create({
            item: itemId,
            requester: req.user.id,
            owner: item.owner,
            message: message || "",
            requestedReturnDate: returnDate
        });

        res.status(201).json({
            success: true,
            message: "Borrowing request submitted successfully",
            borrowRequest
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get requests received by the owner
const getReceivedRequests = async (req, res) => {
    try {
        const requests = await BorrowRequest.find({
            owner: req.user.id
        })
            .populate("item", "title category location")
            .populate("requester", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get requests submitted by the borrower
const getMyRequests = async (req, res) => {
    try {
        const requests = await BorrowRequest.find({
            requester: req.user.id
        })
            .populate("item", "title category location")
            .populate("owner", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Approve or reject a borrowing request
const updateRequestStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Approved or Rejected"
            });
        }

        const request = await BorrowRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Borrowing request not found"
            });
        }

        if (request.owner.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to manage this request"
            });
        }

        if (request.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "This request has already been processed"
            });
        }

        if (status === "Approved") {
            const item = await Item.findById(request.item);

            if (!item || !item.isAvailable) {
                return res.status(400).json({
                    success: false,
                    message: "This item is no longer available"
                });
            }

            item.isAvailable = false;
            await item.save();
        }

        request.status = status;
        await request.save();

        res.status(200).json({
            success: true,
            message: `Borrowing request ${status.toLowerCase()} successfully`,
            request
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Borrower requests return confirmation
const requestItemReturn = async (req, res) => {
    try {
        const request = await BorrowRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Borrowing request not found"
            });
        }

        if (request.requester.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Only the borrower can request a return"
            });
        }

        if (request.status !== "Approved") {
            return res.status(400).json({
                success: false,
                message: "Only approved borrowing requests can be returned"
            });
        }

        request.status = "ReturnRequested";
        request.returnRequestedAt = new Date();

        await request.save();

        res.status(200).json({
            success: true,
            message: "Return request submitted. Waiting for owner confirmation.",
            request
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Owner confirms the returned item
const confirmItemReturn = async (req, res) => {
    try {
        const request = await BorrowRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Borrowing request not found"
            });
        }

        if (request.owner.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Only the owner can confirm the return"
            });
        }

        if (request.status !== "ReturnRequested") {
            return res.status(400).json({
                success: false,
                message: "There is no pending return confirmation"
            });
        }

        const item = await Item.findById(request.item);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        item.isAvailable = true;
        await item.save();

        request.status = "Returned";
        request.returnedAt = new Date();

        await request.save();

        res.status(200).json({
            success: true,
            message: "Item return confirmed successfully. Item is now available.",
            request
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createBorrowRequest,
    getReceivedRequests,
    getMyRequests,
    updateRequestStatus,
    requestItemReturn,
    confirmItemReturn
};
