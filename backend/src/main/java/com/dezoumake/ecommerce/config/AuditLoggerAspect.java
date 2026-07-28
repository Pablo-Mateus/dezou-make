package com.dezoumake.ecommerce.config;

import jakarta.servlet.http.HttpServletRequest;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Aspect
@Component
public class AuditLoggerAspect {

    private static final Logger logger = LoggerFactory.getLogger(AuditLoggerAspect.class);

    @AfterReturning(pointcut = "execution(* com.dezoumake.ecommerce.infrastructure.web.AuthController.login(..))")
    public void logLoginAction(JoinPoint joinPoint) {
        logAction("LOGIN_ATTEMPT_SUCCESS");
    }

    @AfterReturning(pointcut = "execution(* com.dezoumake.ecommerce.infrastructure.web.ProductController.createProduct(..))")
    public void logProductCreation(JoinPoint joinPoint) {
        logAction("PRODUCT_CREATED");
    }

    @AfterReturning(pointcut = "execution(* com.dezoumake.ecommerce.infrastructure.web.ProductController.deleteProduct(..))")
    public void logProductDeletion(JoinPoint joinPoint) {
        logAction("PRODUCT_DELETED");
    }

    private void logAction(String action) {
        String username = "Anonymous";
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated() && !authentication.getPrincipal().equals("anonymousUser")) {
            username = authentication.getName();
        }

        String ipAddress = "Unknown";
        ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attributes != null) {
            HttpServletRequest request = attributes.getRequest();
            ipAddress = getClientIp(request);
        }

        logger.info("AUDIT | Action: {} | User: {} | IP: {}", action, username, ipAddress);
    }

    private String getClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
