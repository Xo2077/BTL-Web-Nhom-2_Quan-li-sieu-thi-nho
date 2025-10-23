const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

let state = {
  products: [],
  categories: [],
  banners: {},
  cart: JSON.parse(localStorage.getItem('cart_demo') || "{}")
};

function priceFmt(v){ return new Intl.NumberFormat('vi-VN').format(v) + "₫"; }

function svgDataUrl(color, text, w=800,h=400){
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><rect width='100%' height='100%' fill='${color}'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='white' font-size='28' font-family='sans-serif'>${text}</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

async function loadData(){
  try{
    const res = await fetch('sieu_thi.json', {cache:'no-cache'});
    const data = await res.json();
    state.products = data.products || [];
    state.categories = data.categories || [];
    state.banners = data.banners || {};
    renderAll();
  }catch(err){
    console.error('Load JSON lỗi', err);
  }
}

function renderBanners(){
  const main = $('#banner-main');
  const b1 = $('#banner-side-1');
  const b2 = $('#banner-side-2');
  main.style.backgroundImage = `url("${svgDataUrl(state.banners.main?.color || '#333', state.banners.main?.label || '')}")`;
  b1.style.backgroundImage = `url("${svgDataUrl(state.banners.side1?.color || '#555', state.banners.side1?.label || '')}")`;
  b2.style.backgroundImage = `url("${svgDataUrl(state.banners.side2?.color || '#777', state.banners.side2?.label || '')}")`;
}

function renderCategories(){
  const el = $('#categories');
  el.innerHTML = '';
  state.categories.forEach(cat => {
    const li = document.createElement('li');
    li.textContent = cat.name;
    li.dataset.id = cat.id;
    if(cat.id === 'all') li.classList.add('active');
    li.addEventListener('click', () => {
      $$('#categories li').forEach(n=>n.classList.remove('active'));
      li.classList.add('active');
      renderProducts(cat.id === 'all' ? '' : cat.id, $('#search-input').value.trim());
    });
    el.appendChild(li);
  });
}

function createProductCard(p){
  const card = document.createElement('div');
  card.className = 'product-card';
  const img = document.createElement('img');
  img.alt = p.title;
  img.src = svgDataUrl(p.color || '#999', p.title, 600, 400);
  const title = document.createElement('div'); title.className = 'product-title'; title.textContent = p.title;
  const price = document.createElement('div'); price.className = 'product-price'; price.textContent = priceFmt(p.price);
  const btn = document.createElement('button'); btn.className = 'btn-add'; btn.textContent = 'Thêm vào giỏ';
  btn.addEventListener('click', () => addToCart(p.id));
  card.append(img, title, price, btn);
  return card;
}

function renderProducts(filterCategory = '', q = ''){
  const grid = $('#product-grid');
  grid.innerHTML = '';
  const list = state.products.filter(p => {
    const matchCat = !filterCategory || p.category === filterCategory;
    const matchQ = !q || p.title.toLowerCase().includes(q.toLowerCase());
    return matchCat && matchQ;
  });
  if(list.length === 0){
    grid.innerHTML = '<p>Không tìm thấy sản phẩm.</p>';
    return;
  }
  list.forEach(p => grid.appendChild(createProductCard(p)));
}

function saveCart(){
  localStorage.setItem('cart_demo', JSON.stringify(state.cart));
}

function cartCount(){
  return Object.values(state.cart).reduce((s,n)=>s+n,0);
}

function updateCartUI(){
  $('#cart-count').textContent = cartCount();
}

function addToCart(id){
  state.cart[id] = (state.cart[id] || 0) + 1;
  saveCart();
  updateCartUI();
  showToast('Đã thêm vào giỏ');
}

function showToast(msg){
  const t = document.createElement('div');
  t.textContent = msg; t.style.position='fixed';t.style.bottom='18px';t.style.right='18px';
  t.style.background='rgba(0,0,0,.8)';t.style.color='#fff';t.style.padding='8px 12px';t.style.borderRadius='8px';t.style.zIndex=9999;
  document.body.appendChild(t);
  setTimeout(()=>t.style.opacity='0',1300);
  setTimeout(()=>t.remove(),1800);
}

function openCart(){
  const modal = $('#cart-modal');
  modal.setAttribute('aria-hidden','false');
  const items = $('#cart-items'); items.innerHTML = '';
  const ids = Object.keys(state.cart);
  if(ids.length===0){ items.innerHTML = '<p>Giỏ hàng trống.</p>'; $('#cart-total').textContent = priceFmt(0); return; }
  let total = 0;
  ids.forEach(id=>{
    const qty = state.cart[id];
    const p = state.products.find(x=>x.id===id);
    if(!p) return;
    total += p.price * qty;
    const row = document.createElement('div'); row.className='cart-item';
    row.innerHTML = `<div style="width:64px"><img src="${svgDataUrl(p.color,p.title,160,100)}" style="width:64px;height:44px;object-fit:cover;border-radius:6px"></div>
      <div style="flex:1"><div>${p.title}</div><div style="color:var(--primary)">${priceFmt(p.price)} × ${qty}</div></div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <button data-id="${id}" class="inc">+</button>
        <button data-id="${id}" class="dec">−</button>
      </div>`;
    items.appendChild(row);
  });
  $('#cart-total').textContent = priceFmt(total);
  $$('.inc').forEach(b => b.addEventListener('click', e => {
    const id = e.target.dataset.id; state.cart[id] = (state.cart[id]||0)+1; saveCart(); openCart(); updateCartUI();
  }));
  $$('.dec').forEach(b => b.addEventListener('click', e => {
    const id = e.target.dataset.id; state.cart[id] = (state.cart[id]||0)-1; if(state.cart[id]<=0) delete state.cart[id]; saveCart(); openCart(); updateCartUI();
  }));
}

function initEvents(){
  $('#search-btn').addEventListener('click', ()=> {
    const q = $('#search-input').value.trim();
    const active = $('#categories li.active');
    const cat = active ? active.dataset.id : 'all';
    renderProducts(cat === 'all' ? '' : cat, q);
  });
  $('#search-input').addEventListener('keydown', (e)=> { if(e.key==='Enter') $('#search-btn').click(); });

  $('#cart-btn').addEventListener('click', ()=> openCart());
  $('#close-cart').addEventListener('click', ()=> $('#cart-modal').setAttribute('aria-hidden','true'));
  window.addEventListener('click', e => {
    if(e.target === $('#cart-modal')) $('#cart-modal').setAttribute('aria-hidden','true');
  });

  // sticky header
  const header = $('#site-header');
  const stickyOffset = header.offsetTop + 30;
  window.addEventListener('scroll', () => {
    if(window.scrollY > stickyOffset) header.classList.add('is-sticky');
    else header.classList.remove('is-sticky');
  });
}

function renderAll(){
  renderBanners();
  renderCategories();
  renderProducts();
  updateCartUI();
}

document.addEventListener('DOMContentLoaded', () => {
  initEvents();
  loadData();
});