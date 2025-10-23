document.addEventListener('DOMContentLoaded', async () => {
  const root = document.getElementById('cart-root');
  function showToast(msg){ ST.showToast(msg); }

  try{
    const data = await ST.fetchData();
    const products = data.products || [];
    let cart = ST.getCart();

    function render(){
      root.innerHTML = '';
      const ids = Object.keys(cart);
      
      if(ids.length === 0){ 
        root.innerHTML = '<p>Giỏ hàng trống.</p>'; 
        return; 
      }
      
      let total = 0;
      ids.forEach(id => {
        const qty = cart[id];
        const p = products.find(x=>x.id===id);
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
            <button class="dec" data-id="${id}">−</button>
            <div class="qty">${qty}</div>
            <button class="inc" data-id="${id}">+</button>
            <button class="remove" data-id="${id}">×</button>
          </div>`;
        root.appendChild(row);
      });

      const totalRow = document.createElement('div');
      totalRow.className = 'cart-footer';
      totalRow.innerHTML = `
        <div class="cart-total">
          <strong>Tổng cộng:</strong> 
          <span>${ST.priceFmt(total)}</span>
        </div>
        <button id="checkout" class="btn-add">Thanh toán</button>
      `;
      root.appendChild(totalRow);
      
      Array.from(root.querySelectorAll('.inc')).forEach(b => b.addEventListener('click', e => {
        const id = e.target.dataset.id; cart[id] = (cart[id]||0)+1; save();
      }));
      Array.from(root.querySelectorAll('.dec')).forEach(b => b.addEventListener('click', e => {
        const id = e.target.dataset.id; cart[id] = (cart[id]||0)-1; if(cart[id]<=0) delete cart[id]; save();
      }));
      Array.from(root.querySelectorAll('.remove')).forEach(b => b.addEventListener('click', e => {
        const id = e.target.dataset.id; delete cart[id]; save();
      }));

      const checkout = document.getElementById('checkout');
      if(checkout) checkout.addEventListener('click', ()=> { showToast('Thanh toán demo — hành động giả lập.'); });
    }

    function save(){ ST.saveCart(cart); render(); }

    render();
  }catch(err){
    root.innerHTML = '<p>Lỗi khi tải giỏ hàng.</p>'; console.error(err);
  }
});