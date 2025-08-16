// 聊天页面功能
class ChatApp {
         constructor() {
         this.apiBaseUrl = '/api'; // 后端API基础URL
         this.currentChatId = null;
         this.messages = [];
         this.isLoading = false;
         this.isGenerating = false; // 新增：标记是否正在生成
         this.currentReader = null; // 新增：保存当前的流式读取器
         this.isImageRecognitionMode = false; // 新增：标记是否为图片识别模式
         this.initMarkdownRenderer(); // 新增：初始化Markdown渲染器
         this.init();
     }

    initMarkdownRenderer() {
        console.log('初始化Markdown渲染器');
        // 配置Markdown渲染器
        if (typeof marked !== 'undefined') {
            console.log('marked库可用，配置渲染器');
            
            // 检查marked版本和默认配置
            console.log('marked版本:', marked.version);
            console.log('marked默认配置:', marked.defaults);
            
            // 强制重新配置marked，确保表格支持
            try {
                // 先重置配置
                marked.use({});
                
                // 重新设置配置
                marked.setOptions({
                    highlight: function(code, lang) {
                        if (typeof hljs !== 'undefined' && lang && hljs.getLanguage(lang)) {
                            try {
                                return hljs.highlight(code, { language: lang }).value;
                            } catch (err) {
                                console.warn('代码高亮失败:', err);
                            }
                        }
                        if (typeof hljs !== 'undefined') {
                            return hljs.highlightAuto(code).value;
                        }
                        return code;
                    },
                    breaks: true, // 支持换行
                    gfm: true, // GitHub风格Markdown
                    sanitize: false, // 允许HTML标签
                    smartLists: true,
                    smartypants: true,
                    tables: true, // 启用表格支持
                    headerIds: false, // 禁用标题ID
                    mangle: false // 禁用名称混淆
                });
                
                // 验证配置是否生效
                console.log('配置后的marked设置:', marked.defaults);
                console.log('表格支持状态:', marked.defaults.tables);
                console.log('GFM支持状态:', marked.defaults.gfm);
                
                // 测试表格渲染
                const testTable = "| 列1 | 列2 |\n|-----|-----|\n| 数据1 | 数据2 |";
                const testResult = marked.parse(testTable);
                console.log('表格测试结果:', testResult);
                console.log('是否包含table标签:', testResult.includes('<table'));
                
                console.log('Markdown渲染器配置完成');
            } catch (error) {
                console.error('配置marked时出错:', error);
            }
        } else {
            console.warn('marked库不可用，将使用备用格式化');
        }
    }

    init() {
        console.log('初始化ChatApp');
        this.checkAuth();
        this.setupEventListeners();
        this.loadUserInfo();
        // 暂时注释掉loadChatHistory，避免影响消息显示
        // this.loadChatHistory();
        
        // 检查并确保欢迎消息显示
        setTimeout(() => {
            console.log('检查欢迎消息');
            const chatMessages = document.getElementById('chatMessages');
            if (chatMessages) {
                console.log('聊天区域当前消息数量:', chatMessages.children.length);
                if (chatMessages.children.length === 0) {
                    console.log('聊天区域为空，添加欢迎消息');
                    this.addWelcomeMessage();
                } else {
                    console.log('聊天区域已有内容，保持现有内容');
                }
            } else {
                console.error('找不到chatMessages元素');
            }
        }, 100);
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
             sendBtn.addEventListener('click', () => {
                 if (this.isGenerating) {
                     this.stopGeneration();
                 } else if (this.isImageRecognitionMode) {
                     this.recognizeImage();
                 } else {
                     this.sendMessage();
                 }
             });
             messageInput.addEventListener('keydown', (e) => {
                 if (e.key === 'Enter' && !e.shiftKey) {
                     e.preventDefault();
                     if (this.isGenerating) {
                         this.stopGeneration();
                     } else if (this.isImageRecognitionMode) {
                         this.recognizeImage();
                     } else {
                         this.sendMessage();
                     }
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
                 const type = btn.getAttribute('data-type');
                 const prompt = btn.getAttribute('data-prompt');
                 
                 if (type === 'upload') {
                     // 食物识别模式
                     this.setImageRecognitionMode(true);
                 } else if (type === 'guide' && prompt) {
                     // 指南类按钮，在对话窗口前生成@[内容]
                     this.addGuidePrompt(prompt);
                 }
             });
         });

                 // 导出模态框
         this.setupExportModal();
         
         // 初始化时隐藏上传按钮
         this.setImageRecognitionMode(false);
    }

    async loadUserInfo() {
        try {
            const token = localStorage.getItem('authToken');
            if (!token) {
                console.log('未找到JWT token');
                return;
            }

            const response = await fetch('${this.apiBaseUrl}/auth/me', {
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
        console.log('clearChatMessages被调用');
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
            console.log('清空聊天消息区域，当前消息数量:', chatMessages.children.length);
            chatMessages.innerHTML = '';
        }
    }

    addWelcomeMessage() {
        console.log('添加欢迎消息');
        
                 const welcomeMessage = `
             <div style="width: 100%; margin-bottom: 20px; display: flex; gap: 16px; justify-content: flex-start;">
                 <div style="max-width: 100%; width: 100%; margin-left: 20px;">
                     <div style="color: #1e293b; padding: 8px 0; line-height: 1.6; font-size: 1.1rem;" class="markdown-content">
                         <p>👋 您好！我是您的AI营养助手，很高兴为您服务！</p>
                         <p>我可以帮助您：</p>
                         <ul>
                             <li>制定个性化的膳食指南</li>
                             <li>根据食材推荐营养搭配</li>
                             <li>制定科学均衡的营养计划</li>
                             <li>提供营养知识和健康建议</li>
                             <li>解答营养健康相关问题</li>
                         </ul>
                         
                         <h3>示例营养分析表格：</h3>
                         <table>
                             <thead>
                                 <tr>
                                     <th>分析项目</th>
                                     <th>评估结果</th>
                                 </tr>
                             </thead>
                             <tbody>
                                 <tr>
                                     <td>总热量水平</td>
                                     <td>低</td>
                                 </tr>
                                 <tr>
                                     <td>碳水化合物占比</td>
                                     <td>80%</td>
                                 </tr>
                                 <tr>
                                     <td>蛋白质占比</td>
                                     <td>10%</td>
                                 </tr>
                                 <tr>
                                     <td>脂肪占比</td>
                                     <td>1%</td>
                                 </tr>
                                 <tr>
                                     <td>营养均衡性</td>
                                     <td>一般</td>
                                 </tr>
                             </tbody>
                         </table>
                         
                         <p>请告诉我您的营养需求或健康目标？</p>
                     </div>
                     <div style="text-align: left; margin-top: 8px; font-size: 0.8rem; color: #64748b;">刚刚</div>
                 </div>
             </div>
         `;
        
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
            // 不要清空现有内容，而是追加欢迎消息
            if (chatMessages.children.length === 0) {
                chatMessages.innerHTML = welcomeMessage;
                console.log('欢迎消息已添加到DOM（清空后添加）');
            } else {
                console.log('聊天区域已有内容，不重复添加欢迎消息');
            }
        } else {
            console.error('找不到chatMessages元素');
        }
    }

    async sendMessage() {
        const messageInput = document.getElementById('messageInput');
        const message = messageInput.value.trim();
        
        if (!message || this.isLoading) return;

        // 添加用户消息到界面
        this.addMessage(message, 'user');
        
        // 清空输入框
        messageInput.value = '';
        this.adjustTextareaHeight(messageInput);
        this.updateCharCount();
        this.updateSendButton();

                 // 设置生成状态
         this.setGeneratingState(true);
 
         try {
                      // 调用营养膳食生成接口
         await this.generateNutritionGuide(message);
         } catch (error) {
                      console.error('营养膳食生成失败:', error);
         this.addErrorMessage('营养膳食生成失败，请稍后重试。');
         } finally {
             this.setGeneratingState(false);
         }
    }

         async generateNutritionGuide(query) {
         const token = localStorage.getItem('authToken');
         if (!token) {
             throw new Error('用户未登录');
         }
 
         console.log('开始生成营养膳食指南，查询:', query);

        // 创建AI回复的消息容器
        const aiMessageDiv = this.createAIMessageContainer();
        
        try {
                     // 调用营养膳食生成接口
         const response = await fetch(`${this.apiBaseUrl}/chat/nutrition?query=${encodeURIComponent(query)}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'text/event-stream'
                }
            });

            console.log('API响应状态:', response.status, response.statusText);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

                         // 处理流式响应
             const reader = response.body.getReader();
             this.currentReader = reader; // 保存读取器引用
             const decoder = new TextDecoder();
             let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                
                if (done) {
                    console.log('流式响应结束');
                    break;
                }
                
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                    console.log('收到行:', line);
                    console.log('行长度:', line.length);
                    console.log('行是否以data:开头:', line.startsWith('data:'));
                    console.log('行是否以 data:开头:', line.startsWith(' data:'));
                    console.log('行是否以data开头:', line.startsWith('data'));
                    
                                         // 尝试多种匹配方式
                     let data = null;
                     if (line.startsWith('data: ')) {
                         data = line.slice(6);
                         console.log('方式1匹配成功，解析数据:', data);
                     } else if (line.startsWith(' data: ')) {
                         data = line.slice(7);
                         console.log('方式2匹配成功，解析数据:', data);
                     } else if (line.startsWith('data:')) {
                         data = line.slice(5);
                         console.log('方式3匹配成功，解析数据:', data);
                     } else if (line.includes('data:')) {
                         const dataIndex = line.indexOf('data:');
                         data = line.slice(dataIndex + 5).trim();
                         console.log('方式4匹配成功，解析数据:', data);
                     }
                     
                     // 如果data为空字符串，跳过
                     if (data === '') {
                         console.log('data为空字符串，跳过此行');
                         continue;
                     }
                    
                    if (data) {
                        console.log('最终解析的数据:', data);
                        
                        if (data === '[DONE]') {
                            console.log('流式响应结束标记');
                            return;
                        }
                        
                                                 try {
                             const parsedData = JSON.parse(data);
                             console.log('解析后的事件:', parsedData.event);
                             
                                          if (parsedData.event === 'workflow_started') {
                 // 工作流开始阶段
                 console.log('工作流开始');
                 this.updateAIMessage(aiMessageDiv, '正在为您生成营养膳食指南，请稍候...');
                             } else if (parsedData.event === 'text_chunk') {
                                 // 流式文本块，需要追加显示
                                 console.log('收到文本块:', parsedData.data?.text);
                                 const chunkText = parsedData.data?.text || '';
                                 if (chunkText) {
                                     this.appendToAIMessage(aiMessageDiv, chunkText);
                                 }
                             } else if (parsedData.event === 'workflow_finished') {
                                 // 工作流完成阶段，停止流式输出并保存完整消息
                                 console.log('工作流完成，停止流式输出');
                                 
                                 // 保存完整的AI消息到历史记录
                                 if (aiMessageDiv && aiMessageDiv.accumulatedText) {
                                     this.messages.push({
                                         type: 'assistant',
                                         content: aiMessageDiv.accumulatedText,
                                         timestamp: new Date()
                                     });
                                     console.log('完整的AI消息已保存到历史记录:', aiMessageDiv.accumulatedText);
                                 }
                                 
                                 return;
                             }
                         } catch (e) {
                             console.warn('解析流式数据失败:', e, '原始数据:', data);
                         }
                    } else {
                        console.log('未找到data字段，跳过此行');
                    }
                }
            }
                 } catch (error) {
             console.error('营养膳食生成请求失败:', error);
             this.updateAIMessage(aiMessageDiv, '抱歉，营养膳食生成失败，请稍后重试。');
             // 清理状态
             this.currentReader = null;
             throw error;
         } finally {
             // 确保清理状态
             this.currentReader = null;
         }
    }

    createAIMessageContainer() {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return null;

        const messageDiv = document.createElement('div');
        messageDiv.style.cssText = `
            width: 100%;
            margin-bottom: 20px;
            display: flex;
            gap: 16px;
            justify-content: flex-start;
        `;
        
        messageDiv.innerHTML = `
            <div style="max-width: 75%; width: 75%; margin-left: 20px; margin-right: 20px;">
                <div style="color: #1e293b; padding: 8px 0; line-height: 1.6; font-size: 1.1rem;" class="markdown-content">
                    <div style="display: flex; gap: 4px; align-items: center;">
                        <span style="width: 8px; height: 8px; background: #3b82f6; border-radius: 50%; animation: typingDot 1.4s infinite ease-in-out;"></span>
                        <span style="width: 8px; height: 8px; background: #3b82f6; border-radius: 50%; animation: typingDot 1.4s infinite ease-in-out; animation-delay: -0.16s;"></span>
                        <span style="width: 8px; height: 8px; background: #3b82f6; border-radius: 50%; animation: typingDot 1.4s infinite ease-in-out; animation-delay: -0.32s;"></span>
                    </div>
                </div>
                <div style="text-align: left; margin-top: 8px; font-size: 0.8rem; color: #64748b;">${this.formatTime(new Date())}</div>
            </div>
        `;

        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        return messageDiv;
    }

         updateAIMessage(messageDiv, content) {
         if (!messageDiv) {
             console.warn('updateAIMessage: messageDiv为空');
             return;
         }
         
         console.log('更新AI消息:', content);
         
         // 找到消息内容容器（第一个div下的第一个div）
         const messageContent = messageDiv.querySelector('div > div:first-child');
         if (messageContent) {
             messageContent.innerHTML = this.formatMessageContent(content);
             console.log('AI消息已更新到DOM');
             
             // 如果是最终答案，保存到消息历史
             if (content && content !== '正在为您生成营养膳食指南，请稍候...') {
                 // 检查是否已经保存过这条消息
                 const lastMessage = this.messages[this.messages.length - 1];
                 if (!lastMessage || lastMessage.content !== content) {
                     this.messages.push({
                         type: 'assistant',
                         content: content,
                         timestamp: new Date()
                     });
                     console.log('AI消息已保存到历史记录');
                 }
             }
         } else {
             console.warn('updateAIMessage: 找不到消息内容元素，尝试其他选择器');
             // 尝试其他选择器
             const alternativeContent = messageDiv.querySelector('div[style*="color: #1e293b"]');
             if (alternativeContent) {
                 alternativeContent.innerHTML = this.formatMessageContent(content);
                 console.log('AI消息已通过替代选择器更新到DOM');
             } else {
                 console.error('updateAIMessage: 所有选择器都找不到消息内容元素');
             }
         }
         
         // 滚动到底部
         const chatMessages = document.getElementById('chatMessages');
         if (chatMessages) {
             chatMessages.scrollTop = chatMessages.scrollHeight;
         }
     }

     appendToAIMessage(messageDiv, chunkText) {
         if (!messageDiv) {
             console.warn('appendToAIMessage: messageDiv为空');
             return;
         }
         
         console.log('追加文本块到AI消息:', chunkText);
         
         // 为消息div添加累积文本属性（如果不存在）
         if (!messageDiv.accumulatedText) {
             messageDiv.accumulatedText = '';
         }
         
         // 累积纯文本内容（用于保存到历史记录）
         messageDiv.accumulatedText += chunkText;
         
         // 找到消息内容容器（第一个div下的第一个div）
         const messageContent = messageDiv.querySelector('div > div:first-child');
         if (messageContent) {
             // 如果是第一次追加，先清空加载动画
             if (messageContent.innerHTML.includes('typingDot')) {
                 messageContent.innerHTML = '';
             }
             
             // 流式渲染：智能处理<think>标签，在流式输出过程中就能渲染
             const renderedContent = this.streamRenderContent(messageDiv.accumulatedText);
             messageContent.innerHTML = renderedContent;
             
             console.log('文本块已流式渲染到DOM，包含实时深度思考标签处理');
             
             // 滚动到底部
             const chatMessages = document.getElementById('chatMessages');
             if (chatMessages) {
                 chatMessages.scrollTop = chatMessages.scrollHeight;
             }
         } else {
             console.warn('appendToAIMessage: 找不到消息内容元素，尝试其他选择器');
             // 尝试其他选择器
             const alternativeContent = messageDiv.querySelector('div[style*="color: #1e293b"]');
             if (alternativeContent) {
                 // 如果是第一次追加，先清空加载动画
                 if (alternativeContent.innerHTML.includes('typingDot')) {
                     alternativeContent.innerHTML = '';
                 }
                 
                 // 流式渲染：智能处理<think>标签，在流式输出过程中就能渲染
                 const renderedContent = this.streamRenderContent(messageDiv.accumulatedText);
                 alternativeContent.innerHTML = renderedContent;
                 
                 console.log('文本块已通过替代选择器流式渲染到DOM，包含实时深度思考标签处理');
                 
                 // 滚动到底部
                 const chatMessages = document.getElementById('chatMessages');
                 if (chatMessages) {
                     chatMessages.scrollTop = chatMessages.scrollHeight;
                 }
             } else {
                 console.error('appendToAIMessage: 所有选择器都找不到消息内容元素');
             }
         }
     }

    addMessage(content, type) {
        console.log('添加消息:', type, content);
        
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) {
            console.error('找不到chatMessages元素');
            return;
        }

        console.log('添加消息前，聊天区域消息数量:', chatMessages.children.length);

        const messageDiv = document.createElement('div');
        messageDiv.style.cssText = `
            width: 100%;
            margin-bottom: 20px;
            display: flex;
            gap: 16px;
        `;
        
        if (type === 'user') {
            // 用户消息：显示在右侧，有头像
            messageDiv.style.justifyContent = 'flex-end';
            messageDiv.innerHTML = `
                <div style="display: flex; align-items: flex-start; gap: 12px; max-width: 80%;">
                    <div style="flex: 1;">
                        <div style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); color: white; padding: 16px 20px; border-radius: 18px; text-align: left; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);">
                            ${this.formatMessageContent(content)}
                        </div>
                        <div style="text-align: right; margin-top: 8px; font-size: 0.8rem; color: #64748b;">${this.formatTime(new Date())}</div>
                    </div>
                    <div style="width: 40px; height: 40px; border-radius: 50%; background: rgba(34, 197, 94, 0.1); color: #22c55e; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; flex-shrink: 0;">
                        <i class="fas fa-user"></i>
                    </div>
                </div>
            `;
        } else {
            // AI消息：显示在左侧，无头像，无气泡样式
            messageDiv.style.justifyContent = 'flex-start';
                         messageDiv.innerHTML = `
                 <div style="max-width: 75%; width: 75%; margin-left: 20px; margin-right: 20px;">
                     <div style="color: #1e293b; padding: 8px 0; line-height: 1.6; font-size: 1.1rem;" class="markdown-content">
                         ${this.formatMessageContent(content)}
                     </div>
                     <div style="text-align: left; margin-top: 8px; font-size: 0.8rem; color: #64748b;">${this.formatTime(new Date())}</div>
                 </div>
             `;
        }

        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        console.log('消息已添加到DOM，当前消息数量:', chatMessages.children.length);
        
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
        errorDiv.style.cssText = `
            width: 100%;
            margin-bottom: 20px;
            display: flex;
            gap: 16px;
            justify-content: flex-start;
        `;
                 errorDiv.innerHTML = `
             <div style="max-width: 75%; width: 75%; margin-left: 20px; margin-right: 20px;">
                 <div style="color: #dc2626; padding: 8px 0; line-height: 1.6; font-size: 1.1rem;" class="markdown-content">
                     <p>⚠️ ${message}</p>
                 </div>
                 <div style="text-align: left; margin-top: 8px; font-size: 0.8rem; color: #64748b;">${this.formatTime(new Date())}</div>
             </div>
         `;

        chatMessages.appendChild(errorDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

         formatMessageContent(content) {
         console.log('开始格式化消息内容:', content);
         
         // 检查是否包含表格
         if (content.includes('|')) {
             console.log('检测到表格内容:', content);
         }
         
         // 首先处理<think>标签，将其替换为占位符
         let thinkBlocks = [];
         let thinkIndex = 0;
         
         // 提取<think>标签内容并保存
         content = content.replace(/<think>([\s\S]*?)<\/think>/g, (match, thinkContent) => {
             thinkBlocks.push(thinkContent);
             return `__THINK_BLOCK_${thinkIndex++}__`;
         });
         
         // 使用Markdown渲染器处理内容
         let formattedContent;
         if (typeof marked !== 'undefined') {
             try {
                 console.log('使用marked库解析Markdown');
                 console.log('marked配置:', marked.defaults);
                 
                                   // 强制确保表格支持已启用
                  console.log('检查表格支持状态...');
                  if (!marked.defaults.tables) {
                      console.warn('表格支持未启用，重新配置marked');
                      marked.setOptions({
                          gfm: true,
                          tables: true,
                          breaks: true,
                          sanitize: false
                      });
                  }
                  
                  // 如果还是不行，尝试使用marked.use强制启用
                  if (!marked.defaults.tables) {
                      console.warn('尝试使用marked.use强制启用表格支持');
                      try {
                          marked.use({ gfm: true, tables: true });
                      } catch (e) {
                          console.warn('marked.use失败:', e);
                      }
                  }
                 
                 formattedContent = marked.parse(content);
                 console.log('Markdown解析结果:', formattedContent);
                 
                 // 检查是否生成了表格HTML
                 if (formattedContent.includes('<table')) {
                     console.log('成功生成表格HTML');
                 } else {
                     console.warn('未生成表格HTML，可能表格解析失败');
                 }
             } catch (error) {
                 console.warn('Markdown解析失败，使用备用格式化:', error);
                 formattedContent = this.fallbackFormatting(content);
             }
         } else {
             console.log('marked库不可用，使用备用格式化');
             formattedContent = this.fallbackFormatting(content);
         }
         
         // 恢复<think>标签内容
         thinkBlocks.forEach((thinkContent, index) => {
             formattedContent = formattedContent.replace(
                 `__THINK_BLOCK_${index}__`,
                 `<div class="think-content">${this.formatThinkContent(thinkContent)}</div>`
             );
         });
         
         // 添加markdown-content类
         if (formattedContent && !formattedContent.includes('class="markdown-content"')) {
             formattedContent = `<div class="markdown-content">${formattedContent}</div>`;
         }
         
         console.log('最终格式化结果:', formattedContent);
         return formattedContent;
     }
     
     fallbackFormatting(content) {
         // 备用格式化方法，当Markdown渲染器不可用时使用
         return content
             .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
             .replace(/\*(.*?)\*/g, '<em>$1</em>')
             .replace(/`(.*?)`/g, '<code>$1</code>')
             .replace(/\n/g, '<br>');
     }
     
     formatThinkContent(content) {
         // 格式化思考内容，支持基本的Markdown
         return content
             .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
             .replace(/\*(.*?)\*/g, '<em>$1</em>')
             .replace(/\n/g, '<br>');
     }
     
             streamRenderContent(content) {
        // 智能流式渲染：在流式输出过程中就能渲染<think>标签和Markdown
        let renderedContent = content;
        
        // 处理完整的<think>标签（开始和结束标签都存在）
        renderedContent = renderedContent.replace(/<think>([\s\S]*?)<\/think>/g, (match, thinkContent) => {
            return `<div class="think-content">${this.formatThinkContent(thinkContent)}</div>`;
        });
        
        // 处理未完成的<think>标签（只有开始标签，没有结束标签）
        // 这种情况在流式输出中很常见
        const openThinkMatches = renderedContent.match(/<think>([^]*?)$/g);
        if (openThinkMatches) {
            openThinkMatches.forEach(match => {
                const thinkContent = match.replace('<think>', '');
                if (thinkContent) {
                    // 为未完成的<think>标签添加CSS类，表示正在思考中
                    const replacement = `<div class="think-content thinking">${this.formatThinkContent(thinkContent)}</div>`;
                    renderedContent = renderedContent.replace(match, replacement);
                } else {
                    // 只有<think>标签，还没有内容
                    const replacement = `<div class="think-content thinking"></div>`;
                    renderedContent = renderedContent.replace(match, replacement);
                }
            });
        }
        
        // 处理Markdown格式（流式渲染时使用简化版本）
        renderedContent = this.streamMarkdownFormatting(renderedContent);
        
        return renderedContent;
    }
    
    streamMarkdownFormatting(content) {
        // 流式渲染时的Markdown格式化，使用简化版本避免复杂的解析
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/^### (.*$)/gm, '<h3>$1</h3>')
            .replace(/^## (.*$)/gm, '<h2>$1</h2>')
            .replace(/^# (.*$)/gm, '<h1>$1</h1>')
            .replace(/^> (.*$)/gm, '<blockquote>$1</blockquote>')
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
             // 如果正在生成，按钮始终可用（用于停止）
             // 如果未生成，需要检查是否有内容和是否在加载中
             sendBtn.disabled = this.isGenerating ? false : (!hasContent || this.isLoading);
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
     
     setGeneratingState(generating) {
         this.isGenerating = generating;
         const sendBtn = document.getElementById('sendBtn');
         const sendIcon = document.getElementById('sendIcon');
         
         if (sendBtn && sendIcon) {
             if (generating) {
                 // 正在生成时，显示stop图标（正方形停止图标）
                 sendIcon.className = 'fas fa-stop';
                 sendBtn.title = '停止生成';
             } else {
                 // 未生成时，显示send图标
                 sendIcon.className = 'fas fa-paper-plane';
                 sendBtn.title = '发送消息';
             }
         }
         
         this.updateSendButton();
     }
     
     async stopGeneration() {
         if (!this.isGenerating || !this.currentReader) {
             return;
         }
         
         console.log('用户请求停止生成');
         
         try {
             // 关闭流式读取器
             await this.currentReader.cancel();
             this.currentReader = null;
             
             // 调用后端stop接口
             await this.callStopAPI();
             
             // 重置生成状态
             this.setGeneratingState(false);
             
             // 显示停止消息
             this.addErrorMessage('生成已停止');
             
         } catch (error) {
             console.error('停止生成失败:', error);
             this.addErrorMessage('停止生成失败，请稍后重试');
         }
     }
     
     async callStopAPI() {
         try {
             const token = localStorage.getItem('authToken');
             if (!token) {
                 throw new Error('用户未登录');
             }
             
             const response = await fetch(`${this.apiBaseUrl}/chat/stop`, {
                 method: 'POST',
                 headers: {
                     'Authorization': `Bearer ${token}`,
                     'Content-Type': 'application/json'
                 }
             });
             
             if (response.ok) {
                 console.log('成功调用stop接口');
             } else {
                 console.warn('stop接口调用失败:', response.status);
             }
         } catch (error) {
             console.error('调用stop接口失败:', error);
         }
     }
     
     // 添加指南提示到用户输入框
     addGuidePrompt(prompt) {
         const messageInput = document.getElementById('messageInput');
         if (!messageInput) return;
         
         // 在输入框内容前面添加@[内容]
         const currentValue = messageInput.value;
         const guideText = `@[${prompt}] `;
         
         if (currentValue.trim() === '') {
             // 如果输入框为空，直接设置
             messageInput.value = guideText;
         } else {
             // 如果输入框有内容，在前面添加
             messageInput.value = guideText + currentValue;
         }
         
         // 调整输入框高度
         this.adjustTextareaHeight(messageInput);
         this.updateCharCount();
         this.updateSendButton();
         
         // 聚焦到输入框
         messageInput.focus();
     }
     
     // 设置图片识别模式
     setImageRecognitionMode(enabled) {
         this.isImageRecognitionMode = enabled;
         const sendBtn = document.getElementById('sendBtn');
         const messageInput = document.getElementById('messageInput');
         const attachBtn = document.getElementById('attachBtn');
         
         if (enabled) {
             // 图片识别模式：显示上传按钮，send按钮绑定图片识别
             if (attachBtn) {
                 attachBtn.style.display = 'flex';
                 attachBtn.onclick = () => this.triggerFileUpload();
             }
             if (sendBtn) {
                 sendBtn.title = '识别图片';
             }
             if (messageInput) {
                 messageInput.placeholder = '点击上传按钮选择图片进行识别...';
                 messageInput.disabled = true;
             }
             
             // 添加取消食物识别模式的按钮
             this.addCancelImageModeButton();
         } else {
             // 普通模式：隐藏上传按钮，send按钮绑定发送消息
             if (attachBtn) {
                 attachBtn.style.display = 'none';
                 attachBtn.onclick = null;
             }
             if (sendBtn) {
                 sendBtn.title = '发送消息';
             }
             if (messageInput) {
                 messageInput.placeholder = '输入您的问题或需求...';
                 messageInput.disabled = false;
             }
             
             // 移除取消按钮
             this.removeCancelImageModeButton();
         }
     }
     
     // 添加取消食物识别模式的按钮
     addCancelImageModeButton() {
         // 先移除已存在的取消按钮
         this.removeCancelImageModeButton();
         
         const quickActions = document.querySelector('.quick-actions');
         if (!quickActions) return;
         
         const cancelBtn = document.createElement('button');
         cancelBtn.className = 'cancel-image-mode-btn';
         cancelBtn.style.cssText = `
             background: #fef2f2;
             border: 1px solid #fecaca;
             color: #dc2626;
             padding: 8px 16px;
             border-radius: 6px;
             cursor: pointer;
             font-size: 14px;
             display: flex;
             align-items: center;
             gap: 6px;
             transition: all 0.2s;
         `;
         
         cancelBtn.innerHTML = `
             <i class="fas fa-times"></i>
             退出食物识别
         `;
         
         cancelBtn.addEventListener('click', () => {
             this.setImageRecognitionMode(false);
         });
         
         // 添加到快速操作按钮区域
         quickActions.appendChild(cancelBtn);
     }
     
     // 移除取消食物识别模式的按钮
     removeCancelImageModeButton() {
         const cancelBtn = document.querySelector('.cancel-image-mode-btn');
         if (cancelBtn) {
             cancelBtn.remove();
         }
     }
     
     // 创建图片上传的FormData
     createImageFormData(file) {
         const formData = new FormData();
         formData.append('image', file);
         return formData;
     }
     
     // 触发文件上传
     triggerFileUpload() {
         const fileInput = document.createElement('input');
         fileInput.type = 'file';
         fileInput.accept = 'image/*';
         fileInput.style.display = 'none';
         
         fileInput.addEventListener('change', (e) => {
             const file = e.target.files[0];
             if (file) {
                 this.uploadImage(file);
             }
         });
         
         document.body.appendChild(fileInput);
         fileInput.click();
         document.body.removeChild(fileInput);
     }
     
     // 上传图片并开始识别
     async uploadImage(file) {
         try {
             // 显示上传状态
             this.addMessage(`正在上传图片: ${file.name}`, 'user');
             
             // 直接开始图片识别（上传和识别是同一个接口）
             await this.generateImageRecognition(file);
             
         } catch (error) {
             console.error('图片识别失败:', error);
             this.addErrorMessage('图片识别失败，请稍后重试');
         }
     }
     
     // 图片识别方法
     async recognizeImage() {
         // 在食物识别模式下，send按钮用于触发图片上传
         console.log('开始图片识别');
         
         // 直接触发文件上传
         this.triggerFileUpload();
     }
     
     // 图片识别生成方法
     async generateImageRecognition(file) {
         const token = localStorage.getItem('authToken');
         if (!token) {
             throw new Error('用户未登录');
         }
         
         console.log('开始图片识别生成，文件:', file.name);
         
         // 创建AI回复的消息容器
         const aiMessageDiv = this.createAIMessageContainer();
         
         try {
             // 设置生成状态
             this.setGeneratingState(true);
             
             // 调用图片识别接口（上传后直接开始识别，流式返回）
             const response = await fetch(`${this.apiBaseUrl}/chat/upload`, {
                 method: 'POST',
                 headers: {
                     'Authorization': `Bearer ${token}`,
                     'Accept': 'text/event-stream'
                 },
                 body: this.createImageFormData(file)
             });
             
             console.log('图片识别API响应状态:', response.status, response.statusText);
             
             if (!response.ok) {
                 throw new Error(`HTTP ${response.status}: ${response.statusText}`);
             }
             
             // 处理流式响应
             const reader = response.body.getReader();
             this.currentReader = reader; // 保存读取器引用
             const decoder = new TextDecoder();
             let buffer = '';
             
             while (true) {
                 const { done, value } = await reader.read();
                 
                 if (done) {
                     console.log('图片识别流式响应结束');
                     break;
                 }
                 
                 buffer += decoder.decode(value, { stream: true });
                 const lines = buffer.split('\n');
                 buffer = lines.pop() || '';
                 
                 for (const line of lines) {
                     console.log('收到图片识别行:', line);
                     
                     // 尝试多种匹配方式
                     let data = null;
                     if (line.startsWith('data: ')) {
                         data = line.slice(6);
                     } else if (line.startsWith(' data: ')) {
                         data = line.slice(7);
                     } else if (line.startsWith('data:')) {
                         data = line.slice(5);
                     } else if (line.includes('data:')) {
                         const dataIndex = line.indexOf('data:');
                         data = line.slice(dataIndex + 5).trim();
                     }
                     
                     // 如果data为空字符串，跳过
                     if (data === '') {
                         continue;
                     }
                     
                     if (data) {
                         if (data === '[DONE]') {
                             console.log('图片识别流式响应结束标记');
                             return;
                         }
                         
                         try {
                             const parsedData = JSON.parse(data);
                             console.log('解析后的图片识别事件:', parsedData.event);
                             
                             if (parsedData.event === 'workflow_started') {
                                 // 工作流开始阶段
                                 console.log('图片识别工作流开始');
                                 this.updateAIMessage(aiMessageDiv, '正在识别图片，请稍候...');
                             } else if (parsedData.event === 'text_chunk') {
                                 // 流式文本块，需要追加显示
                                 console.log('收到图片识别文本块:', parsedData.data?.text);
                                 const chunkText = parsedData.data?.text || '';
                                 if (chunkText) {
                                     this.appendToAIMessage(aiMessageDiv, chunkText);
                                 }
                             } else if (parsedData.event === 'workflow_finished') {
                                 // 工作流完成阶段，停止流式输出并保存完整消息
                                 console.log('图片识别工作流完成，停止流式输出');
                                 
                                 // 保存完整的AI消息到历史记录
                                 if (aiMessageDiv && aiMessageDiv.accumulatedText) {
                                     this.messages.push({
                                         type: 'assistant',
                                         content: aiMessageDiv.accumulatedText,
                                         timestamp: new Date()
                                     });
                                     console.log('完整的图片识别AI消息已保存到历史记录:', aiMessageDiv.accumulatedText);
                                 }
                                 
                                 return;
                             }
                         } catch (e) {
                             console.warn('解析图片识别流式数据失败:', e, '原始数据:', data);
                         }
                     }
                 }
             }
             
         } catch (error) {
             console.error('图片识别请求失败:', error);
             this.updateAIMessage(aiMessageDiv, '抱歉，图片识别失败，请稍后重试。');
             throw error;
         } finally {
             // 确保清理状态
             this.currentReader = null;
             this.setGeneratingState(false);
             
             // 退出图片识别模式
             this.setImageRecognitionMode(false);
         }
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
    console.log('DOM加载完成，开始初始化ChatApp');
    setTimeout(() => {
        console.log('延迟初始化ChatApp');
        new ChatApp();
    }, 100);
}); 