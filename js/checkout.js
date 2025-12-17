// 结算页面JavaScript - checkout.js

let selectedAddress = null;
let deliveryFee = 0;

document.addEventListener('DOMContentLoaded', function() {
    if (!requireLogin()) return;
    
    loadAddresses();
    loadOrderItems();
    initDeliveryOptions();
    initAddressModal();
    initSubmitOrder();
});

// 加载收货地址
function loadAddresses() {
    const addressList = document.getElementById('addressList');
    const addresses = Storage.get('addresses') || [];
    
    if (addresses.length === 0) {
        addressList.innerHTML = '<p style="color: #999;">暂无收货地址,请添加</p>';
        return;
    }
    
    addressList.innerHTML = addresses.map((addr, index) => `
        <div class="address-card ${index === 0 ? 'selected' : ''}" data-id="${addr.id}" onclick="selectAddress(${addr.id})">
            ${addr.isDefault ? '<div class="address-default">默认</div>' : ''}
            <div class="address-name">${addr.receiverName}</div>
            <div class="address-phone">${addr.receiverPhone}</div>
            <div class="address-detail">
                ${addr.province} ${addr.city} ${addr.detailAddress}
            </div>
            <div class="address-actions">
                <button onclick="event.stopPropagation(); editAddress(${addr.id})">编辑</button>
                <button onclick="event.stopPropagation(); deleteAddress(${addr.id})">删除</button>
            </div>
        </div>
    `).join('');
    
    // 默认选中第一个地址
    if (addresses.length > 0) {
        selectedAddress = addresses[0];
    }
}

// 选择地址
function selectAddress(addressId) {
    const addresses = Storage.get('addresses') || [];
    selectedAddress = addresses.find(a => a.id === addressId);
    
    document.querySelectorAll('.address-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    document.querySelector(`[data-id="${addressId}"]`)?.classList.add('selected');
}

// 加载订单商品
function loadOrderItems() {
    const cart = CartManager.getCart();
    const checkoutItems = Storage.get('checkoutItems') || [];
    
    // 获取要结算的商品
    const items = cart.filter(item => checkoutItems.includes(item.id));
    
    if (items.length === 0) {
        showToast('没有要结算的商品', 'warning');
        setTimeout(() => window.location.href = 'cart.html', 1500);
        return;
    }
    
    const orderItems = document.getElementById('orderItems');
    orderItems.innerHTML = items.map(item => `
        <tr>
            <td>
                <div class="order-item-info">
                    <div class="order-item-image">
                        <img src="${item.image}" alt="${item.name}" onerror="this.src='images/placeholder.jpg'">
                    </div>
                    <div class="order-item-details">
                        <h4>${item.name}</h4>
                        <div class="order-item-specs">${item.description}</div>
                    </div>
                </div>
            </td>
            <td><span class="order-item-price">¥${item.price}</span></td>
            <td>×${item.quantity}</td>
            <td><span class="order-item-total">¥${(item.price * item.quantity).toFixed(2)}</span></td>
        </tr>
    `).join('');
    
    updateOrderSummary(items);
}

// 更新订单汇总
function updateOrderSummary(items) {
    const goodsTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const orderTotal = goodsTotal + deliveryFee;
    
    document.getElementById('goodsTotal').textContent = goodsTotal.toFixed(2);
    document.getElementById('shippingFee').textContent = deliveryFee.toFixed(2);
    document.getElementById('orderTotal').textContent = orderTotal.toFixed(2);
}

// 初始化配送方式
function initDeliveryOptions() {
    const deliveryOptions = document.querySelectorAll('input[name="delivery"]');
    
    deliveryOptions.forEach(option => {
        option.addEventListener('change', function() {
            if (this.value === 'express') {
                deliveryFee = 10;
            } else {
                deliveryFee = 0;
            }
            
            const cart = CartManager.getCart();
            const checkoutItems = Storage.get('checkoutItems') || [];
            const items = cart.filter(item => checkoutItems.includes(item.id));
            updateOrderSummary(items);
        });
    });
}

// 初始化地址弹窗
function initAddressModal() {
    const modal = document.getElementById('addressModal');
    const addAddressBtn = document.getElementById('addAddressBtn');
    const closeModal = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelBtn');
    const addressForm = document.getElementById('addressForm');
    
    addAddressBtn.addEventListener('click', () => {
        modal.classList.add('active');
    });
    
    closeModal.addEventListener('click', () => {
        modal.classList.remove('active');
    });
    
    cancelBtn.addEventListener('click', () => {
        modal.classList.remove('active');
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
    
    addressForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveAddress();
    });
}

// 保存地址
function saveAddress() {
    const addresses = Storage.get('addresses') || [];
    
    const newAddress = {
        id: Date.now(),
        receiverName: document.getElementById('receiverName').value,
        receiverPhone: document.getElementById('receiverPhone').value,
        province: document.getElementById('province').value,
        city: document.getElementById('city').value,
        detailAddress: document.getElementById('detailAddress').value,
        isDefault: document.getElementById('setDefault').checked
    };
    
    // 如果设为默认,取消其他地址的默认状态
    if (newAddress.isDefault) {
        addresses.forEach(addr => addr.isDefault = false);
    }
    
    addresses.push(newAddress);
    Storage.set('addresses', addresses);
    
    document.getElementById('addressModal').classList.remove('active');
    document.getElementById('addressForm').reset();
    
    loadAddresses();
    showToast('地址已添加', 'success');
}

// 初始化提交订单
function initSubmitOrder() {
    const submitBtn = document.getElementById('submitOrderBtn');
    
    submitBtn.addEventListener('click', () => {
        if (!selectedAddress) {
            showToast('请选择收货地址', 'warning');
            return;
        }
        
        const cart = CartManager.getCart();
        const checkoutItems = Storage.get('checkoutItems') || [];
        const items = cart.filter(item => checkoutItems.includes(item.id));
        
        const order = {
            id: 'ORD' + Date.now(),
            userId: UserManager.getCurrentUser().id,
            items: items,
            address: selectedAddress,
            deliveryType: document.querySelector('input[name="delivery"]:checked').value,
            invoiceType: document.querySelector('input[name="invoice"]:checked').value,
            note: document.getElementById('orderNote').value,
            goodsTotal: parseFloat(document.getElementById('goodsTotal').textContent),
            shippingFee: parseFloat(document.getElementById('shippingFee').textContent),
            orderTotal: parseFloat(document.getElementById('orderTotal').textContent),
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        
        // 保存订单
        const orders = Storage.get('orders') || [];
        orders.push(order);
        Storage.set('orders', orders);
        
        // 从购物车移除已结算商品
        checkoutItems.forEach(id => CartManager.removeItem(id));
        Storage.remove('checkoutItems');
        
        showToast('订单提交成功', 'success');
        
        setTimeout(() => {
            window.location.href = 'center.html';
        }, 1500);
    });
}

// 编辑地址
function editAddress(addressId) {
    showToast('编辑功能待实现', 'info');
}

// 删除地址
function deleteAddress(addressId) {
    if (confirm('确定要删除该地址吗?')) {
        let addresses = Storage.get('addresses') || [];
        addresses = addresses.filter(a => a.id !== addressId);
        Storage.set('addresses', addresses);
        loadAddresses();
        showToast('地址已删除', 'success');
    }
}

// 导出函数
window.selectAddress = selectAddress;
window.editAddress = editAddress;
window.deleteAddress = deleteAddress;
