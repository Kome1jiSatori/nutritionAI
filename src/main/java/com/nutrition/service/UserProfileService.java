package com.nutrition.service;

import com.nutrition.dto.UserProfileRequest;
import com.nutrition.dto.UserProfileResponse;
import com.nutrition.dto.ApiResponse;

public interface UserProfileService {
    
    /**
     * 保存或更新用户信息
     */
    ApiResponse<UserProfileResponse> saveOrUpdateProfile(UserProfileRequest request);
    
    /**
     * 获取当前用户信息
     */
    ApiResponse<UserProfileResponse> getCurrentUserProfile();
    
    /**
     * 根据用户ID获取用户信息
     */
    ApiResponse<UserProfileResponse> getUserProfileByUserId(Long userId);
}
