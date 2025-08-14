package com.nutrition.config;

import com.nutrition.common.BaseContext;
import com.nutrition.entity.User;
import com.nutrition.repository.UserRepository;
import com.nutrition.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class JwtInterceptor implements HandlerInterceptor {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // 获取请求头中的Authorization
        String authHeader = request.getHeader("Authorization");
        
        // 如果是OPTIONS请求（预检请求），直接放行
        if (!(handler instanceof HandlerMethod)) {
            //当前拦截到的不是动态方法，直接放行
            return true;
        }
        
        // 检查是否需要JWT验证的路径
        String requestURI = request.getRequestURI();
        if (isPublicPath(requestURI)) {
            return true;
        }
        
        // 验证Authorization头
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            return false;
        }
        
        // 提取token
        String token = authHeader.substring(7);
        
        try {
            // 验证token
            if (jwtUtil.isTokenExpired(token)) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                return false;
            }
            
            // 从token中获取用户名
            String username = jwtUtil.getUsernameFromToken(token);
            
            // 根据用户名查找用户
            User user = userRepository.findByUsername(username).get();
            if (user == null) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                return false;
            }
            
            // 设置当前用户ID到ThreadLocal
            BaseContext.setCurrentId(user.getId());
            
            return true;
            
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            return false;
        }
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) throws Exception {
        // 请求完成后清理ThreadLocal，防止内存泄漏
        BaseContext.removeCurrentId();
    }

    /**
     * 判断是否为公开路径（不需要JWT验证）
     */
    private boolean isPublicPath(String requestURI) {
        return requestURI.startsWith("/auth/") || 
               requestURI.startsWith("/static/") || 
               requestURI.equals("/") ||
               requestURI.endsWith(".html") ||
               requestURI.endsWith(".css") ||
               requestURI.endsWith(".js");
    }
}
