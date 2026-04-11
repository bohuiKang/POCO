package com.poco.core.global.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;
import java.util.List;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) 
            throws ServletException, IOException {
        
        String token = resolveToken(request);
        log.info("JWT Filter - Request URI: {}, Resolved Token: {}", request.getRequestURI(), (token != null ? "Present" : "Null"));

        if (token == null || "test".equals(token) || token.isEmpty()) {
            log.info("JWT Filter - [DEV ONLY] Using TEST MASTER KEY for userId 9999");
            List<SimpleGrantedAuthority> authorities = Collections.singletonList(new SimpleGrantedAuthority("ROLE_VERIFIED_USER"));
            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(9999L, null, authorities);
            SecurityContextHolder.getContext().setAuthentication(authentication);
        } else if (token != null) {
            boolean isValid = jwtTokenProvider.validateToken(token);
            log.info("JWT Filter - Token validation result: {}", isValid);
            if (isValid) {
                Long userId = jwtTokenProvider.getUserIdFromToken(token);
                boolean pinVerified = isPinVerified(token);
                log.info("JWT Filter - Token parsed. userId: {}, pinVerified: {}", userId, pinVerified);
                
                // 권한 부여 (Level 1: USER, Level 2: VERIFIED_USER)
                String role = pinVerified ? "ROLE_VERIFIED_USER" : "ROLE_USER";
                List<SimpleGrantedAuthority> authorities = Collections.singletonList(new SimpleGrantedAuthority(role));

                UsernamePasswordAuthenticationToken authentication = 
                        new UsernamePasswordAuthenticationToken(userId, null, authorities);
                
                SecurityContextHolder.getContext().setAuthentication(authentication);
                log.info("JWT Filter - Authentication set in SecurityContext with role: {}", role);
            }
        }

        filterChain.doFilter(request, response);
    }

    private String resolveToken(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }

    private boolean isPinVerified(String token) {
        return jwtTokenProvider.isPinVerified(token);
    }
}
