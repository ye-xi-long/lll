// 通用JavaScript - common.js

// LocalStorage工具类
class Storage {
    static set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Storage set error:', e);
            return false;
        }
    }

    static get(key) {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : null;
        } catch (e) {
            console.error('Storage get error:', e);
            return null;
        }
    }

    static remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('Storage remove error:', e);
            return false;
        }
    }

    static clear() {
        try {
            localStorage.clear();
            return true;
        } catch (e) {
            console.error('Storage clear error:', e);
            return false;
        }
    }
}

// 用户管理类
class UserManager {
    static USERS_KEY = 'users';
    static CURRENT_USER_KEY = 'currentUser';

    // 注册用户
    static register(userData) {
        const users = Storage.get(this.USERS_KEY) || [];
        
        // 检查用户名是否已存在
        if (users.some(u => u.username === userData.username)) {
            return { success: false, message: '用户名已存在' };
        }
        
        // 检查邮箱是否已存在
        if (users.some(u => u.email === userData.email)) {
            return { success: false, message: '邮箱已被注册' };
        }
        
        const user = {
            id: Date.now(),
            username: userData.username,
            email: userData.email,
            password: userData.password,
            phone: userData.phone || '',
            createdAt: new Date().toISOString()
        };
        
        users.push(user);
        Storage.set(this.USERS_KEY, users);
        
        return { success: true, message: '注册成功', user };
    }

    // 登录
    static login(username, password) {
        const users = Storage.get(this.USERS_KEY) || [];
        const user = users.find(u => 
            (u.username === username || u.email === username) && u.password === password
        );
        
        if (user) {
            const userInfo = { ...user };
            delete userInfo.password;
            Storage.set(this.CURRENT_USER_KEY, userInfo);
            return { success: true, message: '登录成功', user: userInfo };
        }
        
        return { success: false, message: '用户名或密码错误' };
    }

    // 退出登录
    static logout() {
        Storage.remove(this.CURRENT_USER_KEY);
        return { success: true, message: '已退出登录' };
    }

    // 获取当前用户
    static getCurrentUser() {
        return Storage.get(this.CURRENT_USER_KEY);
    }

    // 检查是否登录
    static isLoggedIn() {
        return !!this.getCurrentUser();
    }
}

// 购物车管理类
class CartManager {
    static CART_KEY = 'shoppingCart';

    // 获取购物车
    static getCart() {
        return Storage.get(this.CART_KEY) || [];
    }

    // 添加到购物车
    static addItem(product, quantity = 1) {
        const cart = this.getCart();
        const existingItem = cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({
                ...product,
                quantity: quantity,
                addedAt: new Date().toISOString()
            });
        }
        
        Storage.set(this.CART_KEY, cart);
        this.updateCartCount();
        return { success: true, message: '已添加到购物车' };
    }

    // 移除商品
    static removeItem(productId) {
        let cart = this.getCart();
        cart = cart.filter(item => item.id !== productId);
        Storage.set(this.CART_KEY, cart);
        this.updateCartCount();
        return { success: true, message: '已移除商品' };
    }

    // 更新数量
    static updateQuantity(productId, quantity) {
        const cart = this.getCart();
        const item = cart.find(item => item.id === productId);
        
        if (item) {
            if (quantity <= 0) {
                return this.removeItem(productId);
            }
            item.quantity = quantity;
            Storage.set(this.CART_KEY, cart);
            this.updateCartCount();
        }
        
        return { success: true };
    }

    // 清空购物车
    static clearCart() {
        Storage.set(this.CART_KEY, []);
        this.updateCartCount();
        return { success: true, message: '购物车已清空' };
    }

    // 获取购物车商品数量
    static getCount() {
        const cart = this.getCart();
        return cart.reduce((total, item) => total + item.quantity, 0);
    }

    // 获取购物车总价
    static getTotal() {
        const cart = this.getCart();
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    // 更新购物车数量显示
    static updateCartCount() {
        const countElements = document.querySelectorAll('.cart-count, #cartCount');
        const count = this.getCount();
        countElements.forEach(el => {
            if (el) el.textContent = count;
        });
    }
}

// 消息提示
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// 格式化价格
function formatPrice(price) {
    return '¥' + parseFloat(price).toFixed(2);
}

// 格式化日期
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN');
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 节流函数
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 更新购物车数量
    CartManager.updateCartCount();
    
    // 更新登录状态
    updateLoginStatus();
    
    // 搜索功能
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');
    
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    // 分类点击事件
    const categoryItems = document.querySelectorAll('[data-category]');
    categoryItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const category = this.dataset.category;
            filterByCategory(category);
        });
    });
});

// 更新登录状态
function updateLoginStatus() {
    const loginLink = document.getElementById('loginLink');
    if (!loginLink) return;
    
    const currentUser = UserManager.getCurrentUser();
    if (currentUser) {
        loginLink.textContent = currentUser.username;
        loginLink.href = 'center.html';
    } else {
        loginLink.textContent = '登录';
        loginLink.href = 'login.html';
    }
}

// 搜索功能
function performSearch() {
    const searchInput = document.getElementById('searchInput');
    const keyword = searchInput.value.trim();
    
    if (!keyword) {
        showToast('请输入搜索关键词', 'warning');
        return;
    }
    
    // 保存搜索关键词
    Storage.set('searchKeyword', keyword);
    
    // 如果在首页,过滤商品;否则跳转到首页
    if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/')) {
        if (typeof filterProducts === 'function') {
            filterProducts(keyword);
        }
    } else {
        window.location.href = 'index.html?search=' + encodeURIComponent(keyword);
    }
}

// 分类过滤
function filterByCategory(category) {
    Storage.set('selectedCategory', category);
    
    if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/')) {
        if (typeof loadProducts === 'function') {
            loadProducts(category);
        }
    } else {
        window.location.href = 'index.html?category=' + category;
    }
}

// 检查登录状态并跳转
function requireLogin(redirectUrl) {
    if (!UserManager.isLoggedIn()) {
        Storage.set('redirectAfterLogin', redirectUrl || window.location.href);
        showToast('请先登录', 'warning');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
        return false;
    }
    return true;
}

// 导出全局对象
window.Storage = Storage;
window.UserManager = UserManager;
window.CartManager = CartManager;
window.showToast = showToast;
window.formatPrice = formatPrice;
window.formatDate = formatDate;
window.debounce = debounce;
window.throttle = throttle;
window.requireLogin = requireLogin;
