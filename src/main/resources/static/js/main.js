// 主要功能逻辑
class NutritionApp {
    constructor() {
        this.apiBaseUrl = 'http://localhost:8080'; // Spring Boot后端API地址
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuthStatus();
        this.setupAnimations();
    }

    setupEventListeners() {
        // 密码显示/隐藏切换
        const togglePassword = document.getElementById('togglePassword');
        const passwordInput = document.getElementById('password');
        
        if (togglePassword && passwordInput) {
            togglePassword.addEventListener('click', () => {
                const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                passwordInput.setAttribute('type', type);
                
                const icon = togglePassword.querySelector('i');
                icon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
            });
        }
        
        // 移动端提示功能
        this.setupTooltips();

        // 表单提交
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // 注册模态框
        const showRegister = document.getElementById('showRegister');
        const closeModal = document.getElementById('closeModal');
        const registerForm = document.getElementById('registerForm');

        if (showRegister) {
            showRegister.addEventListener('click', (e) => {
                e.preventDefault();
                this.showRegisterModal();
            });
        }

        if (closeModal) {
            closeModal.addEventListener('click', () => this.hideRegisterModal());
        }

        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // 点击模态框外部关闭
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('registerModal');
            if (e.target === modal) {
                this.hideRegisterModal();
            }
        });
    }

    setupAnimations() {
        // 添加页面加载动画
        document.body.classList.add('loaded');
        
        // 输入框焦点动画
        const inputs = document.querySelectorAll('.input-wrapper input');
        inputs.forEach(input => {
            input.addEventListener('focus', () => {
                input.parentElement.classList.add('focused');
            });
            
            input.addEventListener('blur', () => {
                if (!input.value) {
                    input.parentElement.classList.remove('focused');
                }
            });
        });
    }

    checkAuthStatus() {
        // 检查用户是否已登录
        const token = localStorage.getItem('authToken');
        if (token) {
            this.redirectToDashboard();
        }
    }

    showRegisterModal() {
        const modal = document.getElementById('registerModal');
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    }

    hideRegisterModal() {
        const modal = document.getElementById('registerModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;

        if (!username || !password) {
            this.showMessage('请填写完整的登录信息', 'error');
            return;
        }

        try {
            // 显示加载状态
            this.setLoadingState(true);
            
            // 调用后端登录API
            const response = await this.loginUser(username, password);
            
            if (response.success) {
                // 保存JWT token和用户信息
                localStorage.setItem('authToken', response.data.token);
                localStorage.setItem('username', response.data.username);
                
                if (rememberMe) {
                    localStorage.setItem('rememberMe', 'true');
                }
                
                this.showMessage('登录成功！正在跳转...', 'success');
                
                // 延迟跳转
                setTimeout(() => {
                    this.redirectToDashboard();
                }, 1500);
            } else {
                this.showMessage(response.message || '登录失败，请检查用户名和密码', 'error');
            }
        } catch (error) {
            this.showMessage('登录过程中发生错误，请稍后重试', 'error');
            console.error('Login error:', error);
        } finally {
            this.setLoadingState(false);
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        
        const username = document.getElementById('regUsername').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;

        if (!username || !email || !password || !confirmPassword) {
            this.showMessage('请填写完整的注册信息', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showMessage('两次输入的密码不一致', 'error');
            return;
        }

        if (password.length < 6) {
            this.showMessage('密码长度至少6位', 'error');
            return;
        }

        // 邮箱格式验证
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            this.showMessage('请输入有效的邮箱地址', 'error');
            return;
        }

        try {
            this.setLoadingState(true);
            
            // 调用后端注册API
            const response = await this.registerUser(username, email, password);
            
            if (response.success) {
                this.showMessage('注册成功！请登录', 'success');
                this.hideRegisterModal();
                
                // 清空注册表单
                document.getElementById('registerForm').reset();
            } else {
                this.showMessage(response.message || '注册失败，请稍后重试', 'error');
            }
        } catch (error) {
            this.showMessage('注册过程中发生错误，请稍后重试', 'error');
            console.error('Register error:', error);
        } finally {
            this.setLoadingState(false);
        }
    }

    async loginUser(username, password) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });

            const data = await response.json();
            
            if (response.ok && data.success) {
                return {
                    success: true,
                    message: data.message || '登录成功',
                    data: {
                        token: data.data.token,
                        username: data.data.username
                    }
                };
            } else {
                return {
                    success: false,
                    message: data.message || '登录失败'
                };
            }
        } catch (error) {
            console.error('Login API error:', error);
            return {
                success: false,
                message: '网络错误，请检查服务器连接'
            };
        }
    }

    async registerUser(username, email, password) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: username,
                    email: email,
                    password: password
                })
            });

            const data = await response.json();
            
            if (response.ok) {
                return {
                    success: true,
                    message: '注册成功'
                };
            } else {
                return {
                    success: false,
                    message: data.message || '注册失败'
                };
            }
        } catch (error) {
            console.error('Register API error:', error);
            return {
                success: false,
                message: '网络错误，请检查服务器连接'
            };
        }
    }

    setLoadingState(loading) {
        const loginBtn = document.querySelector('.login-btn');
        const registerBtn = document.querySelector('.register-btn');
        
        if (loading) {
            if (loginBtn) {
                loginBtn.disabled = true;
                loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 登录中...';
            }
            if (registerBtn) {
                registerBtn.disabled = true;
                registerBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 注册中...';
            }
        } else {
            if (loginBtn) {
                loginBtn.disabled = false;
                loginBtn.innerHTML = '<span>登录</span><i class="fas fa-arrow-right"></i>';
            }
            if (registerBtn) {
                registerBtn.disabled = false;
                registerBtn.innerHTML = '注册';
            }
        }
    }

    showMessage(message, type = 'info') {
        // 创建消息提示
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        messageDiv.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(messageDiv);
        
        // 显示动画
        setTimeout(() => messageDiv.classList.add('show'), 100);
        
        // 自动隐藏
        setTimeout(() => {
            messageDiv.classList.remove('show');
            setTimeout(() => messageDiv.remove(), 300);
        }, 3000);
    }

    redirectToDashboard() {
        // 跳转到大模型对话页面
        window.location.href = '/chat.html';
    }
    
    setupTooltips() {
        // 检测是否为移动设备
        const isMobile = window.innerWidth <= 768;
        
        if (isMobile) {
            // 移动端：点击显示提示
            const tooltipElements = document.querySelectorAll('[data-tooltip]');
            
            tooltipElements.forEach(element => {
                element.addEventListener('click', (e) => {
                    e.preventDefault();
                    
                    // 移除其他元素的提示
                    tooltipElements.forEach(el => el.classList.remove('tooltip-active'));
                    
                    // 切换当前元素的提示
                    element.classList.toggle('tooltip-active');
                    
                    // 3秒后自动隐藏
                    setTimeout(() => {
                        element.classList.remove('tooltip-active');
                    }, 3000);
                });
            });
            
            // 点击其他地方隐藏提示
            document.addEventListener('click', (e) => {
                if (!e.target.closest('[data-tooltip]')) {
                    tooltipElements.forEach(el => el.classList.remove('tooltip-active'));
                }
            });
        }
        
        // 监听窗口大小变化
        window.addEventListener('resize', () => {
            const newIsMobile = window.innerWidth <= 768;
            if (newIsMobile !== isMobile) {
                // 重新设置提示功能
                this.setupTooltips();
            }
        });
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    new NutritionApp();
});
