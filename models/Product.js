const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },     // Product name
  price: { type: Number, required: true },    // Price in INR (not paise)
  img: { type: String }                       // Image URL
});

module.exports = mongoose.model("Product", productSchema);
