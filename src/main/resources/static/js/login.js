// 登录相关的额外功能
class LoginManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupValidation();
        this.setupAutoSave();
        this.setupKeyboardShortcuts();
        this.checkNetworkStatus();
    }

    setupValidation() {
        // 实时表单验证
        const inputs = document.querySelectorAll('.login-form input[required]');
        
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });
    }

    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        switch (field.name) {
            case 'username':
                if (!value) {
                    errorMessage = '请输入用户名';
                    isValid = false;
                } else if (value.length < 3) {
                    errorMessage = '用户名至少3个字符';
                    isValid = false;
                }
                break;
                
            case 'password':
                if (!value) {
                    errorMessage = '请输入密码';
                    isValid = false;
                } else if (value.length < 6) {
                    errorMessage = '密码至少6个字符';
                    isValid = false;
                }
                break;
        }

        if (!isValid) {
            this.showFieldError(field, errorMessage);
        } else {
            this.clearFieldError(field);
        }

        return isValid;
    }

    showFieldError(field, message) {
        this.clearFieldError(field);
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.textContent = message;
        
        field.parentElement.appendChild(errorDiv);
        field.classList.add('error');
    }

    clearFieldError(field) {
        const errorDiv = field.parentElement.querySelector('.field-error');
        if (errorDiv) {
            errorDiv.remove();
        }
        field.classList.remove('error');
    }

    setupAutoSave() {
        // 自动保存用户输入（不包含密码）
        const usernameInput = document.getElementById('username');
        const rememberMe = document.getElementById('rememberMe');
        
        if (usernameInput) {
            // 恢复保存的用户名
            const savedUsername = localStorage.getItem('savedUsername');
            if (savedUsername) {
                usernameInput.value = savedUsername;
            }
            
            // 保存用户名
            usernameInput.addEventListener('blur', () => {
                if (usernameInput.value.trim()) {
                    localStorage.setItem('savedUsername', usernameInput.value.trim());
                }
            });
        }
        
        if (rememberMe) {
            // 恢复记住我状态
            const savedRememberMe = localStorage.getItem('rememberMe');
            if (savedRememberMe === 'true') {
                rememberMe.checked = true;
            }
        }
    }

    setupKeyboardShortcuts() {
        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            // Ctrl + Enter 快速登录
            if (e.ctrlKey && e.key === 'Enter') {
                const loginForm = document.getElementById('loginForm');
                if (loginForm) {
                    loginForm.dispatchEvent(new Event('submit'));
                }
            }
            
            // Escape 关闭模态框
            if (e.key === 'Escape') {
                const modal = document.getElementById('registerModal');
                if (modal && modal.style.display === 'block') {
                    modal.style.display = 'none';
                    document.body.style.overflow = 'auto';
                }
            }
        });
    }

    // 检查网络状态
    checkNetworkStatus() {
        if (!navigator.onLine) {
            this.showMessage('网络连接已断开，请检查网络设置', 'error');
        }
        
        window.addEventListener('online', () => {
            this.showMessage('网络连接已恢复', 'success');
        });
        
        window.addEventListener('offline', () => {
            this.showMessage('网络连接已断开', 'error');
        });
    }

    // 显示消息（与main.js中的方法保持一致）
    showMessage(message, type = 'info') {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        messageDiv.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(messageDiv);
        
        setTimeout(() => messageDiv.classList.add('show'), 100);
        
        setTimeout(() => {
            messageDiv.classList.remove('show');
            setTimeout(() => messageDiv.remove(), 300);
        }, 3000);
    }
}

// 初始化登录管理器
document.addEventListener('DOMContentLoaded', () => {
    new LoginManager();
});
