function getCart() {
  return JSON.parse(localStorage.getItem("cart") || "[]");
}
function setCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}
function addToCart(id, qty = 1) {
  const cart = getCart();
  const found = cart.find(c => c.id === id);
  if (found) found.qty += qty;
  else cart.push({ id, qty });
  setCart(cart);
  alert("Added to cart!");
}
function removeFromCart(id) {
  setCart(getCart().filter(c => c.id !== id));
}
function updateQty(id, qty) {
  const cart = getCart().map(c => c.id === id ? { id, qty: Number(qty) } : c);
  setCart(cart);
}
async function postJSON(url, data) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
function money(paise) {
  return "₹" + (paise / 100).toFixed(2);
}

