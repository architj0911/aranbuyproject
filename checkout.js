const totalEl = document.getElementById("checkoutTotal");

const cart = JSON.parse(localStorage.getItem("cart")) || [];

let total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

totalEl.textContent = `₹${total}`;
