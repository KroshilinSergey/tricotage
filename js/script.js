// Простой скрипт для демонстрации функциональности
        document.addEventListener('DOMContentLoaded', function() {
            // Переключение вида каталога
            const viewButtons = document.querySelectorAll('.view-btn');
            viewButtons.forEach(button => {
                button.addEventListener('click', function() {
                    viewButtons.forEach(btn => btn.classList.remove('active'));
                    this.classList.add('active');
                    
                    const productsGrid = document.querySelector('.products-grid');
                    if (this.querySelector('.fa-list')) {
                        productsGrid.style.gridTemplateColumns = '1fr';
                    } else {
                        productsGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(250px, 1fr))';
                    }
                });
            });
            
            // Добавление в корзину
            const addToCartButtons = document.querySelectorAll('.add-to-cart');
            addToCartButtons.forEach(button => {
                button.addEventListener('click', function() {
                    const productTitle = this.closest('.product-card').querySelector('.product-title').textContent;
                    alert(`Товар "${productTitle}" добавлен в корзину!`);
                    
                    // Обновление счетчика корзины
                    const cartCount = document.querySelector('.cart-count');
                    cartCount.textContent = parseInt(cartCount.textContent) + 1;
                });
            });
            
            // Добавление в избранное
            const wishlistButtons = document.querySelectorAll('.action-btn .fa-heart');
            wishlistButtons.forEach(button => {
                button.addEventListener('click', function(e) {
                    e.stopPropagation();
                    
                    if (this.classList.contains('far')) {
                        this.classList.remove('far');
                        this.classList.add('fas');
                        
                        // Обновление счетчика избранного
                        const wishlistCount = document.querySelector('.wishlist-count');
                        wishlistCount.textContent = parseInt(wishlistCount.textContent) + 1;
                    } else {
                        this.classList.remove('fas');
                        this.classList.add('far');
                        
                        // Обновление счетчика избранного
                        const wishlistCount = document.querySelector('.wishlist-count');
                        wishlistCount.textContent = parseInt(wishlistCount.textContent) - 1;
                    }
                });
            });
            
            // Мобильное меню
            const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
            const navMenu = document.querySelector('.nav-menu');
            
            mobileMenuBtn.addEventListener('click', function() {
                navMenu.style.display = navMenu.style.display === 'flex' ? 'none' : 'flex';
            });
            
            // Адаптация меню при изменении размера окна
            window.addEventListener('resize', function() {
                if (window.innerWidth > 992) {
                    navMenu.style.display = 'flex';
                } else {
                    navMenu.style.display = 'none';
                }
            });
        });
    