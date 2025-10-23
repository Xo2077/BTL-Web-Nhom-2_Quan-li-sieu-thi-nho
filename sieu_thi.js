const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

let state = {
  products: [],
  categories: [],
  cart: JSON.parse(localStorage.getItem('cart_demo') || "{}")
};

function priceFmt(v) {
  return new Intl.NumberFormat('vi-VN').format(v) + "₫";
}

// ====== Load JSON dữ liệu sản phẩm ======
async function loadData() {
  try {
    const res = await fetch('sieu_thi.json', { cache: 'no-cache' });
    const data = await res.json();
    state.products = data.products || [];
    state.categories = data.categories || [];
    renderAll();
  } catch (err) {
    console.error('❌ Lỗi khi tải dữ liệu JSON', err);
  }
}

// ====== Danh mục ======
function renderCategories() {
  const el = $('#categories');
  el.innerHTML = '';
  state.categories.forEach(cat => {
    const li = document.createElement('li');
    li.textContent = cat.name;
    li.dataset.id = cat.id;
    if (cat.id === 'all') li.classList.add('active');
    li.addEventListener('click', () => {
      $$('#categories li').forEach(n => n.classList.remove('active'));
      li.classList.add('active');
      renderProducts(cat.id === 'all' ? '' : cat.id, $('#search-input').value.trim());
    });
    el.appendChild(li);
  });
}
//🔄 Luồng hoạt động:
Người dùng click "Gạo & Ngũ cốc"
Xóa class active khỏi "Tất cả"
Thêm class active vào "Gạo & Ngũ cốc"
Gọi renderProducts('rice', '') → chỉ hiển thị sản phẩm gạo
Giao diện cập nhật → người dùng thấy chỉ sản phẩm gạo




// ====== Tạo thẻ sản phẩm ======
function createProductCard(p) {
  const card = document.createElement('div');
  card.className = 'product-card';

  const img = document.createElement('img');
  img.alt = p.title;
  img.src = p.image || 'https://via.placeholder.com/600x400?text=No+Image';

  const title = document.createElement('div');
  title.className = 'product-title';
  title.textContent = p.title;

  const price = document.createElement('div');
  price.className = 'product-price';
  price.textContent = priceFmt(p.price);

  const btn = document.createElement('button');
  btn.className = 'btn-add';
  btn.textContent = 'Thêm vào giỏ';
  btn.addEventListener('click', () => addToCart(p.id));

  card.append(img, title, price, btn);
  return card;
}

// ====== Hiển thị danh sách sản phẩm ======
function renderProducts(filterCategory = '', q = '') {
  const grid = $('#product-grid');
  grid.innerHTML = '';

  const list = state.products.filter(p => {
    const matchCat = !filterCategory || p.category === filterCategory;
    const matchQ = !q || p.title.toLowerCase().includes(q.toLowerCase());
    return matchCat && matchQ;
  });

  if (list.length === 0) {
    grid.innerHTML = '<p>Không tìm thấy sản phẩm.</p>';
    return;
  }

  list.forEach(p => grid.appendChild(createProductCard(p)));
}

// ====== Giỏ hàng ======
function saveCart() {
  localStorage.setItem('cart_demo', JSON.stringify(state.cart));
}

function cartCount() {
  return Object.values(state.cart).reduce((s, n) => s + n, 0);
}

function updateCartUI() {
  $('#cart-count').textContent = cartCount();
}

function addToCart(id) {
  state.cart[id] = (state.cart[id] || 0) + 1;
  saveCart();
  updateCartUI();
  showToast('Đã thêm vào giỏ');
}

function openCart() {
  const modal = $('#cart-modal');
  modal.setAttribute('aria-hidden', 'false');
  const items = $('#cart-items');
  items.innerHTML = '';

  const ids = Object.keys(state.cart);
  if (ids.length === 0) {
    items.innerHTML = '<p>Giỏ hàng trống.</p>';
    $('#cart-total').textContent = priceFmt(0);
    return;
  }

  let total = 0;
  ids.forEach(id => {
    const qty = state.cart[id];
    const p = state.products.find(x => x.id === id);
    if (!p) return;
    total += p.price * qty;

    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div class="cart-item-image"><img src="${p.image}" alt="${p.title}"></div>
      <div class="cart-item-details">
        <div class="cart-item-title">${p.title}</div>
        <div class="cart-item-price">${priceFmt(p.price)} × ${qty}</div>
      </div>
      <div class="cart-item-actions">
        <button data-id="${id}" class="inc">+</button>
        <button data-id="${id}" class="dec">−</button>
      </div>`;
    items.appendChild(row);
  });

  $('#cart-total').textContent = priceFmt(total);

  $$('.inc').forEach(b => b.addEventListener('click', e => {
    const id = e.target.dataset.id;
    state.cart[id] = (state.cart[id] || 0) + 1;
    saveCart(); openCart(); updateCartUI();
  }));

  $$('.dec').forEach(b => b.addEventListener('click', e => {
    const id = e.target.dataset.id;
    state.cart[id] = (state.cart[id] || 0) - 1;
    if (state.cart[id] <= 0) delete state.cart[id];
    saveCart(); openCart(); updateCartUI();
  }));
}

// ====== Toast thông báo ======
function showToast(msg) {
  const t = document.createElement('div');
  t.textContent = msg;
  Object.assign(t.style, {
    position: 'fixed', bottom: '18px', right: '18px',
    background: 'rgba(0,0,0,.8)', color: '#fff',
    padding: '8px 12px', borderRadius: '8px', zIndex: 9999,
    transition: 'opacity 0.5s ease'
  });
  document.body.appendChild(t);
  setTimeout(() => t.style.opacity = '0', 1300);
  setTimeout(() => t.remove(), 1800);
}

// ====== Sự kiện ======
function initEvents() {
  $('#search-btn').addEventListener('click', () => {
    const q = $('#search-input').value.trim();
    const active = $('#categories li.active');
    const cat = active ? active.dataset.id : 'all';
    renderProducts(cat === 'all' ? '' : cat, q);
  });

  $('#search-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') $('#search-btn').click();
  });

  $('#close-cart').addEventListener('click', () =>
    $('#cart-modal').setAttribute('aria-hidden', 'true')
  );

  window.addEventListener('click', e => {
    if (e.target === $('#cart-modal'))
      $('#cart-modal').setAttribute('aria-hidden', 'true');
  });

  // sticky header
  const header = $('#site-header');
  const stickyOffset = header.offsetTop + 30;
  window.addEventListener('scroll', () => {
    if (window.scrollY > stickyOffset) header.classList.add('is-sticky');
    else header.classList.remove('is-sticky');
  });
}

// ====== Render tổng ======
function renderAll() {
  renderCategories();
  renderProducts();
  updateCartUI();
}

// ====== Khởi chạy ======
document.addEventListener('DOMContentLoaded', () => {
  initEvents();
  loadData();
});
