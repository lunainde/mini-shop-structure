// Minimal interactive logic: theme toggle, mobile menu, mini-cart

// --------- Helpers
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// --------- Theme toggle (persist to localStorage)
const body = document.body;
const themeBtn = $("#themeBtn");
const savedTheme = localStorage.getItem("theme");
if (savedTheme) body.setAttribute("data-theme", savedTheme);
themeBtn?.addEventListener("click", () => {
  const next = body.getAttribute("data-theme") === "dark" ? "light" : "dark";
  body.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
});

function setThemeIcon(){
  const dark = body.getAttribute("data-theme") === "dark";
  const icon = document.getElementById("themeIcon");
  if (!icon) return;
  // swap to a simple moon for dark mode
  icon.innerHTML = dark
    ? `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="none" stroke="currentColor"/>`
    : `<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor"/>
       <path d="M12 2v2M12 20v2M4 12H2M22 12h-2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M17.66 6.34l1.41-1.41M4.93 19.07l1.41-1.41" fill="none" stroke="currentColor"/>`;
}
setThemeIcon();
themeBtn?.addEventListener("click", setThemeIcon);


// --------- Mobile menu
const mobileToggle = $(".mobile-toggle");
const siteMenu = $("#site-menu");
mobileToggle?.addEventListener("click", () => {
  const open = siteMenu.classList.toggle("open");
  mobileToggle.setAttribute("aria-expanded", String(open));
});

// Smooth scroll CTA
$("#ctaShop")?.addEventListener("click", () => $("#products").scrollIntoView({ behavior: "smooth" }));

// --------- Products (data)
const PRODUCTS = {
  p1: { title: "Mono Tote", price: 29 },
  p2: { title: "Circle Mug", price: 19 },
  p3: { title: "Square Notebook", price: 14 }
};

// --------- Cart (very small demo cart)
const cartBtn = $("#cartBtn");
const cartPanel = $("#cartPanel");
const cartList = $("#cartList");
const cartCount = $("#cartCount");
const cartTotal = $("#cartTotal");
const closeCart = $("#closeCart");
const clearBtn = $("#clearBtn");
const checkoutBtn = $("#checkoutBtn");

// Cart model: { id -> qty }
let cart = {};

function openCart(open = true) {
  cartPanel.classList.toggle("open", open);
  cartBtn?.setAttribute("aria-expanded", String(open));
}
cartBtn?.addEventListener("click", () => openCart(!cartPanel.classList.contains("open")));
closeCart?.addEventListener("click", () => openCart(false));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") openCart(false); });

// Add to cart buttons
$$(".add").forEach(btn => {
  btn.addEventListener("click", () => {
    const id = btn.dataset.id;
    cart[id] = (cart[id] || 0) + 1;
    renderCart();
    openCart(true);
  });
});

function renderCart() {
  // Count & total
  const entries = Object.entries(cart);
  const count = entries.reduce((n, [, q]) => n + q, 0);
  cartCount.textContent = count;

  let total = 0;
  cartList.innerHTML = "";
  entries.forEach(([id, qty]) => {
    const { title, price } = PRODUCTS[id] || {};
    const line = document.createElement("div");
    line.className = "cart-item";
    const lineTotal = price * qty;
    total += lineTotal;
    line.innerHTML = `
      <div>
        <div><strong>${title ?? id}</strong></div>
        <div class="muted">€${price} × ${qty}</div>
      </div>
      <div style="display:flex; gap:6px; align-items:center">
        <button class="icon-btn qty-btn" data-act="dec" data-id="${id}" aria-label="Decrease">-</button>
        <button class="icon-btn qty-btn" data-act="inc" data-id="${id}" aria-label="Increase">+</button>
        <button class="icon-btn qty-btn" data-act="del" data-id="${id}" aria-label="Remove">×</button>
      </div>
    `;
    cartList.appendChild(line);
  });
  cartTotal.textContent = `€${total}`;
  if (entries.length === 0) cartList.innerHTML = `<div class="muted">Cart is empty.</div>`;
}

cartList?.addEventListener("click", (e) => {
  const btn = e.target.closest(".qty-btn");
  if (!btn) return;
  const id = btn.dataset.id;
  const act = btn.dataset.act;
  if (!(id in cart)) return;

  if (act === "inc") cart[id] += 1;
  if (act === "dec") cart[id] = Math.max(0, cart[id] - 1);
  if (act === "del") delete cart[id];
  if (cart[id] === 0) delete cart[id];

  renderCart();
});

clearBtn?.addEventListener("click", () => { cart = {}; renderCart(); });
checkoutBtn?.addEventListener("click", () => alert("Demo checkout — replace with your flow."));

// Initial render
renderCart();
