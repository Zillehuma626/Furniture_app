const express = require("express");
const Order = require("../models/Order");
const { protect } = require("../middleware/auth");
const router = express.Router();

/**
 * Place an order.
 *
 * `protect` puts the authenticated user on req.user. The owner of the order
 * is taken from there and never from the request body, so a client cannot
 * place an order on another user's behalf by sending their id.
 */
router.post("/", protect, async (req, res) => {
  try {
    const { name, email, phone, address, paymentMethod, totalPrice, items } =
      req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "No items in the order" });
    }

    for (const item of items) {
      // Product ids are catalogue slugs such as "luxury-sofa", not ObjectIds.
      if (typeof item.productId !== "string" || item.productId.trim() === "") {
        return res.status(400).json({ error: "Every item needs a productId" });
      }
      if (typeof item.name !== "string" || item.name.trim() === "") {
        return res
          .status(400)
          .json({ error: `Missing name for item ${item.productId}` });
      }
      if (typeof item.price !== "number" || !Number.isFinite(item.price) || item.price < 0) {
        return res
          .status(400)
          .json({ error: `Invalid price for item ${item.productId}` });
      }
      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        return res
          .status(400)
          .json({ error: `Invalid quantity for item ${item.productId}` });
      }
    }

    const newOrder = new Order({
      userId: req.user._id,
      name,
      email,
      phone,
      address,
      paymentMethod,
      totalPrice,
      items: items.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
    });

    const savedOrder = await newOrder.save();
    console.log("Order saved:", savedOrder._id.toString());

    res.status(201).json(savedOrder);
  } catch (error) {
    console.error("Order save error:", error);
    res.status(500).json({ error: "Server error while placing order" });
  }
});

/**
 * The signed-in user's order history, newest first.
 *
 * Scoped to req.user, so one account can never read another's orders.
 * The Flutter app had an "Order History" row that only showed a snackbar;
 * there was no route behind it.
 */
router.get("/", protect, async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 100);

    const orders = await Order.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit);

    res.status(200).json(orders);
  } catch (error) {
    console.error("Fetch orders error:", error);
    res.status(500).json({ error: "Server error while fetching orders" });
  }
});

module.exports = router;
