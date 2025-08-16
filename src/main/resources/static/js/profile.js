// 用户信息设置页面JavaScript
// 配置基础URL
const baseURL = '/api';

document.addEventListener('DOMContentLoaded', function() {
    const profileForm = document.getElementById('profileForm');
    
    // 页面加载时获取现有用户信息
    loadUserProfile();
    
    // 表单提交事件
    profileForm.addEventListener('submit', function(e) {
        e.preventDefault();
        saveUserProfile();
    });
});

// 加载用户信息
async function loadUserProfile() {
    try {
        const token = localStorage.getItem('authToken');
        if (!token) {
            showMessage('请先登录', 'error');
            return;
        }
        
        const response = await fetch(`${baseURL}/profile/current`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        const result = await response.json();
        
        if (result.success) {
            fillFormWithData(result.data);
        } else if (result.message === '用户信息不存在') {
            // 用户信息不存在，显示空白表单
            console.log('用户信息不存在，显示空白表单');
        } else {
            showMessage(result.message || '获取用户信息失败', 'error');
        }
        
    } catch (error) {
        console.error('加载用户信息失败:', error);
        showMessage('网络错误，请稍后重试', 'error');
    }
}

// 用现有数据填充表单
function fillFormWithData(data) {
    // 基本信息
    if (data.gender) {
        document.getElementById('gender').value = data.gender;
    }
    if (data.age) {
        document.getElementById('age').value = data.age;
    }
    if (data.height) {
        document.getElementById('height').value = data.height;
    }
    if (data.weight) {
        document.getElementById('weight').value = data.weight;
    }
    if (data.activityLevel) {
        document.getElementById('activityLevel').value = data.activityLevel;
    }
    if (data.coreDemand) {
        document.getElementById('coreDemand').value = data.coreDemand;
    }
    
    // 特殊人群
    if (data.specialPopulation && data.specialPopulation.length > 0) {
        data.specialPopulation.forEach(item => {
            const checkbox = document.querySelector(`input[name="specialPopulation"][value="${item}"]`);
            if (checkbox) {
                checkbox.checked = true;
            }
        });
    }
    
    // 过敏源
    if (data.allergies && data.allergies.length > 0) {
        data.allergies.forEach(item => {
            const checkbox = document.querySelector(`input[name="allergies"][value="${item}"]`);
            if (checkbox) {
                checkbox.checked = true;
            }
        });
    }
}

// 保存用户信息
async function saveUserProfile() {
    try {
        const token = localStorage.getItem('authToken');
        if (!token) {
            showMessage('请先登录', 'error');
            return;
        }
        
        // 收集表单数据
        const formData = collectFormData();
        
        // 验证必填字段
        if (!validateFormData(formData)) {
            return;
        }
        
        // 显示加载状态
        const submitBtn = document.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = '保存中...';
        submitBtn.disabled = true;
        
        const response = await fetch(`${baseURL}/profile/save`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage('用户信息保存成功！', 'success');
            // 延迟跳转
            setTimeout(() => {
                goBack();
            }, 1500);
        } else {
            showMessage(result.message || '保存失败', 'error');
        }
        
    } catch (error) {
        console.error('保存用户信息失败:', error);
        showMessage('网络错误，请稍后重试', 'error');
    } finally {
        // 恢复按钮状态
        const submitBtn = document.querySelector('button[type="submit"]');
        submitBtn.textContent = '保存信息';
        submitBtn.disabled = false;
    }
}

// 收集表单数据
function collectFormData() {
    const formData = {
        gender: document.getElementById('gender').value,
        age: parseInt(document.getElementById('age').value),
        height: parseFloat(document.getElementById('height').value),
        weight: parseFloat(document.getElementById('weight').value),
        activityLevel: document.getElementById('activityLevel').value,
        coreDemand: document.getElementById('coreDemand').value,
        specialPopulation: [],
        allergies: []
    };
    
    // 收集特殊人群信息
    const specialPopulationCheckboxes = document.querySelectorAll('input[name="specialPopulation"]:checked');
    specialPopulationCheckboxes.forEach(checkbox => {
        formData.specialPopulation.push(checkbox.value);
    });
    
    // 收集过敏源信息
    const allergiesCheckboxes = document.querySelectorAll('input[name="allergies"]:checked');
    allergiesCheckboxes.forEach(checkbox => {
        formData.allergies.push(checkbox.value);
    });
    
    return formData;
}

// 验证表单数据
function validateFormData(data) {
    if (!data.gender) {
        showMessage('请选择性别', 'error');
        return false;
    }
    
    if (!data.age || data.age < 1 || data.age > 150) {
        showMessage('请输入有效的年龄（1-150岁）', 'error');
        return false;
    }
    
    if (!data.height || data.height < 50 || data.height > 300) {
        showMessage('请输入有效的身高（50-300cm）', 'error');
        return false;
    }
    
    if (!data.weight || data.weight < 10 || data.weight > 500) {
        showMessage('请输入有效的体重（10-500kg）', 'error');
        return false;
    }
    
    if (!data.activityLevel) {
        showMessage('请选择活动水平', 'error');
        return false;
    }
    
    if (!data.coreDemand) {
        showMessage('请选择核心诉求', 'error');
        return false;
    }
    
    return true;
}

// 显示消息
function showMessage(message, type = 'info') {
    // 移除现有消息
    const existingMessage = document.querySelector('.message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // 创建新消息
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 6px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    
    // 根据类型设置背景色
    if (type === 'success') {
        messageDiv.style.backgroundColor = '#28a745';
    } else if (type === 'error') {
        messageDiv.style.backgroundColor = '#dc3545';
    } else {
        messageDiv.style.backgroundColor = '#007bff';
    }
    
    document.body.appendChild(messageDiv);
    
    // 3秒后自动移除
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 3000);
}

// 返回上一页
function goBack() {
    // 检查是否来自聊天页面
    if (document.referrer.includes('chat.html')) {
        window.history.back();
    } else {
        // 默认跳转到聊天页面
        window.location.href = 'chat.html';
    }
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
