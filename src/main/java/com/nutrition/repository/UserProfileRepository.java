package com.nutrition.repository;

import com.nutrition.entity.UserProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserProfileRepository extends JpaRepository<UserProfile, Long> {
    
    /**
     * 根据用户ID查找用户信息
     */
    Optional<UserProfile> findByUserId(Long userId);
    
    /**
     * 检查用户是否已有信息
     */
    boolean existsByUserId(Long userId);
}
