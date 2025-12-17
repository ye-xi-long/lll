// 注册页面JavaScript - register.js

document.addEventListener('DOMContentLoaded', function() {
    initRegisterForm();
});

function initRegisterForm() {
    const form = document.getElementById('registerForm');
    if (!form) return;
    
    const username = document.getElementById('username');
    const email = document.getElementById('email');
    const password = document.getElementById('password');
    const confirmPassword = document.getElementById('confirmPassword');
    
    // 实时验证
    username.addEventListener('blur', () => validateField('username', username.value));
    email.addEventListener('blur', () => validateField('email', email.value));
    password.addEventListener('blur', () => validateField('password', password.value));
    confirmPassword.addEventListener('blur', () => validateField('confirmPassword', confirmPassword.value));
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const userData = {
            username: username.value.trim(),
            email: email.value.trim(),
            password: password.value,
            confirmPassword: confirmPassword.value
        };
        
        if (validateForm(userData)) {
            const result = UserManager.register(userData);
            
            if (result.success) {
                showToast(result.message, 'success');
                UserManager.login(userData.username, userData.password);
                
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                showToast(result.message, 'error');
            }
        }
    });
}

function validateForm(data) {
    let isValid = true;
    
    isValid = validateField('username', data.username) && isValid;
    isValid = validateField('email', data.email) && isValid;
    isValid = validateField('password', data.password) && isValid;
    isValid = validateField('confirmPassword', data.confirmPassword, data.password) && isValid;
    
    return isValid;
}

function validateField(fieldName, value, compareValue = null) {
    const errorEl = document.getElementById(fieldName + 'Error');
    if (!errorEl) return true;
    
    let errorMessage = '';
    
    switch(fieldName) {
        case 'username':
            if (!value) {
                errorMessage = '请输入用户名';
            } else if (value.length < 3 || value.length > 20) {
                errorMessage = '用户名长度为3-20个字符';
            } else if (!/^[a-zA-Z0-9_]+$/.test(value)) {
                errorMessage = '用户名只能包含字母、数字和下划线';
            }
            break;
            
        case 'email':
            if (!value) {
                errorMessage = '请输入邮箱';
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                errorMessage = '请输入有效的邮箱地址';
            }
            break;
            
        case 'password':
            if (!value) {
                errorMessage = '请输入密码';
            } else if (value.length < 6) {
                errorMessage = '密码至少6个字符';
            } else if (!/[a-zA-Z]/.test(value) || !/[0-9]/.test(value)) {
                errorMessage = '密码必须包含字母和数字';
            }
            break;
            
        case 'confirmPassword':
            const password = compareValue || document.getElementById('password').value;
            if (!value) {
                errorMessage = '请确认密码';
            } else if (value !== password) {
                errorMessage = '两次输入的密码不一致';
            }
            break;
    }
    
    errorEl.textContent = errorMessage;
    return !errorMessage;
}
