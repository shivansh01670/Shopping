const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  items: [
    {
      id: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
      qty: Number
    }
  ],
  couponCode: { type: String },
  subtotal: { type: Number },
  discount: { type: Number },
  total: { type: Number },
  status: { type: String, default: "pending" },  // pending → paid → assigned
  delivery_partner: { type: String }
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
