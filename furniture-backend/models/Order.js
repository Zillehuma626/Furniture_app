// models/Order.js
const mongoose = require("mongoose");
 const orderItemSchema = new mongoose.Schema({
  // Catalogue slug such as "luxury-sofa". The catalogue currently lives in
  // the app, so this is not an ObjectId reference into the products
  // collection. Switch it back to an ObjectId ref once products are seeded
  // into MongoDB and the app reads them from GET /api/products.
  productId: { type: String, required: true, trim: true },
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1 }
});
const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required:true
  },
  name: String,
  email: String,
  phone: String,
  address: String,
  paymentMethod: String,
  totalPrice: Number,
  items: [orderItemSchema],
  status: {
    type: String,
    default: "Pending"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Order", orderSchema);
