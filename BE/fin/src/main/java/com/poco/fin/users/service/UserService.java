package com.poco.fin.users.service;

import com.poco.fin.global.exception.ErrorCode;
import com.poco.fin.global.exception.FinException;
import com.poco.fin.global.response.PageResponse;
import com.poco.fin.users.domain.BankUser;
import com.poco.fin.users.dto.CreateUserRequest;
import com.poco.fin.users.dto.UserResponse;
import com.poco.fin.users.repository.BankUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
public class UserService {

    private final BankUserRepository bankUserRepository;

    @Transactional
    public UserResponse createUser(CreateUserRequest request) {
        if (bankUserRepository.existsByPhoneNumber(request.phoneNumber())) {
            throw new FinException(ErrorCode.DUPLICATE_PHONE_NUMBER);
        }
        BankUser user = BankUser.builder()
                .name(request.name())
                .phoneNumber(request.phoneNumber())
                .build();
        return UserResponse.from(bankUserRepository.save(user));
    }

    @Transactional(readOnly = true)
    public UserResponse getUser(Long userId) {
        return bankUserRepository.findById(userId)
                .map(UserResponse::from)
                .orElseThrow(() -> new FinException(ErrorCode.BANK_USER_NOT_FOUND));
    }

    @Transactional(readOnly = true)
    public PageResponse<UserResponse> listUsers(int page, int size) {
        return PageResponse.from(
                bankUserRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size))
                        .map(UserResponse::from)
        );
    }
}
