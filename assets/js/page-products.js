document.addEventListener('DOMContentLoaded', () => {
  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  // state local to page
  const state = {
    products: [],
    categories: [],
    banners: {},
    cart: ST.getCart()
  };

  function updateCartUI(){ const el = document.getElementById('cart-count'); if(el) el.textContent = Object.values(state.cart).reduce((s,n)=>s+n,0); }

  async function loadData(){
    try{
      const data = await ST.fetchData();
      state.products = data.products || [];
      state.categories = data.categories || [];
      state.banners = data.banners || {};
      renderAll();
    }catch(err){
      console.error('Load JSON lỗi', err);
    }
  }

  function renderBanners(){
    const main = $('#banner-main'); const b1 = $('#banner-side-1'); const b2 = $('#banner-side-2');
    if(main) main.style.backgroundImage = `url("${ST.svgDataUrl(state.banners.main?.color || '#333', state.banners.main?.label || '')}")`;
    if(b1) b1.style.backgroundImage = `url("${ST.svgDataUrl(state.banners.side1?.color || '#555', state.banners.side1?.label || '')}")`;
    if(b2) b2.style.backgroundImage = `url("${ST.svgDataUrl(state.banners.side2?.color || '#777', state.banners.side2?.label || '')}")`;
  }

  function renderCategories(){
    const el = $('#categories'); if(!el) return; el.innerHTML = '';
    state.categories.forEach(cat => {
      const li = document.createElement('li');
      li.textContent = cat.name; li.dataset.id = cat.id;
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
    // Sử dụng ảnh từ thuộc tính image, fallback về SVG nếu không có
    img.src = p.image || ST.svgDataUrl(p.color || '#999', p.title, 600, 400);
    img.style.cursor = 'pointer';
    img.addEventListener('click', ()=> location.href = `product.html?id=${p.id}`);
    
    const title = document.createElement('div'); title.className = 'product-title'; title.textContent = p.title;
    title.style.cursor = 'pointer'; title.addEventListener('click', ()=> location.href = `product.html?id=${p.id}`);

    const price = document.createElement('div'); price.className = 'product-price'; price.textContent = ST.priceFmt(p.price);
    const btn = document.createElement('button'); btn.className = 'btn-add'; btn.textContent = 'Thêm vào giỏ';
    btn.addEventListener('click', () => {
      state.cart[p.id] = (state.cart[p.id] || 0) + 1;
      ST.saveCart(state.cart);
      updateCartUI();
      ST.showToast('Đã thêm vào giỏ');
    });

    card.append(img, title, price, btn);
    return card;
  }

  function renderProducts(filterCategory = '', q = ''){
    const grid = document.getElementById('product-grid'); if(!grid) return; grid.innerHTML = '';
    const list = state.products.filter(p => {
      const matchCat = !filterCategory || p.category === filterCategory;
      const matchQ = !q || p.title.toLowerCase().includes(q.toLowerCase());
      return matchCat && matchQ;
    });
    if(list.length === 0){ grid.innerHTML = '<p>Không tìm thấy sản phẩm.</p>'; return; }
    list.forEach(p => grid.appendChild(createProductCard(p)));
  }

  function openCartModal(){
    const modal = document.getElementById('cart-modal');
    if(!modal) return;
    modal.setAttribute('aria-hidden','false');
    const items = document.getElementById('cart-items'); 
    items.innerHTML = '';
    const ids = Object.keys(state.cart);
    
    if(ids.length === 0){ 
      items.innerHTML = '<p>Giỏ hàng trống.</p>'; 
      document.getElementById('cart-total').textContent = ST.priceFmt(0); 
      return; 
    }
    
    let total = 0;
    ids.forEach(id => {
      const qty = state.cart[id];
      const p = state.products.find(x=>x.id===id);
      if(!p) return;
      total += p.price * qty;
      
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <div class="cart-item-image">
          <img src="${p.image || ST.svgDataUrl(p.color,p.title,160,100)}" 
               alt="${p.title}"
               onerror="this.src='${ST.svgDataUrl(p.color,p.title,160,100)}'">
        </div>
        <div class="cart-item-details">
          <div class="cart-item-title">${p.title}</div>
          <div class="cart-item-price">${ST.priceFmt(p.price)} × ${qty}</div>
        </div>
        <div class="cart-item-actions">
          <button data-id="${id}" class="inc">+</button>
          <button data-id="${id}" class="dec">−</button>
        </div>`;
      items.appendChild(row);
    });
    
    document.getElementById('cart-total').textContent = ST.priceFmt(total);

    Array.from(items.querySelectorAll('.inc')).forEach(b => b.addEventListener('click', e => {
      const id = e.target.dataset.id; state.cart[id] = (state.cart[id]||0)+1; ST.saveCart(state.cart); openCartModal(); updateCartUI();
    }));
    Array.from(items.querySelectorAll('.dec')).forEach(b => b.addEventListener('click', e => {
      const id = e.target.dataset.id; state.cart[id] = (state.cart[id]||0)-1; if(state.cart[id]<=0) delete state.cart[id]; ST.saveCart(state.cart); openCartModal(); updateCartUI();
    }));
  }

  function initEvents(){
    document.getElementById('search-btn').addEventListener('click', ()=> {
      const q = document.getElementById('search-input').value.trim();
      const active = document.querySelector('#categories li.active');
      const cat = active ? active.dataset.id : 'all';
      renderProducts(cat === 'all' ? '' : cat, q);
    });
    document.getElementById('search-input').addEventListener('keydown', (e)=> { if(e.key==='Enter') document.getElementById('search-btn').click(); });

    document.getElementById('cart-count').textContent = Object.values(state.cart).reduce((s,n)=>s+n,0);
    document.querySelectorAll('.icon-btn[href="cart.html"]').forEach(a => a.addEventListener('click', (e)=>{})); // link stays

    const cartBtn = document.querySelector('#site-header .header-actions .icon-btn'); // fallback
    const openCartBtn = document.getElementById('cart-btn');
    if(openCartBtn) openCartBtn.addEventListener('click', openCartModal);

    const closeCart = document.getElementById('close-cart');
    if(closeCart) closeCart.addEventListener('click', ()=> document.getElementById('cart-modal').setAttribute('aria-hidden','true'));
    window.addEventListener('click', e => { if(e.target === document.getElementById('cart-modal')) document.getElementById('cart-modal').setAttribute('aria-hidden','true'); });

    // sticky header
    const header = document.getElementById('site-header');
    const stickyOffset = header ? header.offsetTop + 30 : 0;
    window.addEventListener('scroll', () => {
      if(window.scrollY > stickyOffset && header) header.classList.add('is-sticky'); else if(header) header.classList.remove('is-sticky');
    });
  }

  function renderAll(){ renderBanners(); renderCategories(); renderProducts(); updateCartUI(); }

  // Expose some functions for debugging if needed
  window.ST_PAGE_PRODUCTS = { state, renderAll };

  // init
  initEvents();
  loadData();
});