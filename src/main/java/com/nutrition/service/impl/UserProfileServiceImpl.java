package com.nutrition.service.impl;

import com.nutrition.common.BaseContext;
import com.nutrition.dto.UserProfileRequest;
import com.nutrition.dto.UserProfileResponse;
import com.nutrition.dto.ApiResponse;
import com.nutrition.entity.UserProfile;
import com.nutrition.repository.UserProfileRepository;
import com.nutrition.service.UserProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class UserProfileServiceImpl implements UserProfileService {
    
    @Autowired
    private UserProfileRepository userProfileRepository;
    
    @Override
    public ApiResponse<UserProfileResponse> saveOrUpdateProfile(UserProfileRequest request) {
        try {
            // 获取当前用户ID
            Long currentUserId = BaseContext.getCurrentId();
            if (currentUserId == null) {
                return ApiResponse.error("用户未登录");
            }
            
            // 检查是否已有用户信息
            Optional<UserProfile> existingProfile = userProfileRepository.findByUserId(currentUserId);
            
            UserProfile userProfile;
            if (existingProfile.isPresent()) {
                // 更新现有信息
                userProfile = existingProfile.get();
                userProfile.setUpdatedAt(LocalDateTime.now());
            } else {
                // 创建新信息
                userProfile = new UserProfile();
                userProfile.setUserId(currentUserId);
                userProfile.setCreatedAt(LocalDateTime.now());
                userProfile.setUpdatedAt(LocalDateTime.now());
            }
            
            // 设置基本信息
            userProfile.setGender(request.getGender());
            userProfile.setAge(request.getAge());
            userProfile.setHeight(request.getHeight());
            userProfile.setWeight(request.getWeight());
            userProfile.setActivityLevel(request.getActivityLevel());
            userProfile.setCoreDemand(request.getCoreDemand());
            
            // 设置特殊人群信息
            userProfile.setSpecialPopulation(request.getSpecialPopulation());
            
            // 设置过敏源信息
            userProfile.setAllergies(request.getAllergies());
            
            // 保存到数据库
            userProfile = userProfileRepository.save(userProfile);
            
            // 转换为响应对象
            UserProfileResponse response = convertToResponse(userProfile);
            
            return ApiResponse.success("用户信息保存成功", response);
            
        } catch (Exception e) {
            return ApiResponse.error("保存用户信息失败：" + e.getMessage());
        }
    }
    
    @Override
    public ApiResponse<UserProfileResponse> getCurrentUserProfile() {
        try {
            // 获取当前用户ID
            Long currentUserId = BaseContext.getCurrentId();
            if (currentUserId == null) {
                return ApiResponse.error("用户未登录");
            }
            
            return getUserProfileByUserId(currentUserId);
            
        } catch (Exception e) {
            return ApiResponse.error("获取用户信息失败：" + e.getMessage());
        }
    }
    
    @Override
    public ApiResponse<UserProfileResponse> getUserProfileByUserId(Long userId) {
        try {
            Optional<UserProfile> userProfileOpt = userProfileRepository.findByUserId(userId);
            
            if (userProfileOpt.isEmpty()) {
                return ApiResponse.error("用户信息不存在");
            }
            
            UserProfile userProfile = userProfileOpt.get();
            UserProfileResponse response = convertToResponse(userProfile);
            
            return ApiResponse.success("获取用户信息成功", response);
            
        } catch (Exception e) {
            return ApiResponse.error("获取用户信息失败：" + e.getMessage());
        }
    }
    
    /**
     * 将实体对象转换为响应对象
     */
    private UserProfileResponse convertToResponse(UserProfile userProfile) {
        return new UserProfileResponse(
            userProfile.getId(),
            userProfile.getUserId(),
            userProfile.getGender(),
            userProfile.getAge(),
            userProfile.getHeight(),
            userProfile.getWeight(),
            userProfile.getActivityLevel(),
            userProfile.getSpecialPopulation(),
            userProfile.getAllergies(),
            userProfile.getCoreDemand(),
            userProfile.getCreatedAt(),
            userProfile.getUpdatedAt()
        );
    }
}
