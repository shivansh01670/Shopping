// const express = require("express");
// const mongoose = require("mongoose");
// // const Stripe = require("stripe");
// const cors = require("cors");
// const path = require("path");

// const Product = require("./models/Product");
// const Coupon = require("./models/Coupon");
// const Order = require("./models/Order");

// const app = express();
// app.use(cors());
// app.use(express.json());

// // Connect MongoDB
// mongoose.connect("mongodb://127.0.0.1:27017/shop", {
//   useNewUrlParser: true,
//   useUnifiedTopology: true
// });

// // ✅ Stripe setup
// // const stripe = Stripe("sk_test_51RxWbAJgUZ7GHq9NGlw9RhLRaDGTu80Ih0LLx2WQSYWOMzt4lFQhbOEtz7WhCn4IvdHgITxsMAtE4hvtVVh5BIbs00Whlj9KIF"); // Replace with your Stripe Secret Key

// require("dotenv").config();
// const Stripe = require("stripe");
// const stripe = Stripe(process.env.STRIPE_KEY);

// // ✅ Serve all static files in /public
// app.use(express.static(path.join(__dirname, "public")));

// // --- Products ---
// app.get("/api/products", async (req, res) => {
//   res.json(await Product.find());
// });

// // --- Cart Calculation ---
// app.post("/api/cart/calculate",async (req, res) => {
//   const{items,couponCode}=req.body;
//   let subtotal=0;
//   for(const i of items){
//     const prod=await Product.findById(i.id)
//     subtotal += prod.price * i.qty;    
//   }
//   let discount=0;
//   if(couponCode){
//      const coupon = await Coupon.findOne({ code: couponCode });
//      if (coupon) discount = subtotal * (coupon.discountPercent / 100);
//   }
//   res.json({ subtotal, discount, total: subtotal - discount }); 

// });


// // --- Create Stripe Checkout Session ---
// app.post("/api/payments/create-checkout-session", async (req, res) => {
//   const { items, couponCode } = req.body;
//   let subtotal = 0;

//   for (const i of items) {
//     const prod = await Product.findById(i.id);
//     subtotal += prod.price * i.qty;
//   }

//   let discount = 0;
//   if (couponCode) {
//     const coupon = await Coupon.findOne({ code: couponCode });
//     if (coupon) discount = subtotal * (coupon.discountPercent / 100);
//   }

//   const total = subtotal - discount;

//   // Save local order in DB
//   const localOrder = new Order({ items, couponCode, subtotal, discount, total, status: "pending" });
//   await localOrder.save();

//   // Create Stripe Checkout Session
//   const session = await stripe.checkout.sessions.create({
//     payment_method_types: ["card"],
//     mode: "payment",
//     line_items: [
//       {
//         price_data: {
//           currency: "inr",
//           product_data: { name: "Shopping Cart Items" },
//           unit_amount: total * 100, // Stripe uses paise (like Razorpay)
//         },
//         quantity: 1,
//       },
//     ],
//     success_url: `http://localhost:3000/confirmation.html?orderId=${localOrder._id}`,
//     cancel_url: "http://localhost:3000/cart.html",
//   });

//   res.json({ localOrderId: localOrder._id, sessionId: session.id, amount: total });
// });

// // --- Confirm Order (after Stripe payment success) ---
// app.post("/api/orders/confirm", async (req, res) => {
//   const { localOrderId } = req.body;
//   const order = await Order.findById(localOrderId);
//   if (!order) return res.status(404).send("Not found");

//   order.status = "paid";
//   await order.save();

//   // Simulate assigning delivery partner after 3 min
//   setTimeout(async () => {
//     order.status = "assigned";
//     order.delivery_partner = "Ravi Kumar";
//     await order.save();
//     console.log("Delivery partner assigned →", order._id);
//   }, 3 * 60 * 1000);

//   res.json(order);
// });

// // --- Get Order Status ---
// app.get("/api/orders/:id", async (req, res) => {
//   const order = await Order.findById(req.params.id);
//   if (!order) return res.status(404).send("Not found");
//   res.json(order);
// });

// // ✅ Default route (index.html)
// app.get("/", (req, res) => {
//   res.sendFile(path.join(__dirname, "public", "index.html"));
// });

// // Start server
// app.listen(3000, () => console.log("🚀 Server running at http://localhost:3000"));


require("dotenv").config(); // Load environment variables first

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const Stripe = require("stripe");

const Product = require("./models/Product");
const Coupon = require("./models/Coupon");
const Order = require("./models/Order");

const app = express();
app.use(cors());
app.use(express.json());

// ✅ MongoDB connection (from .env or fallback)
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/shop", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// ✅ Stripe setup (read from .env)
const stripe = Stripe(process.env.STRIPE_KEY);

// ✅ Serve static files from /public
app.use(express.static(path.join(__dirname, "public")));

// --- Products ---
app.get("/api/products", async (req, res) => {
  res.json(await Product.find());
});

// --- Cart Calculation ---
app.post("/api/cart/calculate", async (req, res) => {
  const { items, couponCode } = req.body;
  let subtotal = 0;

  for (const i of items) {
    const prod = await Product.findById(i.id);
    subtotal += prod.price * i.qty;
  }

  let discount = 0;
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode });
    if (coupon) discount = subtotal * (coupon.discountPercent / 100);
  }

  res.json({ subtotal, discount, total: subtotal - discount });
});

// --- Create Stripe Checkout Session ---
app.post("/api/payments/create-checkout-session", async (req, res) => {
  const { items, couponCode } = req.body;
  let subtotal = 0;

  for (const i of items) {
    const prod = await Product.findById(i.id);
    subtotal += prod.price * i.qty;
  }

  let discount = 0;
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode });
    if (coupon) discount = subtotal * (coupon.discountPercent / 100);
  }

  const total = subtotal - discount;

  // Save order locally
  const localOrder = new Order({
    items,
    couponCode,
    subtotal,
    discount,
    total,
    status: "pending",
  });
  await localOrder.save();

  // Create Stripe Checkout Session
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "inr",
          product_data: { name: "Shopping Cart Items" },
          unit_amount: total * 100, // Stripe uses smallest currency unit
        },
        quantity: 1,
      },
    ],
    success_url: `http://localhost:3000/confirmation.html?orderId=${localOrder._id}`,
    cancel_url: "http://localhost:3000/cart.html",
  });

  res.json({ localOrderId: localOrder._id, sessionId: session.id, amount: total });
});

// --- Confirm Order ---
app.post("/api/orders/confirm", async (req, res) => {
  const { localOrderId } = req.body;
  const order = await Order.findById(localOrderId);
  if (!order) return res.status(404).send("Not found");

  order.status = "paid";
  await order.save();

  // Simulate assigning delivery partner after 3 minutes
  setTimeout(async () => {
    order.status = "assigned";
    order.delivery_partner = "Ravi Kumar";
    await order.save();
    console.log("Delivery partner assigned →", order._id);
  }, 3 * 60 * 1000);

  res.json(order);
});

// --- Get Order Status ---
app.get("/api/orders/:id", async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).send("Not found");
  res.json(order);
});

// ✅ Default route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
