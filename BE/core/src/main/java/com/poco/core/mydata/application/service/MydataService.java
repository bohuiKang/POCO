package com.poco.core.mydata.application.service;

import com.poco.core.auth.api.facade.AuthQueryFacade;
import com.poco.core.auth.api.facade.UserCommandFacade;
import com.poco.core.auth.domain.model.User;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.mydata.api.request.ConnectMyDataRequest;
import com.poco.core.mydata.api.response.FinancialInstitutionResponse;
import com.poco.core.mydata.api.response.MyDataConnectionResponse;
import com.poco.core.mydata.domain.model.MyDataConnection;
import com.poco.core.mydata.domain.model.MyDataConnectionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MyDataService {

    private final MyDataConnectionRepository myDataConnectionRepository;
    private final AuthQueryFacade authQueryFacade;
    private final UserCommandFacade userCommandFacade;

    public List<FinancialInstitutionResponse> getFinancialInstitutions() {
        // 임시 하드코딩된 금융사 목록 (추후 DB 또는 외부 API 연동)
        return Arrays.asList(
                FinancialInstitutionResponse.builder().institutionCode("001").institutionName("한국은행").institutionType("BANK").build(),
                FinancialInstitutionResponse.builder().institutionCode("088").institutionName("신한은행").institutionType("BANK").build(),
                FinancialInstitutionResponse.builder().institutionCode("020").institutionName("우리은행").institutionType("BANK").build(),
                FinancialInstitutionResponse.builder().institutionCode("004").institutionName("KB국민은행").institutionType("BANK").build(),
                FinancialInstitutionResponse.builder().institutionCode("003").institutionName("IBK기업은행").institutionType("BANK").build(),
                FinancialInstitutionResponse.builder().institutionCode("011").institutionName("NH농협은행").institutionType("BANK").build(),
                FinancialInstitutionResponse.builder().institutionCode("081").institutionName("하나은행").institutionType("BANK").build(),
                FinancialInstitutionResponse.builder().institutionCode("027").institutionName("씨티은행").institutionType("BANK").build()
        );
    }

    @Transactional
    public MyDataConnectionResponse connectMyData(Long userId, ConnectMyDataRequest request) {
        User user = authQueryFacade.getUserById(userId);
        Long bankUserId = user.getBankUserId();
        
        if (bankUserId == null) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "은행 계정 연동이 먼저 수행되어야 합니다.");
        }

        MyDataConnection connection = myDataConnectionRepository.findByBankUserId(bankUserId)
                .orElseGet(() -> MyDataConnection.create(bankUserId));

        if (connection.getMydataConnectionId() != null) {
            connection.reconnect();
        }

        MyDataConnection saved = myDataConnectionRepository.save(connection);

        // 온보딩 상태 업데이트
        userCommandFacade.updateOnboardingStatus(userId, User.OnboardingStatus.MYDATA_CONNECTED);

        return MyDataConnectionResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public MyDataConnectionResponse getMyDataConnection(Long userId) {
        User user = authQueryFacade.getUserById(userId);
        Long bankUserId = user.getBankUserId();

        if (bankUserId == null) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융 계정 연동 정보가 없습니다.");
        }

        return myDataConnectionRepository.findByBankUserId(bankUserId)
                .map(MyDataConnectionResponse::from)
                .orElseThrow(() -> new CustomException(ErrorCode.INVALID_INPUT_VALUE, "마이데이터 연동 정보를 찾을 수 없습니다."));
    }

    @Transactional(readOnly = true)
    public MyDataConnectionResponse getMyDataConnectionById(Long userId, Long connectionId) {
        User user = authQueryFacade.getUserById(userId);
        Long bankUserId = user.getBankUserId();

        MyDataConnection connection = myDataConnectionRepository.findById(connectionId)
                .orElseThrow(() -> new CustomException(ErrorCode.INVALID_INPUT_VALUE, "마이데이터 연동 정보를 찾을 수 없습니다."));

        if (!connection.getBankUserId().equals(bankUserId)) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "해당 연동 정보에 대한 권한이 없습니다.");
        }

        return MyDataConnectionResponse.from(connection);
    }

    @Transactional
    public void disconnectMyData(Long userId, Long connectionId) {
        User user = authQueryFacade.getUserById(userId);
        Long bankUserId = user.getBankUserId();

        MyDataConnection connection = myDataConnectionRepository.findById(connectionId)
                .orElseThrow(() -> new CustomException(ErrorCode.INVALID_INPUT_VALUE, "마이데이터 연동 정보를 찾을 수 없습니다."));

        if (!connection.getBankUserId().equals(bankUserId)) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "해당 연동 정보에 대한 권한이 없습니다.");
        }

        connection.disconnect();
    }
}
