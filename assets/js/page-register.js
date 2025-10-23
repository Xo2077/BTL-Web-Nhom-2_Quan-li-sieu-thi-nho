document.addEventListener('DOMContentLoaded', async () => {
  const nameEl = document.getElementById('reg-name');
  const emailEl = document.getElementById('reg-email');
  const passEl = document.getElementById('reg-pass');
  const pass2El = document.getElementById('reg-pass2');
  const errEl = document.getElementById('register-error');
  const submit = document.getElementById('reg-submit');

  function showError(msg){ errEl.textContent = msg; }
  submit.addEventListener('click', async ()=> {
    const name = nameEl.value.trim(); const email = emailEl.value.trim();
    const pass = passEl.value; const pass2 = pass2El.value;
    if(!name||!email||!pass||!pass2){ showError('Vui lòng nhập đủ thông tin.'); return; }
    if(pass !== pass2){ showError('Mật khẩu không khớp.'); return; }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; if(!emailRe.test(email)){ showError('Email không hợp lệ.'); return; }

    const data = await ST.fetchData();
    const extra = JSON.parse(localStorage.getItem(ST.keys.USERS_EXTRA) || '[]');
    const allUsers = [...(data.users || []), ...extra];
    if(allUsers.find(u => u.email.toLowerCase() === email.toLowerCase())){ showError('Email đã được sử dụng.'); return; }

    const id = 'u' + Date.now();
    const user = { id, name, email, password: pass };
    extra.push(user); localStorage.setItem(ST.keys.USERS_EXTRA, JSON.stringify(extra));
    const userObj = { id: user.id, name: user.name, email: user.email };
    if(document.getElementById('reg-remember').checked) localStorage.setItem(ST.keys.USER, JSON.stringify(userObj)); else sessionStorage.setItem(ST.keys.USER, JSON.stringify(userObj));
    ST.showToast('Đăng ký thành công');
    setTimeout(()=> location.href = 'sieu_thi.html', 600);
  });

  pass2El.addEventListener('keydown', e => { if(e.key === 'Enter') submit.click(); });
});