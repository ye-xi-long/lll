// 登录注册页面JavaScript - login.js

document.addEventListener('DOMContentLoaded', function() {
    initTabs();
    initLoginForm();
    initRegisterForm();
    initSwitchForms();
});

// 初始化标签切换
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const forms = document.querySelectorAll('.auth-form');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const targetTab = this.dataset.tab;
            
            // 移除所有active类
            tabBtns.forEach(b => b.classList.remove('active'));
            forms.forEach(f => f.classList.remove('active'));
            
            // 添加active类
            this.classList.add('active');
            document.getElementById(targetTab + 'Form').classList.add('active');
        });
    });
}

// 初始化登录表单
function initLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        
        // 验证
        if (!validateLogin(username, password)) {
            return;
        }
        
        // 登录
        const result = UserManager.login(username, password);
        
        if (result.success) {
            showToast(result.message, 'success');
            
            // 记住我功能
            if (rememberMe) {
                Storage.set('rememberedUser', username);
            } else {
                Storage.remove('rememberedUser');
            }
            
            // 延迟跳转
            setTimeout(() => {
                const redirectUrl = Storage.get('redirectAfterLogin') || 'index.html';
                Storage.remove('redirectAfterLogin');
                window.location.href = redirectUrl;
            }, 1000);
        } else {
            showToast(result.message, 'error');
            document.getElementById('loginPasswordError').textContent = result.message;
        }
    });
    
    // 自动填充记住的用户名
    const rememberedUser = Storage.get('rememberedUser');
    if (rememberedUser) {
        document.getElementById('loginUsername').value = rememberedUser;
        document.getElementById('rememberMe').checked = true;
    }
}

// 验证登录表单
function validateLogin(username, password) {
    let isValid = true;
    
    // 清空错误信息
    document.getElementById('loginUsernameError').textContent = '';
    document.getElementById('loginPasswordError').textContent = '';
    
    if (!username) {
        document.getElementById('loginUsernameError').textContent = '请输入用户名或邮箱';
        isValid = false;
    }
    
    if (!password) {
        document.getElementById('loginPasswordError').textContent = '请输入密码';
        isValid = false;
    }
    
    return isValid;
}

// 初始化注册表单
function initRegisterForm() {
    const registerForm = document.getElementById('registerForm');
    if (!registerForm) return;
    
    const regUsername = document.getElementById('regUsername');
    const regEmail = document.getElementById('regEmail');
    const regPassword = document.getElementById('regPassword');
    const regConfirmPassword = document.getElementById('regConfirmPassword');
    const regPhone = document.getElementById('regPhone');
    
    // 实时验证
    regUsername?.addEventListener('blur', () => validateUsername(regUsername.value));
    regEmail?.addEventListener('blur', () => validateEmail(regEmail.value));
    regPassword?.addEventListener('blur', () => validatePassword(regPassword.value));
    regConfirmPassword?.addEventListener('blur', () => validateConfirmPassword(regPassword.value, regConfirmPassword.value));
    regPhone?.addEventListener('blur', () => validatePhone(regPhone.value));
    
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = regUsername.value.trim();
        const email = regEmail.value.trim();
        const password = regPassword.value;
        const confirmPassword = regConfirmPassword.value;
        const phone = regPhone.value.trim();
        const agreeTerms = document.getElementById('agreeTerms').checked;
        
        // 验证
        if (!validateRegisterForm(username, email, password, confirmPassword, phone, agreeTerms)) {
            return;
        }
        
        // 注册
        const result = UserManager.register({
            username,
            email,
            password,
            phone
        });
        
        if (result.success) {
            showToast(result.message, 'success');
            
            // 自动登录
            UserManager.login(username, password);
            
            // 延迟跳转
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            showToast(result.message, 'error');
        }
    });
}

// 验证注册表单
function validateRegisterForm(username, email, password, confirmPassword, phone, agreeTerms) {
    let isValid = true;
    
    isValid = validateUsername(username) && isValid;
    isValid = validateEmail(email) && isValid;
    isValid = validatePassword(password) && isValid;
    isValid = validateConfirmPassword(password, confirmPassword) && isValid;
    isValid = validatePhone(phone) && isValid;
    
    if (!agreeTerms) {
        showToast('请阅读并同意用户协议', 'warning');
        isValid = false;
    }
    
    return isValid;
}

// 验证用户名
function validateUsername(username) {
    const errorEl = document.getElementById('regUsernameError');
    if (!errorEl) return true;
    
    if (!username) {
        errorEl.textContent = '请输入用户名';
        return false;
    }
    
    if (username.length < 3 || username.length > 20) {
        errorEl.textContent = '用户名长度为3-20个字符';
        return false;
    }
    
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        errorEl.textContent = '用户名只能包含字母、数字和下划线';
        return false;
    }
    
    errorEl.textContent = '';
    return true;
}

// 验证邮箱
function validateEmail(email) {
    const errorEl = document.getElementById('regEmailError');
    if (!errorEl) return true;
    
    if (!email) {
        errorEl.textContent = '请输入邮箱';
        return false;
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errorEl.textContent = '请输入有效的邮箱地址';
        return false;
    }
    
    errorEl.textContent = '';
    return true;
}

// 验证密码
function validatePassword(password) {
    const errorEl = document.getElementById('regPasswordError');
    if (!errorEl) return true;
    
    if (!password) {
        errorEl.textContent = '请输入密码';
        return false;
    }
    
    if (password.length < 6) {
        errorEl.textContent = '密码至少6个字符';
        return false;
    }
    
    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
        errorEl.textContent = '密码必须包含字母和数字';
        return false;
    }
    
    errorEl.textContent = '';
    return true;
}

// 验证确认密码
function validateConfirmPassword(password, confirmPassword) {
    const errorEl = document.getElementById('regConfirmPasswordError');
    if (!errorEl) return true;
    
    if (!confirmPassword) {
        errorEl.textContent = '请确认密码';
        return false;
    }
    
    if (password !== confirmPassword) {
        errorEl.textContent = '两次输入的密码不一致';
        return false;
    }
    
    errorEl.textContent = '';
    return true;
}

// 验证手机号
function validatePhone(phone) {
    const errorEl = document.getElementById('regPhoneError');
    if (!errorEl) return true;
    
    if (!phone) {
        errorEl.textContent = '请输入手机号';
        return false;
    }
    
    if (!/^1[3-9]\d{9}$/.test(phone)) {
        errorEl.textContent = '请输入有效的手机号';
        return false;
    }
    
    errorEl.textContent = '';
    return true;
}

// 初始化表单切换
function initSwitchForms() {
    const switchLinks = document.querySelectorAll('.switch-form');
    
    switchLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = this.dataset.target;
            const tabBtn = document.querySelector(`.tab-btn[data-tab="${target}"]`);
            if (tabBtn) {
                tabBtn.click();
            }
        });
    });
}
