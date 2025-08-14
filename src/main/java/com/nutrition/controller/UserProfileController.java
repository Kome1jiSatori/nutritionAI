package com.nutrition.controller;

import com.nutrition.dto.UserProfileRequest;
import com.nutrition.dto.ApiResponse;
import com.nutrition.service.UserProfileService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/profile")
@CrossOrigin(origins = "*")
public class UserProfileController {
    
    @Autowired
    private UserProfileService userProfileService;
    
    /**
     * 保存或更新用户信息
     */
    @PostMapping("/save")
    public ResponseEntity<ApiResponse> saveProfile(@Valid @RequestBody UserProfileRequest request) {
        ApiResponse response = userProfileService.saveOrUpdateProfile(request);
        
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    /**
     * 获取当前用户信息
     */
    @GetMapping("/current")
    public ResponseEntity<ApiResponse> getCurrentProfile() {
        ApiResponse response = userProfileService.getCurrentUserProfile();
        
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }
}
