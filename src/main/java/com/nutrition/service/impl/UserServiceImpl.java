package com.nutrition.service.impl;

import com.nutrition.common.BaseContext;
import com.nutrition.dto.LoginRequest;
import com.nutrition.dto.LoginResponse;
import com.nutrition.dto.RegisterRequest;
import com.nutrition.dto.ApiResponse;
import com.nutrition.dto.UserInfoResponse;
import com.nutrition.entity.User;
import com.nutrition.repository.UserRepository;
import com.nutrition.service.UserService;
import com.nutrition.util.JwtUtil;
import com.nutrition.util.PasswordUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class UserServiceImpl implements UserService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @Autowired
    private PasswordUtil passwordUtil;
    
    @Override
    public ApiResponse<String> register(RegisterRequest request) {
        try {
            // 检查用户名是否已存在
            if (isUsernameExists(request.getUsername())) {
                return ApiResponse.error("用户名已存在");
            }
            
            // 检查邮箱是否已存在
            if (isEmailExists(request.getEmail())) {
                return ApiResponse.error("邮箱已被注册");
            }
            
            // 创建新用户
            User user = new User();
            user.setUsername(request.getUsername());
            user.setEmail(request.getEmail());
            user.setPassword(passwordUtil.encode(request.getPassword()));
            user.setCreatedAt(LocalDateTime.now());
            user.setUpdatedAt(LocalDateTime.now());
            user.setIsActive(true);
            
            // 保存用户
            userRepository.save(user);
            
            return ApiResponse.success("注册成功");
            
        } catch (Exception e) {
            return ApiResponse.error("注册失败：" + e.getMessage());
        }
    }
    
    @Override
    public ApiResponse<LoginResponse> login(LoginRequest request) {
        try {
            // 查找用户（支持用户名或邮箱登录）
            Optional<User> userOpt = userRepository.findByUsernameOrEmail(request.getUsername(), request.getUsername());
            
            if (userOpt.isEmpty()) {
                return ApiResponse.error("用户名或密码错误");
            }
            
            User user = userOpt.get();
            
            // 检查用户是否激活
            if (!user.getIsActive()) {
                return ApiResponse.error("账户已被禁用");
            }
            
            // 验证密码
            if (!passwordUtil.matches(request.getPassword(), user.getPassword())) {
                return ApiResponse.error("用户名或密码错误");
            }
            
            // 更新最后登录时间
            user.setLastLogin(LocalDateTime.now());
            userRepository.save(user);
            
            // 生成JWT token
            String token = jwtUtil.generateToken(user.getUsername());
            
            // 创建登录响应
            LoginResponse loginResponse = new LoginResponse(token, user.getUsername(), user.getEmail());
            
            return ApiResponse.success("登录成功", loginResponse);
            
        } catch (Exception e) {
            return ApiResponse.error("登录失败：" + e.getMessage());
        }
    }
    
    @Override
    public boolean isUsernameExists(String username) {
        return userRepository.existsByUsername(username);
    }
    
    @Override
    public boolean isEmailExists(String email) {
        return userRepository.existsByEmail(email);
    }
    
    @Override
    public ApiResponse<Object> getCurrentUserInfo() {
        try {
            // 从ThreadLocal中获取当前用户ID
            Long currentUserId = BaseContext.getCurrentId();
            
            if (currentUserId == null) {
                return ApiResponse.error("用户未登录");
            }
            
            // 根据ID查找用户信息
            Optional<User> userOpt = userRepository.findById(currentUserId);
            if (userOpt.isEmpty()) {
                return ApiResponse.error("用户不存在");
            }
            
            User user = userOpt.get();
            
            // 创建用户信息响应（不包含敏感信息如密码）
            UserInfoResponse userInfo = new UserInfoResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getCreatedAt(),
                user.getLastLogin()
            );
            
            return ApiResponse.success("获取用户信息成功", userInfo);
            
        } catch (Exception e) {
            return ApiResponse.error("获取用户信息失败：" + e.getMessage());
        }
    }

    @Override
    public String getCurrentUsername() {
        Long currentUserId = BaseContext.getCurrentId();
        if (currentUserId == null) {
            return null;
        }
        Optional<User> userOpt = userRepository.findById(currentUserId);
        if (userOpt.isEmpty()) {
            return null;
        }
        User user = userOpt.get();
        return user.getUsername();
    }
}
