"use strict";

const products = [
  { id: 1, name: "Dinosaur Figure Set", price: 499, category: "action", emoji: "🦖" },
  { id: 2, name: "Building Blocks 100pcs", price: 799, category: "educational", emoji: "🧱" },
  { id: 3, name: "Princess Doll", price: 649, category: "dolls", emoji: "👸" },
  { id: 4, name: "Remote Control Car", price: 1299, category: "vehicles", emoji: "🚗" },
  { id: 5, name: "Math Puzzle Board", price: 349, category: "educational", emoji: "🧩" },
  { id: 6, name: "Superhero Action Figure", price: 399, category: "action", emoji: "🦸" },
  { id: 7, name: "Baby Doll with Bottle", price: 549, category: "dolls", emoji: "👶" },
  { id: 8, name: "Fire Truck Toy", price: 899, category: "vehicles", emoji: "🚒" }
];

const cart = new Map();
let activeCategory = "all";

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const cartModal = document.getElementById("cartModal");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

function formatPrice(amount) {
  return `₱${amount.toLocaleString("en-PH")}`;
}

function render() {
  const searchTerm = searchInput.value.trim().toLocaleLowerCase();
  const matchingProducts = products.filter((product) => {
    const matchesCategory = activeCategory === "all" || product.category === activeCategory;
    const matchesSearch = product.name.toLocaleLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  if (matchingProducts.length === 0) {
    productGrid.innerHTML = '<p class="empty-message">No toys found. Try another search or category.</p>';
    return;
  }

  productGrid.innerHTML = matchingProducts.map((product) => `
    <article class="product-card">
      <div class="product-image" role="img" aria-label="${product.name}">${product.emoji}</div>
      <div class="product-details">
        <p class="product-category">${product.category}</p>
        <h3>${product.name}</h3>
        <div class="product-bottom">
          <span class="product-price">${formatPrice(product.price)}</span>
          <button class="add-button" type="button" data-add-to-cart="${product.id}" aria-label="Add ${product.name} to cart">Add to Cart</button>
        </div>
      </div>
    </article>
  `).join("");
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  if (!product) {
    return;
  }

  const currentQuantity = cart.get(id) || 0;
  cart.set(id, currentQuantity + 1);
  updateCart();
}

function updateCart() {
  let quantityTotal = 0;
  let priceTotal = 0;
  const items = [];

  for (const [id, quantity] of cart) {
    const product = products.find((item) => item.id === id);
    if (!product) {
      continue;
    }

    quantityTotal += quantity;
    priceTotal += product.price * quantity;
    items.push(`
      <article class="cart-item">
        <span class="cart-item-emoji" aria-hidden="true">${product.emoji}</span>
        <div>
          <p class="cart-item-name">${product.name}</p>
          <p class="cart-item-quantity">Qty: ${quantity}</p>
        </div>
        <span class="cart-item-price">${formatPrice(product.price * quantity)}</span>
      </article>
    `);
  }

  cartCount.textContent = String(quantityTotal);
  cartCount.setAttribute("aria-label", `${quantityTotal} ${quantityTotal === 1 ? "item" : "items"} in cart`);
  cartItems.innerHTML = items.length > 0
    ? items.join("")
    : '<p class="cart-empty">Your cart is empty. Find a toy you love!</p>';
  cartTotal.textContent = formatPrice(priceTotal);
}

function openCart() {
  cartModal.classList.add("is-open");
  cartModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.getElementById("closeCartIcon").focus();
}

function closeCart() {
  cartModal.classList.remove("is-open");
  cartModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  document.getElementById("openCartButton").focus();
}

function checkout() {
  const total = [...cart].reduce((sum, [id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return sum + (product ? product.price * quantity : 0);
  }, 0);

  if (total === 0) {
    window.alert("Your cart is empty. Add a toy before checking out.");
    return;
  }

  window.alert(`Thank you for shopping at LaroLand!\nYour total is ${formatPrice(total)}.\nPayment: Cash on Delivery (COD).`);
  cart.clear();
  updateCart();
  closeCart();
}

document.querySelector(".filter-buttons").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) {
    return;
  }

  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter-button").forEach((filterButton) => {
    const isActive = filterButton === button;
    filterButton.classList.toggle("active", isActive);
    filterButton.setAttribute("aria-pressed", String(isActive));
  });
  render();
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add-to-cart]");
  if (button) {
    addToCart(Number(button.dataset.addToCart));
  }
});

searchInput.addEventListener("input", render);
document.getElementById("openCartButton").addEventListener("click", openCart);
document.getElementById("closeCartIcon").addEventListener("click", closeCart);
document.getElementById("closeCartButton").addEventListener("click", closeCart);
document.getElementById("checkoutButton").addEventListener("click", checkout);

cartModal.addEventListener("click", (event) => {
  if (event.target === cartModal) {
    closeCart();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartModal.classList.contains("is-open")) {
    closeCart();
  }
});

render();
updateCart();
