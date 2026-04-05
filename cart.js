// cart.js - CART PAGE RENDERING & ACTIONS
document.addEventListener("DOMContentLoaded", () => {

  const cartItemsContainer = document.getElementById("cartItems");
  const cartTotalEl = document.getElementById("cartTotal");

  if (!cartItemsContainer || !cartTotalEl) return;

  function renderCart() {
    const cart = getCart(); // from cart-utils.js
    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {
      cartItemsContainer.innerHTML =
        `<p class="empty">Your cart is empty 🛒</p>`;
      cartTotalEl.textContent = "";
      updateCartCount();
      return;
    }

    let total = 0;

    cart.forEach(item => {
      total += Number(item.price) * Number(item.qty);

      cartItemsContainer.innerHTML += `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}">
          <div class="cart-details">
            <h4>${item.name}</h4>
            <p>₹${item.price}</p>
          </div>
          <div class="cart-actions">
            <button class="decrease" data-id="${item.id}">−</button>
            <span>${item.qty}</span>
            <button class="increase" data-id="${item.id}">+</button>
            <button class="remove" data-id="${item.id}">X</button>
          </div>
        </div>
      `;
    });

    cartTotalEl.textContent = `Total: ₹${total}`;
    updateCartCount();
  }

  // Event delegation for buttons
  cartItemsContainer.addEventListener("click", (e) => {
    const btn = e.target;
    const id = Number(btn.dataset.id);
    if (!id) return;

    let cart = getCart();
    const index = cart.findIndex(item => Number(item.id) === id);
    if (index === -1) return;

    if (btn.classList.contains("increase")) {
      cart[index].qty++;
    }

    if (btn.classList.contains("decrease")) {
      if (cart[index].qty > 1) cart[index].qty--;
    }

    if (btn.classList.contains("remove")) {
      cart.splice(index, 1);
    }

    saveCart(cart);
    renderCart();
  });

  renderCart();
});
