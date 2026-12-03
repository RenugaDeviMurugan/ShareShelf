
const mongoose = require("mongoose");

const borrowRequestSchema = new mongoose.Schema(
    {
        item: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Item",
            required: true
        },

        requester: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        message: {
            type: String,
            default: "",
            trim: true
        },

        status: {
            type: String,
            enum: [
                "Pending",
                "Approved",
                "Rejected",
                "ReturnRequested",
                "Returned"
            ],
            default: "Pending"
        },

        requestedReturnDate: {
            type: Date,
            required: true
        },

        returnRequestedAt: {
            type: Date,
            default: null
        },

        returnedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "BorrowRequest",
    borrowRequestSchema
);
