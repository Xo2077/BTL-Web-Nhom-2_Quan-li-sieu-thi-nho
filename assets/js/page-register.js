// =============================================
// TRANG ĐĂNG KÝ
// =============================================

function initRegisterPage() {
    const registerBtn = document.getElementById('reg-submit');
    const errorDiv = document.getElementById('register-error');
    
    if (registerBtn) {
        registerBtn.addEventListener('click', handleRegister);
    }
}

function handleRegister(event) {
    event.preventDefault();
    
    // Lấy giá trị từ form
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-pass').value;
    const confirmPassword = document.getElementById('reg-pass2').value;
    const acceptTerms = document.getElementById('reg-terms').checked;
    
    // Reset lỗi
    hideError();
    
    // Kiểm tra validation
    if (!validateForm(name, email, password, confirmPassword, acceptTerms)) {
        return;
    }
    
    // Hiển thị loading
    showLoading(true);
    
    // Giả lập đăng ký
    setTimeout(() => {
        showLoading(false);
        
        // Kiểm tra email tồn tại (giả lập)
        if (email === 'test@example.com') {
            showError('Email này đã được đăng ký!');
            return;
        }
        
        // Đăng ký thành công
        showSuccess();
        
    }, 1500);
}

function validateForm(name, email, password, confirmPassword, acceptTerms) {
    // Kiểm tra trường bắt buộc
    if (!name || !email || !password || !confirmPassword) {
        showError('Vui lòng điền đầy đủ thông tin!');
        return false;
    }
    
    // Kiểm tra email
    if (!isValidEmail(email)) {
        showError('Email không hợp lệ!');
        return false;
    }
    
    // Kiểm tra mật khẩu
    if (password.length < 6) {
        showError('Mật khẩu phải có ít nhất 6 ký tự!');
        return false;
    }
    
    // Kiểm tra mật khẩu khớp
    if (password !== confirmPassword) {
        showError('Mật khẩu xác nhận không khớp!');
        return false;
    }
    
    // Kiểm tra điều khoản
    if (!acceptTerms) {
        showError('Vui lòng đồng ý với điều khoản dịch vụ!');
        return false;
    }
    
    return true;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showError(message) {
    const errorDiv = document.getElementById('register-error');
    errorDiv.textContent = message;
}

function hideError() {
    const errorDiv = document.getElementById('register-error');
    errorDiv.textContent = '';
}

function showLoading(show) {
    const btn = document.getElementById('reg-submit');
    if (show) {
        btn.textContent = 'Đang xử lý...';
        btn.disabled = true;
    } else {
        btn.textContent = 'Đăng ký';
        btn.disabled = false;
    }
}

function showSuccess() {
    const errorDiv = document.getElementById('register-error');
    errorDiv.textContent = '🎉 Đăng ký thành công! Đang chuyển hướng...';
    errorDiv.style.color = '#0052d4';
    
    // Chuyển hướng về trang chủ sau 2 giây
    setTimeout(() => {
        window.location.href = 'sieu_thi.html';
    }, 2000);
}

// Khởi tạo khi trang tải xong
document.addEventListener('DOMContentLoaded', initRegisterPage);