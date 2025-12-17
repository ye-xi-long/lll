// 商品详情页JavaScript - product.js

let currentProduct = null;

document.addEventListener('DOMContentLoaded', function() {
    loadProductDetail();
    initQuantityControl();
    initActionButtons();
    initTabs();
    loadRecommendedProducts();
});

// 加载商品详情
function loadProductDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    
    if (!productId) {
        showToast('商品不存在', 'error');
        setTimeout(() => window.location.href = 'index.html', 1500);
        return;
    }
    
    const products = Storage.get('productsData') || [];
    currentProduct = products.find(p => p.id === productId);
    
    if (!currentProduct) {
        showToast('商品不存在', 'error');
        setTimeout(() => window.location.href = 'index.html', 1500);
        return;
    }
    
    renderProductDetail();
}

// 渲染商品详情
function renderProductDetail() {
    // 更新面包屑
    document.getElementById('categoryBreadcrumb').textContent = getCategoryName(currentProduct.category);
    document.getElementById('productBreadcrumb').textContent = currentProduct.name;
    
    // 主图片
    document.getElementById('mainImage').src = currentProduct.image;
    document.getElementById('mainImage').alt = currentProduct.name;
    
    // 缩略图列表
    const thumbnailList = document.getElementById('thumbnailList');
    const images = [currentProduct.image]; // 实际应用中这里应该是多张图片
    thumbnailList.innerHTML = images.map((img, index) => `
        <div class="thumbnail ${index === 0 ? 'active' : ''}" onclick="changeMainImage('${img}', this)">
            <img src="${img}" alt="商品图片${index + 1}" onerror="this.src='images/placeholder.jpg'">
        </div>
    `).join('');
    
    // 商品信息
    document.getElementById('productName').textContent = currentProduct.name;
    document.getElementById('productSubtitle').textContent = currentProduct.description;
    document.getElementById('productPrice').textContent = currentProduct.price;
    document.getElementById('originalPrice').textContent = currentProduct.originalPrice;
    document.getElementById('salesCount').textContent = currentProduct.sales;
    document.getElementById('productCategory').textContent = getCategoryName(currentProduct.category);
    document.getElementById('stockCount').textContent = currentProduct.stock;
    
    // 商品详情
    document.getElementById('productDescription').innerHTML = `
        <h3>商品特点</h3>
        <p>${currentProduct.description}</p>
        <h3>产品规格</h3>
        <ul>
            <li>品牌: 官方正品</li>
            <li>保修: 全国联保</li>
            <li>配送: 全国包邮</li>
        </ul>
    `;
    
    // 规格参数
    document.getElementById('brand').textContent = '官方正品';
    document.getElementById('model').textContent = currentProduct.name;
}

// 切换主图片
function changeMainImage(imageSrc, thumbnail) {
    document.getElementById('mainImage').src = imageSrc;
    
    // 更新缩略图激活状态
    document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
    thumbnail.classList.add('active');
}

// 获取分类名称
function getCategoryName(category) {
    const categories = {
        'electronics': '电子产品',
        'clothing': '服装鞋包',
        'food': '食品生鲜',
        'books': '图书音像',
        'home': '家居生活',
        'sports': '运动户外'
    };
    return categories[category] || '其他';
}

// 初始化数量控制
function initQuantityControl() {
    const quantityInput = document.getElementById('quantity');
    const decreaseBtn = document.getElementById('decreaseBtn');
    const increaseBtn = document.getElementById('increaseBtn');
    
    decreaseBtn.addEventListener('click', () => {
        let value = parseInt(quantityInput.value);
        if (value > 1) {
            quantityInput.value = value - 1;
        }
    });
    
    increaseBtn.addEventListener('click', () => {
        let value = parseInt(quantityInput.value);
        const stock = currentProduct ? currentProduct.stock : 999;
        if (value < stock) {
            quantityInput.value = value + 1;
        } else {
            showToast('库存不足', 'warning');
        }
    });
    
    quantityInput.addEventListener('change', () => {
        let value = parseInt(quantityInput.value) || 1;
        const stock = currentProduct ? currentProduct.stock : 999;
        
        if (value < 1) value = 1;
        if (value > stock) {
            value = stock;
            showToast('库存不足', 'warning');
        }
        
        quantityInput.value = value;
    });
}

// 初始化操作按钮
function initActionButtons() {
    const addToCartBtn = document.getElementById('addToCartBtn');
    const buyNowBtn = document.getElementById('buyNowBtn');
    
    addToCartBtn.addEventListener('click', () => {
        if (!currentProduct) return;
        
        const quantity = parseInt(document.getElementById('quantity').value);
        const result = CartManager.addItem(currentProduct, quantity);
        
        if (result.success) {
            showToast(result.message, 'success');
        }
    });
    
    buyNowBtn.addEventListener('click', () => {
        if (!requireLogin()) return;
        if (!currentProduct) return;
        
        const quantity = parseInt(document.getElementById('quantity').value);
        
        // 清空购物车并添加当前商品
        CartManager.clearCart();
        CartManager.addItem(currentProduct, quantity);
        
        // 跳转到结算页面
        window.location.href = 'checkout.html';
    });
}

// 初始化标签页
function initTabs() {
    const tabHeaders = document.querySelectorAll('.tab-header');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabHeaders.forEach(header => {
        header.addEventListener('click', function() {
            const targetTab = this.dataset.tab;
            
            tabHeaders.forEach(h => h.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            this.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });
}

// 加载推荐商品
function loadRecommendedProducts() {
    const recommendedList = document.getElementById('recommendedList');
    if (!recommendedList || !currentProduct) return;
    
    const products = Storage.get('productsData') || [];
    
    // 推荐同类商品
    const recommended = products
        .filter(p => p.category === currentProduct.category && p.id !== currentProduct.id)
        .slice(0, 4);
    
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
                        <span class="original-price">¥${product.originalPrice}</span>
                    </div>
                    <span class="product-sales">已售${product.sales}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// 导出函数
window.changeMainImage = changeMainImage;
