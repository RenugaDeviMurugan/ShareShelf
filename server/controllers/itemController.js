
const Item = require("../models/Item");

// Add a new item
const addItem = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            location,
            condition,
            image
        } = req.body;

        if (!title || !description || !category || !location) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required item details"
            });
        }

        const item = await Item.create({
            title,
            description,
            category,
            location,
            condition,
            image,
            owner: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Item added successfully",
            item
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get all available items with search and filters
const getAllItems = async (req, res) => {
    try {
        const { search, category, location } = req.query;

        let filter = {
            isAvailable: true
        };

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        if (category && category !== "All Items") {
            filter.category = category;
        }

        if (location) {
            filter.location = {
                $regex: location,
                $options: "i"
            };
        }

        const items = await Item.find(filter)
            .populate("owner", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: items.length,
            items
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get items listed by the logged-in user
const getMyItems = async (req, res) => {
    try {
        const items = await Item.find({
            owner: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: items.length,
            items
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    addItem,
    getAllItems,
    getMyItems
};
