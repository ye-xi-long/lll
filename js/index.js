// 首页JavaScript - index.js

// 模拟商品数据（使用真实商品图片）
const productsData = [
    {
        id: 1,
        name: 'iPhone 15 Pro Max',
        description: '强大的A17 Pro芯片',
        price: 9999,
        originalPrice: 11999,
        image: 'images/product1.jpg',
        category: 'electronics',
        sales: 1520,
        stock: 100
    },
    {
        id: 2,
        name: 'MacBook Pro 16英寸',
        description: 'M3 Max芯片，性能强劲',
        price: 25999,
        originalPrice: 28999,
        image: 'images/product2.jpg',
        category: 'electronics',
        sales: 856,
        stock: 50
    },
    {
        id: 3,
        name: '戴森吸尘器V15',
        description: '强劲吸力，智能清洁',
        price: 4999,
        originalPrice: 5999,
        image: 'images/product3.jpg',
        category: 'home',
        sales: 2340,
        stock: 200
    },
    {
        id: 4,
        name: 'Nike Air Max 270',
        description: '舒适透气运动鞋',
        price: 899,
        originalPrice: 1299,
        image: 'images/product4.png',
        category: 'clothing',
        sales: 3456,
        stock: 300
    },
    {
        id: 5,
        name: '索尼WH-1000XM5耳机',
        description: '主动降噪，HiFi音质',
        price: 2399,
        originalPrice: 2899,
        image: 'images/product5.png',
        category: 'electronics',
        sales: 1890,
        stock: 150
    },
    {
        id: 6,
        name: '三只松鼠坚果大礼包',
        description: '精选优质坚果',
        price: 168,
        originalPrice: 238,
        image: 'images/product6.jpg',
        category: 'food',
        sales: 5678,
        stock: 500
    },
    {
        id: 7,
        name: '《深入理解计算机系统》',
        description: '经典计算机教材',
        price: 139,
        originalPrice: 169,
        image: 'images/product7.jpg',
        category: 'books',
        sales: 987,
        stock: 100
    },
    {
        id: 8,
        name: '小米净水器',
        description: '五级过滤，健康饮水',
        price: 1499,
        originalPrice: 1999,
        image: 'images/product8.jpg',
        category: 'home',
        sales: 1234,
        stock: 80
    },
    {
        id: 9,
        name: 'iPad Air 第五代',
        description: 'M1芯片，轻薄便携',
        price: 4799,
        originalPrice: 5299,
        image: 'images/product9.png',
        category: 'electronics',
        sales: 2100,
        stock: 120
    },
    {
        id: 10,
        name: 'Adidas运动套装',
        description: '透气速干面料',
        price: 599,
        originalPrice: 899,
        image: 'images/product10.jpg',
        category: 'clothing',
        sales: 3890,
        stock: 250
    },
    {
        id: 11,
        name: '海鲜礼盒',
        description: '新鲜海鲜直达',
        price: 388,
        originalPrice: 588,
        image: 'images/product11.jpg',
        category: 'food',
        sales: 2567,
        stock: 100
    },
    {
        id: 12,
        name: 'IKEA书架',
        description: '简约现代设计',
        price: 799,
        originalPrice: 999,
        image: 'images/product12.jpg',
        category: 'home',
        sales: 1456,
        stock: 60
    }
];

// 保存商品数据到localStorage
Storage.set('productsData', productsData);

let currentProducts = [...productsData];
let currentSort = 'default';

// 页面加载完成
document.addEventListener('DOMContentLoaded', function() {
    initBanner();
    loadProducts();
    initSortSelect();
    checkUrlParams();
});

// 初始化轮播图
function initBanner() {
    const slides = document.querySelectorAll('.slide');
    const dotsContainer = document.getElementById('sliderDots');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (!slides.length) return;
    
    let currentSlide = 0;
    
    // 创建指示点
    slides.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.className = 'dot';
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(index));
        dotsContainer.appendChild(dot);
    });
    
    const dots = dotsContainer.querySelectorAll('.dot');
    
    function showSlide(n) {
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        
        currentSlide = (n + slides.length) % slides.length;
        
        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
    }
    
    function nextSlide() {
        showSlide(currentSlide + 1);
    }
    
    function prevSlide() {
        showSlide(currentSlide - 1);
    }
    
    function goToSlide(n) {
        showSlide(n);
    }
    
    // 按钮事件
    prevBtn?.addEventListener('click', prevSlide);
    nextBtn?.addEventListener('click', nextSlide);
    
    // 自动播放
    let autoPlayInterval = setInterval(nextSlide, 5000);
    
    // 鼠标悬停暂停
    const banner = document.querySelector('.banner');
    banner?.addEventListener('mouseenter', () => {
        clearInterval(autoPlayInterval);
    });
    
    banner?.addEventListener('mouseleave', () => {
        autoPlayInterval = setInterval(nextSlide, 5000);
    });
}

// 加载商品列表
function loadProducts(category = null) {
    const productList = document.getElementById('productList');
    const loading = document.getElementById('loading');
    
    if (!productList) return;
    
    // 显示加载中
    loading.style.display = 'block';
    productList.innerHTML = '';
    
    // 模拟异步加载
    setTimeout(() => {
        // 过滤商品
        let products = [...productsData];
        if (category) {
            products = products.filter(p => p.category === category);
        }
        
        currentProducts = products;
        
        // 应用排序
        sortProducts(currentSort);
        
        loading.style.display = 'none';
    }, 300);
}

// 渲染商品列表
function renderProducts(products) {
    const productList = document.getElementById('productList');
    if (!productList) return;
    
    productList.innerHTML = '';
    
    if (products.length === 0) {
        productList.innerHTML = '<div class="empty-state">没有找到相关商品</div>';
        return;
    }
    
    products.forEach(product => {
        const productCard = createProductCard(product);
        productList.appendChild(productCard);
    });
}

// 创建商品卡片
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <div class="product-image">
            <img src="${product.image}" alt="${product.name}" loading="lazy">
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
            <div class="product-actions">
                <button class="btn-add-cart" onclick="addToCart(${product.id})">加入购物车</button>
            </div>
        </div>
    `;
    
    // 点击卡片跳转到商品详情
    card.addEventListener('click', (e) => {
        if (!e.target.classList.contains('btn-add-cart')) {
            window.location.href = `product.html?id=${product.id}`;
        }
    });
    
    return card;
}

// 添加到购物车
function addToCart(productId) {
    const product = productsData.find(p => p.id === productId);
    if (!product) return;
    
    const result = CartManager.addItem(product, 1);
    if (result.success) {
        showToast(result.message, 'success');
    }
}

// 初始化排序选择
function initSortSelect() {
    const sortSelect = document.getElementById('sortSelect');
    if (!sortSelect) return;
    
    sortSelect.addEventListener('change', function() {
        currentSort = this.value;
        sortProducts(currentSort);
    });
}

// 排序商品
function sortProducts(sortType) {
    let sorted = [...currentProducts];
    
    switch(sortType) {
        case 'price-asc':
            sorted.sort((a, b) => a.price - b.price);
            break;
        case 'price-desc':
            sorted.sort((a, b) => b.price - a.price);
            break;
        case 'sales':
            sorted.sort((a, b) => b.sales - a.sales);
            break;
        default:
            // 默认排序
            break;
    }
    
    renderProducts(sorted);
}

// 搜索商品
function filterProducts(keyword) {
    const filtered = productsData.filter(p => 
        p.name.toLowerCase().includes(keyword.toLowerCase()) ||
        p.description.toLowerCase().includes(keyword.toLowerCase())
    );
    
    currentProducts = filtered;
    sortProducts(currentSort);
    
    if (filtered.length === 0) {
        showToast('没有找到相关商品', 'warning');
    }
}

// 检查URL参数
function checkUrlParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const search = urlParams.get('search');
    const category = urlParams.get('category');
    
    if (search) {
        document.getElementById('searchInput').value = search;
        filterProducts(search);
    } else if (category) {
        loadProducts(category);
    }
}

// 导出函数供全局使用
window.addToCart = addToCart;
window.filterProducts = filterProducts;
window.loadProducts = loadProducts;
