package com.poco.core.global.security;

import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.core.MethodParameter;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;

@Component
@RequiredArgsConstructor
public class LoginUserArgumentResolver implements HandlerMethodArgumentResolver {

    private final JwtTokenProvider jwtTokenProvider;

    @Override
    public boolean supportsParameter(MethodParameter parameter) {
        boolean hasLoginUserAnnotation = parameter.hasParameterAnnotation(LoginUser.class);
        boolean isLongType = Long.class.isAssignableFrom(parameter.getParameterType());
        return hasLoginUserAnnotation && isLongType;
    }

    @Override
    public Object resolveArgument(@org.springframework.lang.NonNull MethodParameter parameter, @org.springframework.lang.NonNull ModelAndViewContainer mavContainer,
                                  @org.springframework.lang.NonNull NativeWebRequest webRequest, @org.springframework.lang.NonNull WebDataBinderFactory binderFactory) {

        String authHeader = webRequest.getHeader("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new CustomException(ErrorCode.UNAUTHORIZED, "요청에 인증 토큰이 포함되지 않았습니다.");
        }

        String token = authHeader.substring(7);
        try {
            return jwtTokenProvider.getUserIdFromToken(token);
        } catch (Exception e) {
            throw new CustomException(ErrorCode.UNAUTHORIZED, "유효하지 않거나 만료된 인증 토큰입니다.");
        }
    }
}
