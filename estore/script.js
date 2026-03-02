/* CART DATA */
const cart = {};

const cartBody = document.getElementById("cart-body");
const cartTotal = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("checkout-btn");
const paymentMessage = document.getElementById("payment-message");
const paymentForm = document.getElementById("payment-form");

/* ADD TO CART */
document.querySelectorAll(".add-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const card = btn.closest(".product-card");

    const name = card.dataset.name;
    const price = parseFloat(card.dataset.price);
    const img = card.dataset.img;

    addToCart(name, price, img);
  });
});

function addToCart(name, price, img) {
  if (cart[name]) {
    cart[name].qty++;
  } else {
    cart[name] = { price, img, qty: 1 };
  }
  updateCart();
}

function removeFromCart(name) {
  delete cart[name];
  updateCart();
}

function updateCart() {
  cartBody.innerHTML = "";
  let total = 0;

  for (let name in cart) {
    const item = cart[name];
    total += item.price * item.qty;

    const row = document.createElement("tr");
    row.innerHTML = `
            <td><img src="${item.img}" width="40"> ${name}</td>
            <td>$${item.price}</td>
            <td>${item.qty}</td>
            <td><button class="remove-btn">X</button></td>
        `;

    row.querySelector(".remove-btn").addEventListener("click", () => removeFromCart(name));
    cartBody.appendChild(row);
  }

  cartTotal.innerText = `Total: $${total.toFixed(2)}`;
}

/* PRODUCT DETAILS MODAL */
const modal = document.getElementById("product-modal");
const modalImg = document.getElementById("modal-img");
const modalName = document.getElementById("modal-name");
const modalDesc = document.getElementById("modal-desc");
const modalPrice = document.getElementById("modal-price");
const closeBtn = document.querySelector(".close-btn");

document.querySelectorAll(".details-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const card = btn.closest(".product-card");

    modalImg.src = card.dataset.img;
    modalName.innerText = card.dataset.name;
    modalDesc.innerText = card.dataset.desc;
    modalPrice.innerText = `$${card.dataset.price}`;
    modal.style.display = "flex";
  });
});

closeBtn.addEventListener("click", () => modal.style.display = "none");
window.addEventListener("click", (e) => { if (e.target === modal) modal.style.display = "none"; });

/* DYNAMIC PAYMENT FORM */
document.querySelectorAll("input[name='payment']").forEach((radio) => {
  radio.addEventListener("change", () => {
    const method = radio.value;
    paymentForm.innerHTML = "";

    if (method === "JazzCash" || method === "EasyPaisa") {
      paymentForm.innerHTML = `
        <label>Mobile Number:</label>
        <input type="text" id="mobile-number" maxlength="11" placeholder="03001234567"/>
      `;
    } else if (method === "Card") {
      paymentForm.innerHTML = `
        <label>Card Number:</label>
        <input type="text" id="card-number" maxlength="16" placeholder="4242424242424242"/>
        <label>Expiry (MM/YY):</label>
        <input type="text" id="card-expiry" maxlength="5" placeholder="12/25"/>
        <label>CVV:</label>
        <input type="text" id="card-cvv" maxlength="3" placeholder="123"/>
      `;
    }
  });
});

/* CHECKOUT BUTTON */
checkoutBtn.addEventListener("click", () => {

  if (Object.keys(cart).length === 0) {
    paymentMessage.innerText = "❌ Cart is empty";
    paymentMessage.style.color = "red";
    return;
  }

  const payment = document.querySelector("input[name='payment']:checked");
  if (!payment) {
    paymentMessage.innerText = "❌ Select payment method";
    paymentMessage.style.color = "red";
    return;
  }

  const method = payment.value;

  if (method === "JazzCash" || method === "EasyPaisa") {
    const mobile = document.getElementById("mobile-number").value.trim();
    if (!/^\d{11}$/.test(mobile)) {
      paymentMessage.innerText = "❌ Enter a valid 11-digit mobile number";
      paymentMessage.style.color = "red";
      return;
    }
  } else if (method === "Card") {
    const card = document.getElementById("card-number").value.trim();
    const expiry = document.getElementById("card-expiry").value.trim();
    const cvv = document.getElementById("card-cvv").value.trim();

    if (!/^\d{16}$/.test(card)) {
      paymentMessage.innerText = "❌ Card number must be 16 digits";
      paymentMessage.style.color = "red";
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      paymentMessage.innerText = "❌ Expiry must be MM/YY";
      paymentMessage.style.color = "red";
      return;
    }
    if (!/^\d{3}$/.test(cvv)) {
      paymentMessage.innerText = "❌ CVV must be 3 digits";
      paymentMessage.style.color = "red";
      return;
    }
  }

  paymentMessage.innerText = `✅ Payment successful using ${method}`;
  paymentMessage.style.color = "green";

  // Clear cart and payment form
  for (let item in cart) delete cart[item];
  updateCart();
  paymentForm.innerHTML = "";
  document.querySelectorAll("input[name='payment']").forEach(r => r.checked = false);
});