// 个人中心JavaScript - center.js

document.addEventListener('DOMContentLoaded', function() {
    if (!requireLogin()) return;
    
    initSidebar();
    loadUserInfo();
    loadOrders();
    initLogout();
});

// 初始化侧边栏
function initSidebar() {
    const menuItems = document.querySelectorAll('.menu-item');
    const sections = document.querySelectorAll('.content-section');
    
    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            const sectionId = this.dataset.section + 'Section';
            
            // 移除active类
            menuItems.forEach(m => m.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            // 添加active类
            this.classList.add('active');
            document.getElementById(sectionId)?.classList.add('active');
            
            // 加载对应内容
            loadSectionContent(this.dataset.section);
        });
    });
}

// 加载用户信息
function loadUserInfo() {
    const currentUser = UserManager.getCurrentUser();
    if (!currentUser) return;
    
    // 更新头像和用户名
    document.getElementById('userName').textContent = currentUser.username;
    
    // 更新个人信息表单
    const profileUsername = document.getElementById('profileUsername');
    const profileEmail = document.getElementById('profileEmail');
    const profilePhone = document.getElementById('profilePhone');
    
    if (profileUsername) profileUsername.value = currentUser.username;
    if (profileEmail) profileEmail.value = currentUser.email || '';
    if (profilePhone) profilePhone.value = currentUser.phone || '';
}

// 加载对应板块内容
function loadSectionContent(section) {
    switch(section) {
        case 'orders':
            loadOrders();
            break;
        case 'address':
            loadAddressList();
            break;
        case 'coupon':
            loadCoupons();
            break;
        case 'balance':
            loadBalance();
            break;
    }
}

// 加载订单列表
function loadOrders(status = 'all') {
    const ordersList = document.getElementById('ordersList');
    if (!ordersList) return;
    
    const currentUser = UserManager.getCurrentUser();
    const allOrders = Storage.get('orders') || [];
    
    // 过滤当前用户的订单
    let orders = allOrders.filter(order => order.userId === currentUser.id);
    
    // 按状态过滤
    if (status !== 'all') {
        orders = orders.filter(order => order.status === status);
    }
    
    if (orders.length === 0) {
        ordersList.innerHTML = '<div class="empty-state">暂无订单</div>';
        return;
    }
    
    // 按时间倒序排列
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    ordersList.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <span class="order-number">订单号: ${order.id}</span>
                <span class="order-status">${getOrderStatus(order.status)}</span>
            </div>
            <div class="order-body">
                <div class="order-items">
                    ${order.items.map(item => `
                        <div class="order-item">
                            <div class="order-item-image">
                                <img src="${item.image}" alt="${item.name}" onerror="this.src='images/placeholder.jpg'">
                            </div>
                            <div class="order-item-info">
                                <div class="order-item-name">${item.name}</div>
                                <div class="order-item-specs">数量: ×${item.quantity}</div>
                            </div>
                            <div class="order-item-price">¥${item.price}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="order-footer">
                <div class="order-total">
                    订单总额: <span class="order-total-amount">¥${order.orderTotal.toFixed(2)}</span>
                </div>
                <div class="order-actions">
                    ${getOrderActions(order)}
                </div>
            </div>
        </div>
    `).join('');
    
    // 绑定订单标签切换
    const orderTabs = document.querySelectorAll('.order-tabs .tab-btn');
    orderTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            orderTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            loadOrders(this.dataset.status);
        });
    });
}

// 获取订单状态文本
function getOrderStatus(status) {
    const statusMap = {
        'pending': '待付款',
        'paid': '已付款',
        'shipped': '待收货',
        'completed': '已完成',
        'cancelled': '已取消'
    };
    return statusMap[status] || '未知状态';
}

// 获取订单操作按钮
function getOrderActions(order) {
    switch(order.status) {
        case 'pending':
            return `
                <button onclick="payOrder('${order.id}')">立即付款</button>
                <button onclick="cancelOrder('${order.id}')">取消订单</button>
            `;
        case 'shipped':
            return `<button onclick="confirmReceipt('${order.id}')">确认收货</button>`;
        case 'completed':
            return `
                <button onclick="viewOrder('${order.id}')">查看详情</button>
                <button onclick="buyAgain('${order.id}')">再次购买</button>
            `;
        default:
            return `<button onclick="viewOrder('${order.id}')">查看详情</button>`;
    }
}

// 支付订单
function payOrder(orderId) {
    const orders = Storage.get('orders') || [];
    const order = orders.find(o => o.id === orderId);
    
    if (order) {
        order.status = 'paid';
        Storage.set('orders', orders);
        showToast('支付成功', 'success');
        loadOrders();
    }
}

// 取消订单
function cancelOrder(orderId) {
    if (confirm('确定要取消该订单吗?')) {
        const orders = Storage.get('orders') || [];
        const order = orders.find(o => o.id === orderId);
        
        if (order) {
            order.status = 'cancelled';
            Storage.set('orders', orders);
            showToast('订单已取消', 'success');
            loadOrders();
        }
    }
}

// 确认收货
function confirmReceipt(orderId) {
    if (confirm('确认已收到商品?')) {
        const orders = Storage.get('orders') || [];
        const order = orders.find(o => o.id === orderId);
        
        if (order) {
            order.status = 'completed';
            Storage.set('orders', orders);
            showToast('收货成功', 'success');
            loadOrders();
        }
    }
}

// 查看订单详情
function viewOrder(orderId) {
    showToast('查看详情功能待实现', 'info');
}

// 再次购买
function buyAgain(orderId) {
    const orders = Storage.get('orders') || [];
    const order = orders.find(o => o.id === orderId);
    
    if (order && order.items) {
        order.items.forEach(item => {
            CartManager.addItem(item, item.quantity);
        });
        showToast('商品已加入购物车', 'success');
    }
}

// 加载地址列表
function loadAddressList() {
    const addressListSection = document.getElementById('addressListSection');
    if (!addressListSection) return;
    
    const addresses = Storage.get('addresses') || [];
    
    if (addresses.length === 0) {
        addressListSection.innerHTML = '<div class="empty-state">暂无收货地址</div>';
        return;
    }
    
    addressListSection.innerHTML = addresses.map(addr => `
        <div class="address-card">
            ${addr.isDefault ? '<div class="address-default">默认</div>' : ''}
            <div class="address-name">${addr.receiverName}</div>
            <div class="address-phone">${addr.receiverPhone}</div>
            <div class="address-detail">
                ${addr.province} ${addr.city} ${addr.detailAddress}
            </div>
            <div class="address-actions">
                <button onclick="editAddress(${addr.id})">编辑</button>
                <button onclick="deleteAddress(${addr.id})">删除</button>
                ${!addr.isDefault ? `<button onclick="setDefaultAddress(${addr.id})">设为默认</button>` : ''}
            </div>
        </div>
    `).join('');
}

// 设为默认地址
function setDefaultAddress(addressId) {
    const addresses = Storage.get('addresses') || [];
    addresses.forEach(addr => {
        addr.isDefault = addr.id === addressId;
    });
    Storage.set('addresses', addresses);
    loadAddressList();
    showToast('已设为默认地址', 'success');
}

// 加载优惠券
function loadCoupons(status = 'available') {
    const couponList = document.getElementById('couponList');
    if (!couponList) return;
    
    // 模拟优惠券数据
    const coupons = [
        { id: 1, amount: 50, condition: '满300可用', expire: '2025-12-31', status: 'available' },
        { id: 2, amount: 20, condition: '满100可用', expire: '2025-12-31', status: 'available' },
        { id: 3, amount: 10, condition: '无门槛', expire: '2025-12-31', status: 'available' }
    ];
    
    const filtered = coupons.filter(c => c.status === status);
    
    if (filtered.length === 0) {
        couponList.innerHTML = '<div class="empty-state">暂无优惠券</div>';
        return;
    }
    
    couponList.innerHTML = filtered.map(coupon => `
        <div class="coupon-card">
            <div class="coupon-amount">¥${coupon.amount}</div>
            <div class="coupon-condition">${coupon.condition}</div>
            <div class="coupon-expire">有效期至: ${coupon.expire}</div>
        </div>
    `).join('');
}

// 加载余额
function loadBalance() {
    const accountBalance = document.getElementById('accountBalance');
    if (accountBalance) {
        accountBalance.textContent = '0.00';
    }
}

// 初始化退出登录
function initLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (!logoutBtn) return;
    
    logoutBtn.addEventListener('click', () => {
        if (confirm('确定要退出登录吗?')) {
            UserManager.logout();
            showToast('已退出登录', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        }
    });
}

// 导出函数
window.payOrder = payOrder;
window.cancelOrder = cancelOrder;
window.confirmReceipt = confirmReceipt;
window.viewOrder = viewOrder;
window.buyAgain = buyAgain;
window.editAddress = function(id) { showToast('编辑功能待实现', 'info'); };
window.deleteAddress = function(id) {
    if (confirm('确定要删除该地址吗?')) {
        let addresses = Storage.get('addresses') || [];
        addresses = addresses.filter(a => a.id !== id);
        Storage.set('addresses', addresses);
        loadAddressList();
        showToast('地址已删除', 'success');
    }
};
window.setDefaultAddress = setDefaultAddress;
