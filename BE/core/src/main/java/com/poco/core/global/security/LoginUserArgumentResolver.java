package com.poco.core.global.security;

import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.core.MethodParameter;
import org.springframework.stereotype.Component;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;

@Component
@RequiredArgsConstructor
public class LoginUserArgumentResolver implements HandlerMethodArgumentResolver {

    @Override
    public boolean supportsParameter(MethodParameter parameter) {
        boolean hasLoginUserAnnotation = parameter.hasParameterAnnotation(LoginUser.class);
        boolean isLongType = Long.class.isAssignableFrom(parameter.getParameterType());
        return hasLoginUserAnnotation && isLongType;
    }

    @Override
    public Object resolveArgument(@org.springframework.lang.NonNull MethodParameter parameter, @org.springframework.lang.NonNull ModelAndViewContainer mavContainer,
                                  @org.springframework.lang.NonNull NativeWebRequest webRequest, @org.springframework.lang.NonNull WebDataBinderFactory binderFactory) {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !(authentication.getPrincipal() instanceof Long)) {
            throw new CustomException(ErrorCode.UNAUTHORIZED, "인증 정보가 유실되었거나 유효하지 않습니다.");
        }

        return authentication.getPrincipal();
    }
}
