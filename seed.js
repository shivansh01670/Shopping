const mongoose = require("mongoose");
const Product = require("./models/Product");
const Coupon = require("./models/Coupon");

mongoose.connect("mongodb://127.0.0.1:27017/shop", {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function seed() {
  await Product.deleteMany();
  await Coupon.deleteMany();

  await Product.insertMany([
    { name: "Laptop", price: 50000, img: "https://picsum.photos/200?1" },
    { name: "Headphones", price: 2000, img: "https://picsum.photos/200?2" },
    { name: "Shoes", price: 3000, img: "https://picsum.photos/200?3" }
  ]);

  await Coupon.insertMany([
    { code: "DISCOUNT10", discountPercent: 10 },
    { code: "SAVE20", discountPercent: 20 }
  ]);

  console.log("✅ Database seeded!");
  process.exit();
}

seed();
