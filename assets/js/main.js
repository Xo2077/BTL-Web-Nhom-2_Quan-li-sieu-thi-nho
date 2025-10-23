// Shared utilities and data loader (namespace ST to avoid global collisions)
window.ST = (function(){
  const keys = {
    CART: 'cart_demo',
    USER: 'user_demo',
    USERS_EXTRA: 'users_extra'
  };

  function priceFmt(v){ return new Intl.NumberFormat('vi-VN').format(v) + "₫"; }

  function svgDataUrl(color, text, w=800, h=400){
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><rect width='100%' height='100%' fill='${color}'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='white' font-size='28' font-family='sans-serif'>${text}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  async function fetchData(){
    if(window.__ST_DATA) return window.__ST_DATA;
    const res = await fetch('sieu_thi.json', {cache:'no-cache'});
    window.__ST_DATA = await res.json();
    return window.__ST_DATA;
  }

  function getCart(){ return JSON.parse(localStorage.getItem(keys.CART) || '{}'); }
  function saveCart(cart){ localStorage.setItem(keys.CART, JSON.stringify(cart)); }

  function showToast(msg){
    const t = document.createElement('div'); t.textContent = msg;
    t.style.position='fixed'; t.style.bottom='18px'; t.style.right='18px';
    t.style.background='rgba(0,0,0,.8)'; t.style.color='#fff'; t.style.padding='8px 12px'; t.style.borderRadius='8px'; t.style.zIndex=9999;
    document.body.appendChild(t); setTimeout(()=>t.style.opacity='0',1300); setTimeout(()=>t.remove(),1800);
  }

  return {
    keys, priceFmt, svgDataUrl, fetchData, getCart, saveCart, showToast
  };
})();