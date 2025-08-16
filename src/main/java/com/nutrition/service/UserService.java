package com.nutrition.service;

import com.nutrition.dto.LoginRequest;
import com.nutrition.dto.LoginResponse;
import com.nutrition.dto.RegisterRequest;
import com.nutrition.dto.ApiResponse;

public interface UserService {
    
    /**
     * 用户注册
     */
    ApiResponse<String> register(RegisterRequest request);
    
    /**
     * 用户登录
     */
    ApiResponse<LoginResponse> login(LoginRequest request);
    
    /**
     * 检查用户名是否已存在
     */
    boolean isUsernameExists(String username);
    
    /**
     * 检查邮箱是否已存在
     */
    boolean isEmailExists(String email);
    
    /**
     * 获取当前用户信息
     */
    ApiResponse<Object> getCurrentUserInfo();

    String getCurrentUsername();
}
