// 聊天页面功能
class ChatApp {
    constructor() {
        this.apiBaseUrl = 'http://localhost:8080'; // 后端API基础URL
        this.currentChatId = null;
        this.messages = [];
        this.isLoading = false;
        this.init();
    }

    init() {
        this.checkAuth();
        this.setupEventListeners();
        this.loadUserInfo();
        this.loadChatHistory();
    }

    checkAuth() {
        const token = localStorage.getItem('authToken');
        if (!token) {
            window.location.href = '/index.html';
            return;
        }
    }

    setupEventListeners() {
        // 发送消息
        const sendBtn = document.getElementById('sendBtn');
        const messageInput = document.getElementById('messageInput');
        
        if (sendBtn && messageInput) {
            sendBtn.addEventListener('click', () => this.sendMessage());
            messageInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
            
            // 自动调整输入框高度
            messageInput.addEventListener('input', () => {
                this.adjustTextareaHeight(messageInput);
                this.updateCharCount();
                this.updateSendButton();
            });
        }

        // 新对话按钮
        const newChatBtn = document.getElementById('newChatBtn');
        if (newChatBtn) {
            newChatBtn.addEventListener('click', () => this.startNewChat());
        }

        // 清空对话
        const clearChatBtn = document.getElementById('clearChatBtn');
        if (clearChatBtn) {
            clearChatBtn.addEventListener('click', () => this.clearChat());
        }

        // 导出对话
        const exportChatBtn = document.getElementById('exportChatBtn');
        if (exportChatBtn) {
            exportChatBtn.addEventListener('click', () => this.showExportModal());
        }

        // 用户头像和设置按钮
        const userAvatarBtn = document.getElementById('userAvatarBtn');
        const profileBtn = document.getElementById('profileBtn');
        if (userAvatarBtn) {
            userAvatarBtn.addEventListener('click', () => this.openProfilePage());
        }
        if (profileBtn) {
            profileBtn.addEventListener('click', () => this.openProfilePage());
        }

        // 退出登录
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }

        // 快速操作按钮
        const quickBtns = document.querySelectorAll('.quick-btn');
        quickBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const prompt = btn.getAttribute('data-prompt');
                if (prompt) {
                    document.getElementById('messageInput').value = prompt;
                    this.sendMessage();
                }
            });
        });

        // 导出模态框
        this.setupExportModal();
    }

    async loadUserInfo() {
        try {
            const token = localStorage.getItem('authToken');
            if (!token) {
                console.log('未找到JWT token');
                return;
            }

            const response = await fetch('/auth/me', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const result = await response.json();
                if (result.success && result.data) {
                    const usernameElement = document.getElementById('username');
                    if (usernameElement) {
                        usernameElement.textContent = result.data.username || '用户';
                    }
                }
            } else {
                // 如果获取用户信息失败，尝试从localStorage获取
                const username = localStorage.getItem('username');
                const usernameElement = document.getElementById('username');
                if (usernameElement && username) {
                    usernameElement.textContent = username;
                }
            }
        } catch (error) {
            console.error('加载用户信息失败:', error);
            // 降级到localStorage
            const username = localStorage.getItem('username');
            const usernameElement = document.getElementById('username');
            if (usernameElement && username) {
                usernameElement.textContent = username;
            }
        }
    }

    async loadChatHistory() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/chat/history`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.renderChatHistory(data.chats || []);
            }
        } catch (error) {
            console.error('加载聊天历史失败:', error);
        }
    }

    renderChatHistory(chats) {
        const chatHistory = document.getElementById('chatHistory');
        if (!chatHistory) return;

        chatHistory.innerHTML = '';
        
        chats.forEach(chat => {
            const chatItem = document.createElement('div');
            chatItem.className = 'chat-history-item';
            chatItem.innerHTML = `
                <div class="chat-title">${chat.title || '新对话'}</div>
                <div class="chat-time">${this.formatTime(chat.updatedAt)}</div>
            `;
            
            chatItem.addEventListener('click', () => this.loadChat(chat.id));
            chatHistory.appendChild(chatItem);
        });
    }

    startNewChat() {
        this.currentChatId = null;
        this.messages = [];
        this.clearChatMessages();
        this.addWelcomeMessage();
    }

    clearChat() {
        if (confirm('确定要清空当前对话吗？')) {
            this.messages = [];
            this.clearChatMessages();
            this.addWelcomeMessage();
        }
    }

    clearChatMessages() {
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
            chatMessages.innerHTML = '';
        }
    }

    addWelcomeMessage() {
        const welcomeMessage = `
            <div class="message assistant-message">
                <div class="message-avatar">
                    <i class="fas fa-robot"></i>
                </div>
                <div class="message-content">
                    <div class="message-text">
                        <p>👋 您好！我是您的AI营养助手，很高兴为您服务！</p>
                        <p>我可以帮助您：</p>
                        <ul>
                            <li>制定个性化的膳食计划</li>
                            <li>分析食物的营养成分</li>
                            <li>提供健康饮食建议</li>
                            <li>解答营养相关问题</li>
                            <li>追踪您的健康目标</li>
                        </ul>
                        <p>请告诉我您需要什么帮助？</p>
                    </div>
                    <div class="message-time">刚刚</div>
                </div>
            </div>
        `;
        
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
            chatMessages.innerHTML = welcomeMessage;
        }
    }

    async sendMessage() {
        const messageInput = document.getElementById('messageInput');
        const message = messageInput.value.trim();
        
        if (!message || this.isLoading) return;

        // 添加用户消息
        this.addMessage(message, 'user');
        messageInput.value = '';
        this.adjustTextareaHeight(messageInput);
        this.updateCharCount();
        this.updateSendButton();

        // 显示加载状态
        this.showLoading(true);

        try {
            // 发送到后端API
            const response = await this.sendToAPI(message);
            
            if (response.success) {
                // 添加AI回复
                this.addMessage(response.reply, 'assistant');
                
                // 更新聊天历史
                if (response.chatId) {
                    this.currentChatId = response.chatId;
                }
            } else {
                this.addErrorMessage('抱歉，我遇到了一些问题，请稍后重试。');
            }
        } catch (error) {
            console.error('发送消息失败:', error);
            this.addErrorMessage('网络错误，请检查连接后重试。');
        } finally {
            this.showLoading(false);
        }
    }

    async sendToAPI(message) {
        const response = await fetch(`${this.apiBaseUrl}/chat/send`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify({
                message: message,
                chatId: this.currentChatId
            })
        });

        if (response.ok) {
            return await response.json();
        } else {
            throw new Error('API请求失败');
        }
    }

    addMessage(content, type) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;
        
        const avatar = type === 'user' ? 'fas fa-user' : 'fas fa-robot';
        const avatarBg = type === 'user' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(59, 130, 246, 0.1)';
        const avatarColor = type === 'user' ? '#22c55e' : '#3b82f6';
        
        messageDiv.innerHTML = `
            <div class="message-avatar" style="background: ${avatarBg}; color: ${avatarColor};">
                <i class="${avatar}"></i>
            </div>
            <div class="message-content">
                <div class="message-text">
                    ${this.formatMessageContent(content)}
                </div>
                <div class="message-time">${this.formatTime(new Date())}</div>
            </div>
        `;

        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // 保存消息
        this.messages.push({
            type: type,
            content: content,
            timestamp: new Date()
        });
    }

    addErrorMessage(message) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;

        const errorDiv = document.createElement('div');
        errorDiv.className = 'message assistant-message';
        errorDiv.innerHTML = `
            <div class="message-avatar" style="background: rgba(239, 68, 68, 0.1); color: #ef4444;">
                <i class="fas fa-exclamation-triangle"></i>
            </div>
            <div class="message-content">
                <div class="message-text" style="background: rgba(239, 68, 68, 0.1); border-color: rgba(239, 68, 68, 0.3);">
                    <p>⚠️ ${message}</p>
                </div>
                <div class="message-time">${this.formatTime(new Date())}</div>
            </div>
        `;

        chatMessages.appendChild(errorDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    formatMessageContent(content) {
        // 简单的markdown格式化
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br>');
    }

    adjustTextareaHeight(textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }

    updateCharCount() {
        const messageInput = document.getElementById('messageInput');
        const charCount = document.getElementById('charCount');
        if (messageInput && charCount) {
            const count = messageInput.value.length;
            charCount.textContent = `${count}/2000`;
        }
    }

    updateSendButton() {
        const messageInput = document.getElementById('messageInput');
        const sendBtn = document.getElementById('sendBtn');
        if (messageInput && sendBtn) {
            const hasContent = messageInput.value.trim().length > 0;
            sendBtn.disabled = !hasContent || this.isLoading;
        }
    }

    showLoading(show) {
        this.isLoading = show;
        const loadingIndicator = document.getElementById('loadingIndicator');
        if (loadingIndicator) {
            loadingIndicator.style.display = show ? 'flex' : 'none';
        }
        this.updateSendButton();
    }

    formatTime(date) {
        if (typeof date === 'string') {
            date = new Date(date);
        }
        
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) { // 1分钟内
            return '刚刚';
        } else if (diff < 3600000) { // 1小时内
            return `${Math.floor(diff / 60000)}分钟前`;
        } else if (diff < 86400000) { // 1天内
            return `${Math.floor(diff / 3600000)}小时前`;
        } else {
            return date.toLocaleDateString('zh-CN');
        }
    }

    setupExportModal() {
        const exportModal = document.getElementById('exportModal');
        const closeExportModal = document.getElementById('closeExportModal');
        const cancelExport = document.getElementById('cancelExport');
        const confirmExport = document.getElementById('confirmExport');

        if (closeExportModal) {
            closeExportModal.addEventListener('click', () => this.hideExportModal());
        }

        if (cancelExport) {
            cancelExport.addEventListener('click', () => this.hideExportModal());
        }

        if (confirmExport) {
            confirmExport.addEventListener('click', () => this.exportChat());
        }

        // 点击模态框外部关闭
        window.addEventListener('click', (e) => {
            if (e.target === exportModal) {
                this.hideExportModal();
            }
        });
    }

    showExportModal() {
        const exportModal = document.getElementById('exportModal');
        if (exportModal) {
            exportModal.style.display = 'block';
        }
    }

    hideExportModal() {
        const exportModal = document.getElementById('exportModal');
        if (exportModal) {
            exportModal.style.display = 'none';
        }
    }

    async exportChat() {
        const format = document.querySelector('input[name="exportFormat"]:checked').value;
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/chat/export`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                },
                body: JSON.stringify({
                    chatId: this.currentChatId,
                    format: format,
                    messages: this.messages
                })
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `chat_export_${new Date().toISOString().split('T')[0]}.${format}`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
                
                this.hideExportModal();
                this.showMessage('导出成功！', 'success');
            } else {
                throw new Error('导出失败');
            }
        } catch (error) {
            console.error('导出失败:', error);
            this.showMessage('导出失败，请稍后重试', 'error');
        }
    }

    openProfilePage() {
        window.location.href = '/profile.html';
    }

    logout() {
        if (confirm('确定要退出登录吗？')) {
            localStorage.removeItem('authToken');
            localStorage.removeItem('username');
            window.location.href = '/index.html';
        }
    }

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

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    new ChatApp();
}); 