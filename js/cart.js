// 购物车页面JavaScript - cart.js

document.addEventListener('DOMContentLoaded', function() {
    loadCart();
    initCartActions();
    loadRecommended();
});

// 加载购物车
function loadCart() {
    const cart = CartManager.getCart();
    const emptyCart = document.getElementById('emptyCart');
    const cartList = document.getElementById('cartList');
    const cartFooter = document.getElementById('cartFooter');
    
    if (cart.length === 0) {
        emptyCart.style.display = 'block';
        cartList.style.display = 'none';
        cartFooter.style.display = 'none';
        return;
    }
    
    emptyCart.style.display = 'none';
    cartList.style.display = 'block';
    cartFooter.style.display = 'flex';
    
    renderCartItems(cart);
    updateCartSummary();
}

// 渲染购物车项目
function renderCartItems(cart) {
    const cartItems = document.getElementById('cartItems');
    
    cartItems.innerHTML = cart.map(item => `
        <tr data-id="${item.id}">
            <td>
                <input type="checkbox" class="cart-item-checkbox" data-id="${item.id}">
            </td>
            <td>
                <div class="item-image">
                    <img src="${item.image}" alt="${item.name}" onerror="this.src='images/placeholder.jpg'">
                </div>
            </td>
            <td>
                <div class="item-info">
                    <div class="item-name">${item.name}</div>
                    <div class="item-specs">${item.description}</div>
                </div>
            </td>
            <td>
                <div class="item-price">¥${item.price}</div>
            </td>
            <td>
                <div class="item-quantity">
                    <button onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <input type="number" value="${item.quantity}" min="1" 
                           onchange="updateQuantity(${item.id}, this.value)">
                    <button onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
            </td>
            <td>
                <div class="item-total">¥${(item.price * item.quantity).toFixed(2)}</div>
            </td>
            <td>
                <button class="btn-delete-item" onclick="removeItem(${item.id})">删除</button>
            </td>
        </tr>
    `).join('');
    
    // 绑定复选框事件
    document.querySelectorAll('.cart-item-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', updateCartSummary);
    });
}

// 初始化购物车操作
function initCartActions() {
    // 全选
    const selectAll = document.getElementById('selectAll');
    const selectAllBottom = document.getElementById('selectAllBottom');
    
    if (selectAll) {
        selectAll.addEventListener('change', function() {
            const checkboxes = document.querySelectorAll('.cart-item-checkbox');
            checkboxes.forEach(cb => cb.checked = this.checked);
            if (selectAllBottom) selectAllBottom.checked = this.checked;
            updateCartSummary();
        });
    }
    
    if (selectAllBottom) {
        selectAllBottom.addEventListener('change', function() {
            const checkboxes = document.querySelectorAll('.cart-item-checkbox');
            checkboxes.forEach(cb => cb.checked = this.checked);
            if (selectAll) selectAll.checked = this.checked;
            updateCartSummary();
        });
    }
    
    // 删除选中
    const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
    if (deleteSelectedBtn) {
        deleteSelectedBtn.addEventListener('click', deleteSelected);
    }
    
    // 清空购物车
    const clearCartBtn = document.getElementById('clearCartBtn');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', clearCart);
    }
    
    // 去结算
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', goToCheckout);
    }
}

// 更新数量
function updateQuantity(productId, newQuantity) {
    newQuantity = parseInt(newQuantity);
    
    if (newQuantity < 1) {
        if (confirm('确定要移除该商品吗?')) {
            removeItem(productId);
        }
        return;
    }
    
    // 检查库存
    const products = Storage.get('productsData') || [];
    const product = products.find(p => p.id === productId);
    
    if (product && newQuantity > product.stock) {
        showToast('库存不足', 'warning');
        loadCart();
        return;
    }
    
    CartManager.updateQuantity(productId, newQuantity);
    loadCart();
    updateCartSummary();
}

// 移除商品
function removeItem(productId) {
    if (confirm('确定要移除该商品吗?')) {
        CartManager.removeItem(productId);
        loadCart();
        showToast('商品已移除', 'success');
    }
}

// 删除选中
function deleteSelected() {
    const selectedCheckboxes = document.querySelectorAll('.cart-item-checkbox:checked');
    
    if (selectedCheckboxes.length === 0) {
        showToast('请选择要删除的商品', 'warning');
        return;
    }
    
    if (confirm(`确定要删除选中的 ${selectedCheckboxes.length} 件商品吗?`)) {
        selectedCheckboxes.forEach(checkbox => {
            const productId = parseInt(checkbox.dataset.id);
            CartManager.removeItem(productId);
        });
        
        loadCart();
        showToast('已删除选中商品', 'success');
    }
}

// 清空购物车
function clearCart() {
    if (confirm('确定要清空购物车吗?')) {
        CartManager.clearCart();
        loadCart();
        showToast('购物车已清空', 'success');
    }
}

// 更新购物车汇总
function updateCartSummary() {
    const selectedCheckboxes = document.querySelectorAll('.cart-item-checkbox:checked');
    const cart = CartManager.getCart();
    
    let selectedCount = 0;
    let totalPrice = 0;
    
    selectedCheckboxes.forEach(checkbox => {
        const productId = parseInt(checkbox.dataset.id);
        const item = cart.find(i => i.id === productId);
        
        if (item) {
            selectedCount += item.quantity;
            totalPrice += item.price * item.quantity;
        }
    });
    
    document.getElementById('selectedCount').textContent = selectedCount;
    document.getElementById('totalPrice').textContent = totalPrice.toFixed(2);
    
    // 更新全选状态
    const allCheckboxes = document.querySelectorAll('.cart-item-checkbox');
    const selectAll = document.getElementById('selectAll');
    const selectAllBottom = document.getElementById('selectAllBottom');
    
    if (selectAll && selectAllBottom) {
        const allChecked = allCheckboxes.length > 0 && 
                          selectedCheckboxes.length === allCheckboxes.length;
        selectAll.checked = allChecked;
        selectAllBottom.checked = allChecked;
    }
    
    // 更新结算按钮状态
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.disabled = selectedCount === 0;
    }
}

// 去结算
function goToCheckout() {
    if (!requireLogin()) return;
    
    const selectedCheckboxes = document.querySelectorAll('.cart-item-checkbox:checked');
    
    if (selectedCheckboxes.length === 0) {
        showToast('请选择要结算的商品', 'warning');
        return;
    }
    
    // 保存选中的商品ID
    const selectedIds = Array.from(selectedCheckboxes).map(cb => parseInt(cb.dataset.id));
    Storage.set('checkoutItems', selectedIds);
    
    window.location.href = 'checkout.html';
}

// 加载推荐商品
function loadRecommended() {
    const recommendedList = document.getElementById('recommendedList');
    if (!recommendedList) return;
    
    const products = Storage.get('productsData') || [];
    const recommended = products.slice(0, 4);
    
    recommendedList.innerHTML = recommended.map(product => `
        <div class="product-card" onclick="window.location.href='product.html?id=${product.id}'">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" onerror="this.src='images/placeholder.jpg'">
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-desc">${product.description}</p>
                <div class="product-footer">
                    <div>
                        <span class="product-price"><span class="unit">¥</span>${product.price}</span>
                    </div>
                    <span class="product-sales">已售${product.sales}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// 导出函数
window.updateQuantity = updateQuantity;
window.removeItem = removeItem;
