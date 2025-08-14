-- 创建数据库
CREATE DATABASE IF NOT EXISTS nutrition_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE nutrition_db;

-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    last_login DATETIME,
    is_active BOOLEAN DEFAULT TRUE,
    INDEX idx_username (username),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建用户信息表
CREATE TABLE IF NOT EXISTS user_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    gender ENUM('MALE', 'FEMALE', 'OTHER') NOT NULL,
    age INT NOT NULL,
    height DECIMAL(5,2) NOT NULL COMMENT '身高(cm)',
    weight DECIMAL(5,2) NOT NULL COMMENT '体重(kg)',
    activity_level ENUM('SEDENTARY', 'LIGHT', 'MODERATE', 'HEAVY', 'VERY_HEAVY') NOT NULL COMMENT '活动水平',
    core_demand ENUM('WEIGHT_LOSS', 'MUSCLE_GAIN', 'MAINTAIN', 'HEALTH_IMPROVEMENT') NOT NULL COMMENT '核心诉求',
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建用户特殊人群关联表
CREATE TABLE IF NOT EXISTS user_profile_special_population (
    user_profile_id BIGINT NOT NULL,
    special_population ENUM('DIABETES', 'HYPERTENSION', 'HYPERURICEMIA', 'PREGNANT', 'CHILD', 'ELDERLY') NOT NULL,
    PRIMARY KEY (user_profile_id, special_population),
    FOREIGN KEY (user_profile_id) REFERENCES user_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建用户过敏源关联表
CREATE TABLE IF NOT EXISTS user_profile_allergies (
    user_profile_id BIGINT NOT NULL,
    allergy ENUM('NUTS', 'SEAFOOD', 'EGGS', 'SOYBEAN', 'WHEAT') NOT NULL,
    PRIMARY KEY (user_profile_id, allergy),
    FOREIGN KEY (user_profile_id) REFERENCES user_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

