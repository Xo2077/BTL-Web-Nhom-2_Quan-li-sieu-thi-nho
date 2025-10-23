document.addEventListener('DOMContentLoaded', async () => {
  const root = document.getElementById('cart-root');
  const data = await ST.fetchData();
  const products = data.products || [];
  const cart = ST.getCart();

  function render() {
    const ids = Object.keys(cart);
    if (ids.length === 0) {
      root.innerHTML = '<p>🛒 Giỏ hàng trống. <a href="sieu_thi.html">Tiếp tục mua sắm</a></p>';
      return;
    }

    let total = 0;
    root.innerHTML = ids.map(id => {
      const p = products.find(x => x.id == id);
      const qty = cart[id];
      const sum = p.price * qty;
      total += sum;
      return `
        <div class="cart-page-item">
          <img src="${p.image || ST.svgDataUrl('#666', p.title)}" alt="${p.title}">
          <div class="cart-page-info">
            <h3>${p.title}</h3>
            <p>Giá: ${ST.priceFmt(p.price)}</p>
            <div class="cart-page-controls">
              <button class="dec" data-id="${id}">-</button>
              <span>${qty}</span>
              <button class="inc" data-id="${id}">+</button>
              <button class="del" data-id="${id}">🗑</button>
            </div>
          </div>
          <div class="cart-page-sum">${ST.priceFmt(sum)}</div>
        </div>
      `;
    }).join('') + `<div class="cart-total"><strong>Tổng cộng: ${ST.priceFmt(total)}</strong></div>`;
  }

  render();

  root.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = btn.dataset.id;

    if (btn.classList.contains('inc')) cart[id]++;
    if (btn.classList.contains('dec')) cart[id] = Math.max(1, cart[id] - 1);
    if (btn.classList.contains('del')) delete cart[id];

    ST.saveCart(cart);
    render();
  });
});
