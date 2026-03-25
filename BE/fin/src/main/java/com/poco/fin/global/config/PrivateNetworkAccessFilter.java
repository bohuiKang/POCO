package com.poco.fin.global.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Chrome Private Network Access 정책 대응.
 * file:// 에서 localhost로의 fetch 요청이 차단되지 않도록
 * OPTIONS preflight에 Allow-Private-Network 헤더를 추가합니다.
 */
@Component
public class PrivateNetworkAccessFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            response.setHeader("Access-Control-Allow-Private-Network", "true");
        }
        chain.doFilter(request, response);
    }
}
