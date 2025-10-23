document.addEventListener('DOMContentLoaded', async () => {
  const qs = new URLSearchParams(location.search);
  const pid = qs.get('id');
  const priceFmt = ST.priceFmt;
  const svgDataUrl = ST.svgDataUrl;

  try{
    const data = await ST.fetchData();
    const products = data.products || [];
    const p = products.find(x=>x.id===pid);
    const det = document.getElementById('product-detail');
    if(!p){ if(det) det.innerHTML = '<p>Không tìm thấy sản phẩm.</p>'; return; }

    // enrich demo fields
    p.sku = p.sku || ('SKU-' + p.id.toUpperCase());
    p.stock = typeof p.stock !== 'undefined' ? p.stock : (Math.random() > 0.2 ? 'in' : 'out');
    p.promo = p.promo || (Math.random()>0.7 ? 'Giảm 10%' : '');
    p.desc = p.desc || 'Mô tả demo cho ' + p.title + '. Thông tin chi tiết, cách sử dụng, bảo quản.';

    if(det){
      det.innerHTML = `
        <div class="pd-left" style="background:#fff;padding:14px;border-radius:8px;border:1px solid #eee">
          <img id="pd-img" 
               src="${p.image || ST.svgDataUrl(p.color||'#999', p.title, 800,600)}" 
               alt="${p.title}" 
               style="width:100%;border-radius:6px;object-fit:cover;max-height:500px">
        </div>
        <div class="pd-right" style="background:#fff;padding:14px;border-radius:8px;border:1px solid #eee">
          <h2 style="margin-top:0">${p.title}</h2>
          <div style="display:flex;gap:12px;align-items:center;margin-bottom:8px">
            <div style="font-weight:700;color:var(--primary);font-size:20px">${priceFmt(p.price)}</div>
            ${p.promo ? `<div style="background:#ffe8e6;color:var(--primary);padding:4px 8px;border-radius:6px;font-weight:700">${p.promo}</div>` : ''}
          </div>
          <div style="color:#666;margin-bottom:8px">SKU: <strong>${p.sku}</strong></div>
          <div style="margin-bottom:12px">Tình trạng: <strong style="color:${p.stock==='in'?'#2e7d32':'#c62828'}">${p.stock==='in'?'Còn hàng':'Hết hàng'}</strong></div>

          <div style="display:flex;gap:8px;align-items:center;margin-bottom:12px">
            <button id="qty-dec" class="icon-btn" style="color: #000;">−</button>
            <input id="qty" value="1" style="width:56px;text-align:center;padding:8px;border:1px solid #ddd;border-radius:6px" />
            <button id="qty-inc" class="icon-btn" style="color: #000;">+</button>
            <button id="add-cart" class="btn-add" style="margin-left:auto">Thêm vào giỏ</button>
            <button id="buy-now" class="btn-add" style="background:#ff9800">Mua ngay</button>
          </div>

          <h4>Mô tả sản phẩm</h4>
          <p id="pd-desc" style="color:#444">${p.desc}</p>
        </div>
      `;
    }

    const qtyEl = document.getElementById('qty');
    document.getElementById('qty-inc').addEventListener('click', ()=> { qtyEl.value = Math.max(1, Number(qtyEl.value||0)+1); });
    document.getElementById('qty-dec').addEventListener('click', ()=> { qtyEl.value = Math.max(1, Number(qtyEl.value||0)-1); });

    document.getElementById('add-cart').addEventListener('click', ()=>{
      if(p.stock !== 'in'){ ST.showToast('Sản phẩm tạm thời hết hàng'); return; }
      const q = Math.max(1, parseInt(qtyEl.value) || 1);
      const cart = ST.getCart();
      cart[p.id] = (cart[p.id] || 0) + q;
      ST.saveCart(cart);
      ST.showToast('Đã thêm ' + q + ' vào giỏ');
    });

    document.getElementById('buy-now').addEventListener('click', ()=>{
      if(p.stock !== 'in'){ ST.showToast('Sản phẩm tạm thời hết hàng'); return; }
      const q = Math.max(1, parseInt(qtyEl.value) || 1);
      const cart = {};
      cart[p.id] = q;
      ST.saveCart(cart);
      // redirect to cart page
      location.href = 'cart.html';
    });

    // related
    const related = (products.filter(x=>x.category===p.category && x.id!==p.id)).slice(0,8);
    const rg = document.getElementById('related-grid');
    if(rg){
      related.forEach(r => {
        const card = document.createElement('div'); card.className = 'product-card';
        //anh san pham lien quan
        const img = document.createElement('img'); 
        // Nếu có ảnh thật thì dùng ảnh thật, ngược lại tạo ảnh SVG tạm
        if (r.image && r.image.trim() !== "") {
          img.src = r.image;
        } else {
          img.src = ST.svgDataUrl(r.color || '#888', r.title, 600, 400);
        }
        img.alt = r.title;
        const title = document.createElement('div'); title.className='product-title'; title.textContent = r.title;
        const price = document.createElement('div'); price.className='product-price'; price.textContent = priceFmt(r.price);
        const btn = document.createElement('button'); btn.className='btn-add'; btn.textContent='Xem';
        btn.addEventListener('click', ()=> location.href = `product.html?id=${r.id}`);
        card.append(img,title,price,btn);
        rg.appendChild(card);
      });
    }

  }catch(err){
    console.error(err);
    const det = document.getElementById('product-detail');
    if(det) det.innerHTML = '<p>Lỗi khi tải dữ liệu.</p>';
  }
});