document.addEventListener('DOMContentLoaded', async () => {
  const emailEl = document.getElementById('login-email');
  const passEl = document.getElementById('login-pass');
  const errEl = document.getElementById('login-error');
  const submit = document.getElementById('login-submit');

  const data = await ST.fetchData();
  const extra = JSON.parse(localStorage.getItem(ST.keys.USERS_EXTRA) || '[]');
  const users = [...(data.users || []), ...extra];

  function showError(msg){ errEl.textContent = msg; }

  submit.addEventListener('click', ()=> {
    const email = emailEl.value.trim(); 
    const pass = passEl.value;
    if(!email || !pass){ showError('Vui lòng nhập email và mật khẩu.'); return; }
    const u = users.find(x => x.email.toLowerCase() === email.toLowerCase() && x.password === pass);
    if(!u){ showError('Thông tin đăng nhập không hợp lệ.'); return; }
    const userObj = { id: u.id, name: u.name, email: u.email };
    if(document.getElementById('login-remember').checked)
      localStorage.setItem(ST.keys.USER, JSON.stringify(userObj));
    else
      sessionStorage.setItem(ST.keys.USER, JSON.stringify(userObj));
    ST.showToast('Đăng nhập thành công');
    setTimeout(()=> location.href = 'sieu_thi.html', 600);
  });

  passEl.addEventListener('keydown', e => { if(e.key === 'Enter') submit.click(); });
});
