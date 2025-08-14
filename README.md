# 营养计划后端服务

基于Spring Boot 3.4.5的用户认证后端服务，支持用户注册、登录功能。

## 技术栈

- Spring Boot 3.4.5
- Spring Data JPA
- MySQL 8.0
- JWT (JSON Web Token)
- BCrypt 密码加密
- Maven

## 功能特性

- 用户注册
- 用户登录（支持用户名或邮箱登录）
- JWT Token认证
- 密码加密存储
- 参数验证
- 全局异常处理
- 跨域支持

## 环境要求

- JDK 17+
- MySQL 8.0+
- Maven 3.6+

## 快速开始

### 1. 数据库配置

1. 创建MySQL数据库：
```sql
CREATE DATABASE nutrition_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. 执行初始化脚本：
```sql
source database/init.sql
```

### 2. 配置文件

修改 `src/main/resources/application.yml` 中的数据库连接信息：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/nutrition_db?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
    username: your_username
    password: your_password
```

### 3. 运行项目

```bash
# 编译项目
mvn clean compile

# 运行项目
mvn spring-boot:run
```

或者直接运行主类 `NutritionBackendApplication`

### 4. 测试接口

项目启动后，可以通过以下接口进行测试：

#### 用户注册
```bash
POST http://localhost:8080/auth/register
Content-Type: application/json

{
    "username": "testuser",
    "email": "test@example.com",
    "password": "123456"
}
```

#### 用户登录
```bash
POST http://localhost:8080/auth/login
Content-Type: application/json

{
    "username": "testuser",
    "password": "123456"
}
```

#### 检查用户名是否可用
```bash
GET http://localhost:8080/auth/check-username?username=testuser
```

#### 检查邮箱是否可用
```bash
GET http://localhost:8080/auth/check-email?email=test@example.com
```

## API接口说明

### 认证接口

| 接口 | 方法 | 描述 |
|------|------|------|
| `/auth/register` | POST | 用户注册 |
| `/auth/login` | POST | 用户登录 |
| `/auth/check-username` | GET | 检查用户名是否可用 |
| `/auth/check-email` | GET | 检查邮箱是否可用 |

### 请求/响应格式

所有接口都使用统一的响应格式：

```json
{
    "success": true,
    "message": "操作成功",
    "data": {
        // 具体数据
    }
}
```

## 项目结构

```
src/main/java/com/nutrition/
├── NutritionBackendApplication.java    # 主启动类
├── config/                             # 配置类
│   └── WebConfig.java
├── controller/                         # 控制器
│   └── AuthController.java
├── dto/                               # 数据传输对象
│   ├── ApiResponse.java
│   ├── LoginRequest.java
│   ├── LoginResponse.java
│   └── RegisterRequest.java
├── entity/                            # 实体类
│   └── User.java
├── exception/                         # 异常处理
│   └── GlobalExceptionHandler.java
├── repository/                        # 数据访问层
│   └── UserRepository.java
├── service/                          # 服务层
│   ├── UserService.java
│   └── impl/UserServiceImpl.java
└── util/                             # 工具类
    ├── JwtUtil.java
    └── PasswordUtil.java
```

## 注意事项

1. 确保MySQL服务已启动
2. 检查数据库连接配置是否正确
3. 前端需要配置正确的API地址
4. JWT密钥可以在配置文件中修改

## 测试账号

系统预置了两个测试账号：

- 用户名：admin，密码：123456
- 用户名：test，密码：123456
