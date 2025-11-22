// =====================
//      NAVIGÁCIÓ
// =====================

const navToggle = document.getElementById("navToggle");
const nav = document.querySelector(".nav");

if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    nav.classList.toggle("open");
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
    });
  });
}

// =====================
//   KATEGÓRIA SZŰRÉS
// =====================

const filterButtons = document.querySelectorAll(".filter-btn");
const productCards = document.querySelectorAll(".product-card");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;

    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    productCards.forEach((card) => {
      const category = card.dataset.category;

      if (filter === "all" || filter === category) {
        card.style.display = "flex";
      } else {
        card.style.display = "none";
      }
    });
  });
});

// =====================
//   RÉSZLETEK MODAL
// =====================

const detailsModal = document.getElementById("detailsModal");
const modalTitle = document.getElementById("modalTitle");
const modalContent = document.getElementById("modalContent");
const modalClose = document.getElementById("modalClose");
const modalBackdrop = document.getElementById("modalBackdrop");
const detailButtons = document.querySelectorAll(".btn-details");

function openDetailsModal(title, content) {
  if (!detailsModal) return;
  modalTitle.textContent = title;
  modalContent.textContent = content;
  detailsModal.classList.add("show");
}

function closeDetailsModal() {
  if (!detailsModal) return;
  detailsModal.classList.remove("show");
}

detailButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const name = btn.dataset.name || "Epoxi termék";
    const content = btn.dataset.content;
    openDetailsModal(name, content);
  });
});

[modalClose, modalBackdrop].forEach((el) => {
  if (!el) return;
  el.addEventListener("click", closeDetailsModal);
});

// =====================
//      KOSÁR + EGYENLEG
// =====================

// Anyagi keret (egyenleg) – FELADAT SZERINT
const STARTING_BALANCE = 100000; // 100 000 Ft
const DISCOUNT_RATE = 0.1; // 10% kedvezmény
let discountUsed = false;

let cart = [];

const cartButton = document.getElementById("cartButton");
const cartCount = document.getElementById("cartCount");
const cartModal = document.getElementById("cartModal");
const cartBackdrop = document.getElementById("cartBackdrop");
const cartClose = document.getElementById("cartClose");
const cartItemsContainer = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartTotalDiscounted = document.getElementById("cartTotalDiscounted");
const balanceAfterPurchase = document.getElementById("balanceAfterPurchase");
const cartClearBtn = document.getElementById("cartClear");
const addToCartButtons = document.querySelectorAll(".btn-add-cart");
const balanceDisplay = document.getElementById("balanceDisplay");
const applyDiscountBtn = document.getElementById("applyDiscount");

// Segéd: formázott ár
function formatPrice(value) {
  return value.toLocaleString("hu-HU") + " Ft";
}

// Kosár összeg
function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// Kedvezménnyel csökkentett összeg
function getEffectiveTotal() {
  const total = getCartTotal();
  if (discountUsed) {
    return Math.round(total * (1 - DISCOUNT_RATE));
  }
  return total;
}

// Egyenleg kiírása (mindig ugyanaz a keret, pl. 500 000 Ft)
function updateBalanceDisplay() {
  if (!balanceDisplay) return;
  balanceDisplay.textContent = "Egyenleg: " + formatPrice(STARTING_BALANCE);
}

// Kosár számláló frissítése
function updateCartCount() {
  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (cartCount) {
    cartCount.textContent = totalQty;
  }
}

// Összegek és egyenleg kiírása a kosárban
function updateTotalsUI() {
  const total = getCartTotal();
  const effective = getEffectiveTotal();
  const remaining = Math.max(STARTING_BALANCE - effective, 0);

  if (cartTotal) {
    cartTotal.textContent = formatPrice(total);
  }
  if (cartTotalDiscounted) {
    cartTotalDiscounted.textContent = formatPrice(effective);
  }
  if (balanceAfterPurchase) {
    balanceAfterPurchase.textContent = formatPrice(remaining);
  }

  updateBalanceDisplay();
}

// Kosár kirajzolása
function renderCart() {
  if (!cartItemsContainer) return;

  // Ha a kosár üres
  if (cart.length === 0) {
    cartItemsContainer.innerHTML =
      '<p class="cart-empty">A kosár jelenleg üres.</p>';

    // Kedvezmény kikapcsolása, ha nincs termék
    discountUsed = false;
    if (applyDiscountBtn) {
      applyDiscountBtn.disabled = true;
      applyDiscountBtn.classList.add("disabled");
    }

    updateTotalsUI();
    return;
  }

  // Ha van termék → engedélyezzük a kedvezmény gombot (ha még nem használták el)
  if (!discountUsed && applyDiscountBtn) {
    applyDiscountBtn.disabled = false;
    applyDiscountBtn.classList.remove("disabled");
  }

  const itemsHtml = cart
    .map(
      (item) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <span class="cart-item-name">${item.name}</span>
          <span class="cart-item-details">
            ${item.quantity} × ${formatPrice(item.price)}
          </span>
        </div>
        <button
          class="cart-item-remove"
          data-id="${item.id}"
        >
          Törlés
        </button>
      </div>
    `
    )
    .join("");

  cartItemsContainer.innerHTML = itemsHtml;
  updateTotalsUI();
}

// FELADAT: mielőtt hozzáadunk egy tételt, ellenőrizzük az anyagi keretet
function canAddItem(price) {
  const currentTotal = getCartTotal();
  const newTotal = currentTotal + price;

  const newEffectiveTotal = discountUsed
    ? Math.round(newTotal * (1 - DISCOUNT_RATE))
    : newTotal;

  return newEffectiveTotal <= STARTING_BALANCE;
}

// Termék hozzáadása
function addToCart(id, name, price) {
  // Először ellenőrizzük, belefér-e az anyagi keretbe
  if (!canAddItem(price)) {
    alert(
      "Nincs elég egyenleged ehhez a tételhez!\n" +
        "Próbáld meg eltávolítani valamit a kosárból, vagy alkalmazz kedvezményt."
    );
    return;
  }

  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id, name, price, quantity: 1 });
  }

  updateCartCount();
  renderCart();
}

// Egy termék törlése
function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  updateCartCount();
  renderCart();
}

// Kosár ürítése
function clearCart() {
  cart = [];
  discountUsed = false;
  if (applyDiscountBtn) {
    applyDiscountBtn.disabled = false;
    applyDiscountBtn.classList.remove("disabled");
  }
  updateCartCount();
  renderCart();
}

// Kedvezmény alkalmazása – FELADAT: csak egyszer lehet
if (applyDiscountBtn) {
  applyDiscountBtn.addEventListener("click", () => {
    if (discountUsed) {
      alert("A kedvezményt már egyszer felhasználtad.");
      return;
    }

    if (getCartTotal() === 0) {
      alert("Üres kosárra nem lehet kedvezményt alkalmazni.");
      return;
    }

    discountUsed = true;
    alert("Kedvezmény érvényesítve! (" + DISCOUNT_RATE * 100 + "%)");
    applyDiscountBtn.disabled = true;
    applyDiscountBtn.classList.add("disabled");
    renderCart(); // újraszámol mindent
  });
}

// Gombok eseménykezelők

// ==========================
//  Kép kattintás = kosárba
// ==========================

const productImages = document.querySelectorAll(
  ".product-card .product-image img"
);

productImages.forEach((img) => {
  img.addEventListener("click", () => {
    const card = img.closest(".product-card");
    const addBtn = card.querySelector(".btn-add-cart");

    if (!addBtn) return;

    const id = addBtn.dataset.id;
    const name = addBtn.dataset.name;
    const price = parseInt(addBtn.dataset.price, 10);

    addToCart(id, name, price);
  });
});

addToCartButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.dataset.id;
    const name = btn.dataset.name || "Ismeretlen termék";
    const price = parseInt(btn.dataset.price || "0", 10);

    if (!id) return;
    addToCart(id, name, price);
  });
});

if (cartButton && cartModal) {
  cartButton.addEventListener("click", () => {
    cartModal.classList.add("show");
    renderCart();
  });
}

[cartClose, cartBackdrop].forEach((el) => {
  if (!el) return;
  el.addEventListener("click", () => {
    cartModal.classList.remove("show");
  });
});

if (cartClearBtn) {
  cartClearBtn.addEventListener("click", () => {
    alert("Minden tételt eltávolított a kosárból!");
    clearCart();
  });
}

// Eseménydelegálás: törlés gombok a kosárban
if (cartItemsContainer) {
  cartItemsContainer.addEventListener("click", (e) => {
    const target = e.target;
    if (target.classList.contains("cart-item-remove")) {
      const id = target.dataset.id;
      if (id) removeFromCart(id);
    }
  });
}

// ESC gomb: mindkét modal zárása
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeDetailsModal();
    if (cartModal) {
      cartModal.classList.remove("show");
    }
  }
});

// Oldal betöltéskor írjuk ki az egyenleget
updateBalanceDisplay();
