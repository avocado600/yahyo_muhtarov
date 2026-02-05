 document.addEventListener('DOMContentLoaded', function() {
            // Анимация появления элементов при скролле
            const fadeElements = document.querySelectorAll('.fade-in');
            const observerOptions = {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            };
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                    }
                });
            }, observerOptions);
            
            fadeElements.forEach(el => observer.observe(el));
            
            // Smooth scroll для навигации
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function(e) {
                    e.preventDefault();
                    const targetId = this.getAttribute('href');
                    if (targetId === '#') return;
                    
                    const targetElement = document.querySelector(targetId);
                    if (targetElement) {
                        window.scrollTo({
                            top: targetElement.offsetTop - 40,
                            behavior: 'smooth'
                        });
                    }
                });
            });
            
            // Modal functionality
            const modal = document.getElementById('registrationModal');
            const modalContainer = document.getElementById('modalContainer');
            const modalClose = document.getElementById('modalClose');
            const registrationForm = document.getElementById('registrationForm');
            const successMessage = document.getElementById('successMessage');
            const submitBtn = registrationForm.querySelector('.submit-btn');
            
            // URL вашего Google Apps Script (публичный URL веб-приложения)
            const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbweIekcFWkXMLeNtmij1caMJ9h6VBMa7tcKbC4qYgc1b81X6zUaaZfGAkkeCVxyvnwE/exec';
            
            // Open modal from any button with data-modal="registration"
            document.querySelectorAll('[data-modal="registration"]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    openModal();
                });
            });
            
            // Open modal
            function openModal() {
                modal.style.display = 'flex';
                setTimeout(() => {
                    modal.classList.add('active');
                    createParticles();
                }, 10);
                document.body.style.overflow = 'hidden';
            }
            
            // Close modal
            function closeModal() {
                modal.classList.remove('active');
                setTimeout(() => {
                    modal.style.display = 'none';
                    document.body.style.overflow = 'auto';
                }, 400);
            }
            
            // Close modal events
            modalClose.addEventListener('click', closeModal);
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeModal();
            });
            
            // Форматирование телефона
            document.getElementById('phone').addEventListener('input', function(e) {
                let value = e.target.value.replace(/\D/g, '');
                
                if (value.startsWith('998')) {
                    value = value.slice(3);
                }
                
                if (value.length > 9) {
                    value = value.slice(0, 9);
                }
                
                let formatted = '';
                if (value.length > 0) {
                    formatted = '+998 ';
                    if (value.length > 2) {
                        formatted += value.slice(0, 2) + ' ';
                        if (value.length > 5) {
                            formatted += value.slice(2, 5) + ' ';
                            if (value.length > 7) {
                                formatted += value.slice(5, 7) + ' ';
                                formatted += value.slice(7);
                            } else {
                                formatted += value.slice(5);
                            }
                        } else {
                            formatted += value.slice(2);
                        }
                    } else {
                        formatted += value;
                    }
                }
                
                e.target.value = formatted;
            });
            
            // Telegram username formatting
            document.getElementById('telegram').addEventListener('input', function(e) {
                let value = e.target.value;
                
                // Remove @ if at beginning
                if (value.startsWith('@')) {
                    value = value.substring(1);
                }
                
                // Only allow letters, numbers and underscores
                value = value.replace(/[^a-zA-Z0-9_]/g, '');
                
                e.target.value = value;
            });
            
            // Form submission
            registrationForm.addEventListener('submit', async function(e) {
                e.preventDefault();
                
                // Get form values
                const name = document.getElementById('name').value.trim();
                const phone = document.getElementById('phone').value;
                const telegram = document.getElementById('telegram').value.trim();
                
                // Валидация формы
                if (!name || !phone || !telegram) {
                    alert('Iltimos, barcha maydonlarni to\'ldiring');
                    return;
                }
                
                // Очистка и валидация телефона
                let cleanPhone = phone.replace(/\D/g, '');
                
                // Убираем +998 если есть
                if (cleanPhone.startsWith('998')) {
                    cleanPhone = cleanPhone.substring(3);
                }
                
                // Проверяем длину
                if (cleanPhone.length !== 9) {
                    alert('Iltimos, to\'g\'ri telefon raqam kiriting (9 raqam)');
                    return;
                }
                
                // Формируем полный номер
                const fullPhone = '+998' + cleanPhone;
                
                // Проверяем Telegram username
                if (telegram.length < 5) {
                    alert('Telegram username kamida 5 belgidan iborat bo\'lishi kerak');
                    return;
                }
                
                // Показываем загрузку
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> YUBORILMOQDA...';
                submitBtn.disabled = true;
                
                try {
                    // Отправляем в Google Sheets
                    console.log('Отправляем:', { name, phone: fullPhone, telegram });
                    
                    await sendToGoogleSheets({
                        name: name,
                        phone: fullPhone,
                        telegram: telegram
                    });
                    
                    console.log('Успешно отправлено!');
                    
                    // Показываем успех
                    registrationForm.style.display = 'none';
                    successMessage.style.display = 'block';
                    
                    // Закрываем через 3 секунды
                    setTimeout(() => {
                        closeModal();
                        
                        setTimeout(() => {
                            registrationForm.reset();
                            registrationForm.style.display = 'block';
                            successMessage.style.display = 'none';
                            submitBtn.innerHTML = originalText;
                            submitBtn.disabled = false;
                        }, 300);
                    }, 3000);
                    
                } catch (error) {
                    console.error('Ошибка:', error);
                    alert('Yuborishda xatolik. Qaytadan urinib ko\'ring.');
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                }
            });
            
            // Функция отправки в Google Sheets
            async function sendToGoogleSheets(data) {
                const params = new URLSearchParams();
                params.append('name', data.name);
                params.append('phone', data.phone);
                params.append('telegram', data.telegram);
                
                const response = await fetch(GOOGLE_SCRIPT_URL, {
                    method: 'POST',
                    mode: 'no-cors', // Важно для Google Apps Script
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                    body: params.toString()
                });
                
                // Поскольку mode: 'no-cors', мы не можем прочитать ответ
                // Но если нужно проверить, можно использовать отдельный GET запрос
                
                return true;
            }
            
            // Альтернативная функция с GET запросом (если POST не работает)
            async function sendToGoogleSheetsGET(data) {
                const url = `${GOOGLE_SCRIPT_URL}?name=${encodeURIComponent(data.name)}&phone=${encodeURIComponent(data.phone)}&telegram=${encodeURIComponent(data.telegram)}`;
                
                const response = await fetch(url, {
                    method: 'GET',
                    mode: 'no-cors'
                });
                
                return true;
            }
            
            // Функция для принудительного отображения видео-контейнера
            function forceVideoContainerDisplay() {
                const videoWrapper = document.querySelector('.video-container-wrapper');
                const videoContainer = document.querySelector('.video-container');
                
                if (videoWrapper && videoContainer) {
                    // Принудительно устанавливаем отображение
                    videoWrapper.style.display = 'block';
                    videoWrapper.style.visibility = 'visible';
                    videoWrapper.style.opacity = '1';
                    videoWrapper.style.width = '100%';
                    videoWrapper.style.height = 'auto';
                    
                    videoContainer.style.display = 'block';
                    videoContainer.style.visibility = 'visible';
                    videoContainer.style.opacity = '1';
                    
                    // Убираем любые скрывающие стили
                    videoWrapper.style.overflow = 'visible';
                    videoContainer.style.overflow = 'visible';
                }
            }
            
            // Вызываем при загрузке
            setTimeout(forceVideoContainerDisplay, 100);
            
            // Вызываем при изменении размера окна
            window.addEventListener('resize', function() {
                setTimeout(forceVideoContainerDisplay, 50);
            });
            
            // Убираем трансформацию на мобильных устройствах
            function updateVideoTransform() {
                const videoWrapper = document.querySelector('.video-container-wrapper');
                
                if (videoWrapper) {
                    if (window.innerWidth <= 1100) {
                        videoWrapper.style.transform = 'none';
                    } else {
                        videoWrapper.style.transform = 'perspective(1000px) rotateY(-5deg)';
                    }
                }
            }
            
            // Инициализация и обработка ресайза
            window.addEventListener('load', updateVideoTransform);
            window.addEventListener('resize', updateVideoTransform);
            
            // Create floating particles in modal
            function createParticles() {
                // Clear existing particles
                document.querySelectorAll('.modal-particle').forEach(p => p.remove());
                
                const colors = [
                    'rgba(0, 102, 255, 0.1)',
                    'rgba(0, 212, 255, 0.1)', 
                    'rgba(0, 255, 170, 0.1)'
                ];
                
                // Create 15 particles
                for (let i = 0; i < 15; i++) {
                    const particle = document.createElement('div');
                    particle.classList.add('modal-particle');
                    
                    // Random properties
                    const size = Math.random() * 30 + 10;
                    const x = Math.random() * 100;
                    const y = Math.random() * 100;
                    const color = colors[Math.floor(Math.random() * colors.length)];
                    const duration = Math.random() * 15 + 10;
                    const delay = Math.random() * 5;
                    
                    // Set styles
                    particle.style.width = `${size}px`;
                    particle.style.height = `${size}px`;
                    particle.style.background = color;
                    particle.style.left = `${x}%`;
                    particle.style.top = `${y}%`;
                    particle.style.setProperty('--tx', `${Math.random() * 200 - 100}px`);
                    particle.style.setProperty('--ty', `${Math.random() * 200 - 100}px`);
                    particle.style.animationDuration = `${duration}s`;
                    particle.style.animationDelay = `${delay}s`;
                    
                    modalContainer.appendChild(particle);
                }
            }
        });