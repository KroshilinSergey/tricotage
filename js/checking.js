document.addEventListener('DOMContentLoaded', function() {
    // Элементы DOM
    const authLink = document.querySelector('.user-actions div:first-child');
    const authModal = document.getElementById('authModal');
    const accountModal = document.getElementById('accountModal');
    const authClose = document.querySelector('.auth-close');
    const accountClose = document.querySelector('.account-close');
    const authTabs = document.querySelectorAll('.auth-tab');
    const authForms = document.querySelectorAll('.auth-form');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const profileForm = document.getElementById('profileForm');
    const logoutBtn = document.getElementById('logoutBtn');
    const accountTabs = document.querySelectorAll('.account-tab');
    const accountTabContents = document.querySelectorAll('.account-tab-content');
    
    // Проверяем, авторизован ли пользователь
    let currentUser = JSON.parse(localStorage.getItem('currentUser'));
    let users = JSON.parse(localStorage.getItem('users')) || [];
    
    // Обновляем отображение в шапке
    updateAuthDisplay();
    
    // Открытие модального окна авторизации
    authLink.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        if (currentUser) {
            openAccountModal();
        } else {
            openAuthModal();
        }
    });
    
    // Закрытие модальных окон
    authClose.addEventListener('click', function(e) {
        e.stopPropagation();
        closeAuthModal();
    });
    
    accountClose.addEventListener('click', function(e) {
        e.stopPropagation();
        closeAccountModal();
    });
    
    // Клик вне модального окна
    window.addEventListener('click', function(e) {
        if (e.target === authModal) closeAuthModal();
        if (e.target === accountModal) closeAccountModal();
    });
    
    // Закрытие по Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (authModal.style.display === 'block') closeAuthModal();
            if (accountModal.style.display === 'block') closeAccountModal();
        }
    });
    
    // Переключение вкладок авторизации
    authTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.dataset.tab;
            
            // Обновляем активные вкладки
            authTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Показываем соответствующую форму
            authForms.forEach(form => {
                form.classList.remove('active');
                form.style.display = 'none';
            });
            
            const activeForm = document.getElementById(`${tabId}Form`);
            activeForm.classList.add('active');
            activeForm.style.display = 'flex';
            
            // Сбрасываем ошибки
            clearErrors(tabId);
            
            // Прокручиваем к верху формы
            setTimeout(() => {
                activeForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 50);
        });
    });
    
    // Переключение вкладок личного кабинета
    accountTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.dataset.tab;
            
            // Обновляем активные вкладки
            accountTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Показываем соответствующий контент
            accountTabContents.forEach(content => {
                content.classList.remove('active');
                content.style.display = 'none';
            });
            
            const activeTab = document.getElementById(`${tabId}Tab`);
            activeTab.classList.add('active');
            activeTab.style.display = 'block';
            
            // Прокручиваем к верху вкладки
            setTimeout(() => {
                activeTab.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 50);
        });
    });
    
    // Обработка формы входа
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        
        // Валидация
        clearErrors('login');
        
        let hasError = false;
        
        if (!validateEmail(email)) {
            showError('loginEmailError', 'Введите корректный email');
            hasError = true;
        }
        
        if (password.length < 6) {
            showError('loginPasswordError', 'Пароль должен содержать минимум 6 символов');
            hasError = true;
        }
        
        if (hasError) {
            scrollToFirstError();
            return;
        }
        
        // Показываем индикатор загрузки
        const submitBtn = loginForm.querySelector('.btn-auth');
        const originalText = submitBtn.textContent;
        submitBtn.innerHTML = '<span class="loading-spinner"></span>Вход...';
        submitBtn.disabled = true;
        
        // Имитация запроса к серверу
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Поиск пользователя
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            // Сохраняем данные пользователя
            currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            
            if (rememberMe) {
                localStorage.setItem('rememberMe', 'true');
            } else {
                localStorage.removeItem('rememberMe');
            }
            
            closeAuthModal();
            openAccountModal();
            updateAuthDisplay();
            showNotification('Вы успешно вошли в систему!', 'success');
        } else {
            showError('loginPasswordError', 'Неверный email или пароль');
            const passwordField = document.getElementById('loginPassword');
            passwordField.style.animation = 'shake 0.5s ease';
            setTimeout(() => {
                passwordField.style.animation = '';
            }, 500);
        }
        
        // Восстанавливаем кнопку
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
    
    // Обработка формы регистрации
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const name = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const phone = document.getElementById('regPhone').value.trim();
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;
        const acceptTerms = document.getElementById('acceptTerms').checked;
        
        // Валидация
        clearErrors('register');
        
        let hasError = false;
        
        if (name.split(' ').length < 2) {
            showError('regNameError', 'Введите имя и фамилию');
            hasError = true;
        }
        
        if (!validateEmail(email)) {
            showError('regEmailError', 'Введите корректный email');
            hasError = true;
        }
        
        if (users.find(u => u.email === email)) {
            showError('regEmailError', 'Пользователь с таким email уже существует');
            hasError = true;
        }
        
        if (!validatePhone(phone)) {
            showError('regPhoneError', 'Введите корректный номер телефона');
            hasError = true;
        }
        
        if (password.length < 6) {
            showError('regPasswordError', 'Пароль должен содержать минимум 6 символов');
            hasError = true;
        }
        
        if (password !== confirmPassword) {
            showError('regConfirmPasswordError', 'Пароли не совпадают');
            hasError = true;
        }
        
        if (!acceptTerms) {
            showNotification('Необходимо согласиться с правилами и политикой конфиденциальности', 'error');
            hasError = true;
        }
        
        if (hasError) {
            scrollToFirstError();
            return;
        }
        
        // Показываем индикатор загрузки
        const submitBtn = registerForm.querySelector('.btn-auth');
        const originalText = submitBtn.textContent;
        submitBtn.innerHTML = '<span class="loading-spinner"></span>Регистрация...';
        submitBtn.disabled = true;
        
        // Имитация запроса к серверу
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Создаем нового пользователя
        const newUser = {
            id: Date.now(),
            name: name,
            email: email,
            phone: phone,
            password: password,
            registrationDate: new Date().toISOString(),
            orders: [],
            wishlist: [],
            addresses: [{
                id: 1,
                title: 'Основной адрес',
                address: 'г. Тольятти, ул. Тополиная, 24А',
                details: 'ТЦ "Каретный Двор"',
                isDefault: true
            }]
        };
        
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        
        // Автоматический вход
        currentUser = newUser;
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        
        // Восстанавливаем кнопку
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        closeAuthModal();
        openAccountModal();
        updateAuthDisplay();
        updateAccountInfo();
        
        showNotification('Регистрация прошла успешно!', 'success');
    });
    
    // Обработка формы профиля
    profileForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const name = document.getElementById('editName').value.trim();
        const surname = document.getElementById('editSurname').value.trim();
        const email = document.getElementById('editEmail').value.trim();
        const phone = document.getElementById('editPhone').value.trim();
        const birthday = document.getElementById('editBirthday').value;
        
        // Валидация
        if (!validateEmail(email)) {
            showNotification('Введите корректный email', 'error');
            return;
        }
        
        if (phone && !validatePhone(phone)) {
            showNotification('Введите корректный номер телефона', 'error');
            return;
        }
        
        // Показываем индикатор загрузки
        const submitBtn = profileForm.querySelector('.btn-save');
        const originalText = submitBtn.textContent;
        submitBtn.innerHTML = '<span class="loading-spinner"></span>Сохранение...';
        submitBtn.disabled = true;
        
        // Имитация запроса к серверу
        await new Promise(resolve => setTimeout(resolve, 600));
        
        // Обновляем данные пользователя
        if (currentUser) {
            currentUser.name = name + ' ' + surname;
            currentUser.email = email;
            currentUser.phone = phone;
            currentUser.birthday = birthday;
            
            // Обновляем в localStorage
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            // Обновляем в массиве пользователей
            const userIndex = users.findIndex(u => u.id === currentUser.id);
            if (userIndex !== -1) {
                users[userIndex] = currentUser;
                localStorage.setItem('users', JSON.stringify(users));
            }
            
            updateAccountInfo();
            
            // Восстанавливаем кнопку
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            
            showNotification('Профиль успешно обновлен!', 'success');
        }
    });
    
    // Выход из системы
    logoutBtn.addEventListener('click', function() {
        if (confirm('Вы уверены, что хотите выйти?')) {
            currentUser = null;
            localStorage.removeItem('currentUser');
            localStorage.removeItem('rememberMe');
            
            closeAccountModal();
            updateAuthDisplay();
            showNotification('Вы вышли из системы', 'info');
        }
    });
    
    // Функции
    function openAuthModal() {
        authModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        document.body.style.paddingRight = '15px';
        
        // Прокручиваем к началу формы
        setTimeout(() => {
            const activeForm = document.querySelector('.auth-form.active');
            if (activeForm) {
                activeForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 100);
    }
    
    function closeAuthModal() {
        authModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        document.body.style.paddingRight = '';
        clearForms();
        clearErrors();
        
        // Сбрасываем на вкладку входа
        authTabs.forEach(t => t.classList.remove('active'));
        authTabs[0].classList.add('active');
        
        authForms.forEach(form => {
            form.classList.remove('active');
            form.style.display = 'none';
        });
        
        loginForm.classList.add('active');
        loginForm.style.display = 'flex';
    }
    
    function openAccountModal() {
        if (currentUser) {
            updateAccountInfo();
            accountModal.style.display = 'block';
            document.body.style.overflow = 'hidden';
            document.body.style.paddingRight = '15px';
            
            // Прокручиваем к началу
            setTimeout(() => {
                const activeTab = document.querySelector('.account-tab-content.active');
                if (activeTab) {
                    activeTab.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 100);
        } else {
            openAuthModal();
        }
    }
    
    function closeAccountModal() {
        accountModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        document.body.style.paddingRight = '';
    }
    
    function updateAuthDisplay() {
        if (currentUser) {
            const firstName = currentUser.name.split(' ')[0];
            authLink.innerHTML = `<i class="fas fa-user"></i> ${firstName}`;
            authLink.style.color = '#e91e63';
            authLink.style.fontWeight = '600';
            authLink.title = 'Личный кабинет';
            authLink.classList.add('user-logged-in');
        } else {
            authLink.innerHTML = '<i class="fas fa-user"></i> Личный кабинет';
            authLink.style.color = '';
            authLink.style.fontWeight = '';
            authLink.title = 'Войти или зарегистрироваться';
            authLink.classList.remove('user-logged-in');
        }
    }
    
    function updateAccountInfo() {
        if (currentUser) {
            document.getElementById('userName').textContent = currentUser.name;
            document.getElementById('userEmail').textContent = currentUser.email;
            document.getElementById('userPhone').textContent = currentUser.phone || 'Телефон не указан';
            
            // Заполняем форму редактирования
            const nameParts = currentUser.name.split(' ');
            document.getElementById('editName').value = nameParts[0] || '';
            document.getElementById('editSurname').value = nameParts.slice(1).join(' ') || '';
            document.getElementById('editEmail').value = currentUser.email || '';
            document.getElementById('editPhone').value = currentUser.phone || '';
            document.getElementById('editBirthday').value = currentUser.birthday || '';
        }
    }
    
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    function validatePhone(phone) {
        const re = /^(\+7|7|8)?[\s\-]?\(?[489][0-9]{2}\)?[\s\-]?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/;
        return re.test(phone);
    }
    
    function showError(elementId, message) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = message;
            element.style.display = 'block';
            
            // Анимация ошибки
            const input = element.previousElementSibling;
            if (input && input.tagName === 'INPUT') {
                input.style.borderColor = '#ff3860';
                input.style.animation = 'shake 0.5s ease';
                
                setTimeout(() => {
                    input.style.animation = '';
                }, 500);
            }
        }
    }
    
    function clearErrors(formType = 'all') {
        const errorElements = document.querySelectorAll('.error-message');
        errorElements.forEach(el => {
            if (formType === 'all' || el.id.includes(formType)) {
                el.textContent = '';
                el.style.display = 'none';
            }
        });
        
        // Сбрасываем стили полей ввода
        const inputs = document.querySelectorAll('.form-group input');
        inputs.forEach(input => {
            input.style.borderColor = '#e0e0e0';
            input.style.animation = '';
        });
    }
    
    function clearForms() {
        loginForm.reset();
        registerForm.reset();
    }
    
    function scrollToFirstError() {
        const firstError = document.querySelector('.error-message[style*="display: block"]');
        if (firstError) {
            firstError.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
            
            // Подсвечиваем поле
            const parent = firstError.closest('.form-group');
            if (parent) {
                parent.style.animation = 'pulse 1s';
                setTimeout(() => {
                    parent.style.animation = '';
                }, 1000);
            }
        }
    }
    
    function showNotification(message, type = 'info') {
        // Удаляем старое уведомление
        const oldNotification = document.querySelector('.notification');
        if (oldNotification) {
            oldNotification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => oldNotification.remove(), 300);
        }
        
        // Создаем уведомление
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button class="notification-close">&times;</button>
        `;
        
        document.body.appendChild(notification);
        
        // Кнопка закрытия
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        });
        
        // Автоматическое закрытие
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }
    
    // Дополнительные обработчики
    document.querySelectorAll('.social-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const social = this.classList.contains('vk') ? 'ВКонтакте' : 'Google';
            showNotification(`Авторизация через ${social} временно недоступна. Пожалуйста, используйте форму регистрации.`, 'info');
        });
    });
    
    document.querySelector('.forgot-password').addEventListener('click', function(e) {
        e.preventDefault();
        showNotification('Функция восстановления пароля временно недоступна. Пожалуйста, обратитесь в поддержку.', 'info');
    });
    
    // Инициализация
    function init() {
        if (currentUser) {
            updateAccountInfo();
        }
        
        // Если был флажок "Запомнить меня"
        const rememberMe = localStorage.getItem('rememberMe');
        if (rememberMe === 'true' && currentUser) {
            // Автоматически открываем кабинет при загрузке
            setTimeout(() => {
                if (!authModal.style.display && !accountModal.style.display) {
                    openAccountModal();
                }
            }, 1000);
        }
        
        // Добавляем обработчики для кнопок в кабинете
        document.querySelectorAll('.btn-browse').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                closeAccountModal();
                // Здесь можно добавить переход в каталог
                showNotification('Переход в каталог...', 'info');
            });
        });
        
        // Добавляем маску для телефона
        const phoneInput = document.getElementById('regPhone');
        if (phoneInput) {
            phoneInput.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\D/g, '');
                if (value.startsWith('7') || value.startsWith('8')) {
                    value = value.substring(1);
                }
                
                let formatted = '+7';
                if (value.length > 0) {
                    formatted += ' (' + value.substring(0, 3);
                }
                if (value.length > 3) {
                    formatted += ') ' + value.substring(3, 6);
                }
                if (value.length > 6) {
                    formatted += '-' + value.substring(6, 8);
                }
                if (value.length > 8) {
                    formatted += '-' + value.substring(8, 10);
                }
                
                e.target.value = formatted;
            });
        }
    }
    
    // Запускаем инициализацию
    init();
});