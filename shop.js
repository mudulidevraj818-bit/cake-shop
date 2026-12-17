import { CAKES, SIZES, OCCASIONS, DESIGNS } from './menu.js';

const $ = (selector) => document.querySelector(selector);
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const cards = $('#cakeCards');
const search = $('#cakeSearch');
const filters = $('#categoryFilters');
const menuCount = $('#menuCount');
const emptyMenu = $('#emptyMenu');
const orderForm = $('#orderForm');
const orderCake = $('#orderCake');
const orderSize = $('#orderSize');
const cartList = $('#cartList');
const cartSummary = $('#cartSummary');
const cartFeedback = $('#cartFeedback');
const cart = new Map();
let activeCategory = 'All';

function renderFilters() {
  const categories = ['All', ...new Set(CAKES.map((cake) => cake.category))];
  filters.innerHTML = categories.map((category) => `
    <button class="filter-chip${category === activeCategory ? ' is-active' : ''}" type="button"
      data-category="${escapeHTML(category)}" aria-pressed="${category === activeCategory}">${escapeHTML(category)}</button>
  `).join('');
  filters.querySelectorAll('[data-category]').forEach((button) => button.addEventListener('click', () => {
    activeCategory = button.dataset.category;
    renderFilters();
    renderMenu();
    filters.querySelector(`[data-category="${activeCategory}"]`)?.focus();
  }));
}

function cardMarkup(cake) {
  const picture = cake.image
    ? `<img src="${escapeHTML(cake.image)}" alt="${escapeHTML(cake.name)} cake" loading="lazy">`
    : `<div class="cake-illustration" aria-hidden="true"><span>${escapeHTML(cake.icon)}</span><small>FLAVOR IDEA</small></div>`;
  const badge = cake.seasonal ? 'Seasonal idea' : cake.suggestion ? 'Flavor idea' : 'Menu cake';
  const price = Number.isFinite(cake.price) ? `from $${cake.price}` : 'Ask for price';
  return `<article class="cake-card${cake.suggestion ? ' is-suggestion' : ''}">
    <div class="cake-card-art">${picture}<span class="cake-tag">${badge}</span></div>
    <div class="cake-body"><div class="cake-row"><h3>${escapeHTML(cake.name)}</h3><span class="price">${price}</span></div>
      <p>${escapeHTML(cake.description)}</p>
      ${cake.suggestion ? '<p class="availability-note">Ask us about availability and ingredients.</p>' : ''}
      <button class="choose-cake" type="button" data-choose="${escapeHTML(cake.id)}">Choose this cake <span aria-hidden="true">↗</span></button>
    </div></article>`;
}

function renderMenu() {
  const query = search.value.trim().toLowerCase();
  const matches = CAKES.filter((cake) => {
    const categoryMatches = activeCategory === 'All' || cake.category === activeCategory;
    const queryMatches = `${cake.name} ${cake.description} ${cake.category}`.toLowerCase().includes(query);
    return categoryMatches && queryMatches;
  });
  cards.innerHTML = matches.map(cardMarkup).join('');
  menuCount.textContent = `Showing ${matches.length} of ${CAKES.length} cake ideas`;
  emptyMenu.hidden = matches.length > 0;
  cards.hidden = matches.length === 0;
  cards.querySelectorAll('[data-choose]').forEach((button) => button.addEventListener('click', () => {
    orderCake.value = button.dataset.choose;
    $('#order').scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => orderSize.focus(), 450);
  }));
}

function populateOrderOptions() {
  orderCake.insertAdjacentHTML('beforeend', CAKES.map((cake) =>
    `<option value="${escapeHTML(cake.id)}">${escapeHTML(cake.name)}${cake.suggestion ? ' · price on request' : ''}</option>`
  ).join(''));
  orderSize.insertAdjacentHTML('beforeend', SIZES.map((size) => `<option value="${escapeHTML(size)}">${escapeHTML(size)}</option>`).join(''));
  $('#occasion').innerHTML = OCCASIONS.map((occasion) => `<option>${escapeHTML(occasion)}</option>`).join('');
  $('#design').innerHTML = DESIGNS.map((design) => `<option>${escapeHTML(design)}</option>`).join('');
  $('#finderOccasion').innerHTML = OCCASIONS.map((occasion) => `<option>${escapeHTML(occasion)}</option>`).join('');
  $('#finderFlavor').innerHTML = ['Surprise me', ...new Set(CAKES.map((cake) => cake.category))]
    .map((flavor) => `<option value="${escapeHTML(flavor === 'Surprise me' ? 'surprise' : flavor)}">${escapeHTML(flavor)}</option>`).join('');
  $('#finderSize').innerHTML = SIZES.map((size) => `<option value="${escapeHTML(size)}">${escapeHTML(size)}</option>`).join('');
}

function renderCart() {
  const items = [...cart.values()];
  const quantity = items.reduce((total, item) => total + item.quantity, 0);
  if (!items.length) {
    cartList.innerHTML = '<p class="cart-empty">Your cake basket is empty. Choose a cake above to get started.</p>';
    cartSummary.textContent = 'No cakes added yet';
    return;
  }
  cartList.innerHTML = items.map((item) => `
    <div class="cart-item"><div><strong>${escapeHTML(item.cakeName)} × ${item.quantity}</strong>
      <small>${escapeHTML(item.size)}${Number.isFinite(item.price) ? ` · from $${item.price} each` : ' · price on request'}</small></div>
      <button class="remove-cake" type="button" data-remove="${escapeHTML(item.key)}" aria-label="Remove ${escapeHTML(item.cakeName)}">Remove</button>
    </div>`).join('');
  cartSummary.textContent = `${quantity} cake${quantity === 1 ? '' : 's'} in your basket · final price confirmed by the bakery`;
  cartList.querySelectorAll('[data-remove]').forEach((button) => button.addEventListener('click', () => {
    cart.delete(button.dataset.remove);
    renderCart();
  }));
}

function addCake(cakeId, size, quantity) {
  const cake = CAKES.find((entry) => entry.id === cakeId);
  if (!cake || !SIZES.includes(size)) return false;
  const key = `${cake.id}|${size}`;
  const existing = cart.get(key);
  if (!existing && cart.size >= 12) {
    cartFeedback.textContent = 'Please keep one order to 12 different cake and size choices or fewer.';
    return false;
  }
  if ((existing?.quantity || 0) + quantity > 10) {
    cartFeedback.textContent = 'Please add no more than 10 of the same cake size.';
    return false;
  }
  const total = [...cart.values()].reduce((sum, item) => sum + item.quantity, 0) + quantity;
  if (total > 20) {
    cartFeedback.textContent = 'Please keep one order to 20 cakes or fewer.';
    return false;
  }
  cart.set(key, { key, cakeId: cake.id, cakeName: cake.name, size, quantity: (existing?.quantity || 0) + quantity, price: cake.price });
  cartFeedback.textContent = `${cake.name} added to your basket.`;
  renderCart();
  return true;
}

$('#addCake').addEventListener('click', () => {
  const cakeId = orderCake.value;
  const size = orderSize.value;
  const quantity = Number($('#cakeQuantity').value);
  if (!cakeId || !size || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    cartFeedback.textContent = 'Choose a cake and size, then add 1 to 10 cakes.';
    return;
  }
  if (addCake(cakeId, size, quantity)) $('#cakeQuantity').value = '1';
});

$('#clearBasket').addEventListener('click', () => {
  cart.clear();
  cartFeedback.textContent = 'Basket cleared.';
  renderCart();
});

$('#cakeFinderForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const flavor = $('#finderFlavor').value;
  const occasion = $('#finderOccasion').value;
  const pool = flavor === 'surprise' ? CAKES : CAKES.filter((cake) => cake.category === flavor);
  const cake = pool.find((entry) => !entry.suggestion) || pool[0] || CAKES[0];
  const size = $('#finderSize').value;
  const result = $('#finderResult');
  result.innerHTML = `<div class="finder-match"><span class="finder-icon" aria-hidden="true">${escapeHTML(cake.icon)}</span>
    <div><p class="eyebrow">A little idea for ${escapeHTML(occasion.toLowerCase())}</p><h4>${escapeHTML(cake.name)}</h4>
    <p>${escapeHTML(cake.description)} ${escapeHTML(Number.isFinite(cake.price) ? `Listed from $${cake.price}.` : 'Price and availability are confirmed by the bakery.')}</p></div>
    <button type="button" class="btn finder-add" data-finder-add="${escapeHTML(cake.id)}" data-finder-size="${escapeHTML(size)}">Add this idea</button></div>`;
  result.hidden = false;
  result.querySelector('[data-finder-add]').addEventListener('click', (buttonEvent) => {
    orderCake.value = buttonEvent.currentTarget.dataset.finderAdd;
    orderSize.value = buttonEvent.currentTarget.dataset.finderSize;
    if (addCake(orderCake.value, orderSize.value, 1)) $('#order').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

search.addEventListener('input', renderMenu);
populateOrderOptions();
renderFilters();
renderMenu();
renderCart();

if (orderForm) {
  const pickupDate = orderForm.elements.date;
  const setMinimumDate = () => {
    const earliest = new Date(Date.now() + 48 * 60 * 60 * 1000);
    pickupDate.min = `${earliest.getFullYear()}-${String(earliest.getMonth() + 1).padStart(2, '0')}-${String(earliest.getDate()).padStart(2, '0')}`;
  };
  setMinimumDate();
  orderForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const result = $('#orderResult');
    const submit = orderForm.querySelector('button[type="submit"]');
    const items = [...cart.values()].map(({ cakeId, size, quantity }) => ({ cakeId, size, quantity }));
    if (!items.length) {
      result.textContent = 'Please add at least one cake to your basket first.';
      return;
    }
    if ($('#offerRequest').checked && items.reduce((total, item) => total + item.quantity, 0) < 2) {
      result.textContent = 'Add at least two cakes to request the buy-one-get-one offer.';
      return;
    }
    const values = Object.fromEntries(new FormData(orderForm));
    const payload = {
      ...values,
      items,
      customization: {
        occasion: values.occasion,
        design: values.design,
        inscription: values.inscription,
        allergyInfo: values.allergyInfo,
        offerRequested: $('#offerRequest').checked,
      },
    };
    submit.disabled = true;
    result.textContent = 'Sending your cake request…';
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not send the order');
      orderForm.reset();
      cart.clear();
      setMinimumDate();
      renderCart();
      cartFeedback.textContent = '';
      result.textContent = `Thank you! Your request #${data.order.id} is saved. The bakery will contact you to confirm the final price, availability, and offer.`;
    } catch (error) {
      result.textContent = `${error.message} You can also contact the bakery on WhatsApp.`;
    } finally {
      submit.disabled = false;
    }
  });
}
