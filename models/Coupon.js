const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },  // e.g. DISCOUNT10
  discountPercent: { type: Number, required: true }      // e.g. 10 = 10%
});

module.exports = mongoose.model("Coupon", couponSchema);
