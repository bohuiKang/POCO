package com.poco.core.mydata.application.service;

import com.poco.core.auth.api.common.OnboardingStatus;
import com.poco.core.auth.api.facade.AuthQueryFacade;
import com.poco.core.auth.api.facade.UserCommandFacade;
import com.poco.core.auth.api.response.UserSummaryResponse;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.mydata.api.request.ConnectMyDataRequest;
import com.poco.core.mydata.api.request.PatchMyDataConnectionRequest;
import com.poco.core.mydata.api.response.FinancialInstitutionResponse;
import com.poco.core.mydata.api.response.MyDataConnectionResponse;
import com.poco.core.mydata.domain.model.MyDataConnection;
import com.poco.core.mydata.domain.model.MyDataConnectionRepository;
import com.poco.core.certificate.application.service.CertificateService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.poco.core.mydata.domain.model.FinancialInstitution;
import com.poco.core.mydata.domain.repository.FinancialInstitutionRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MyDataService {

    private final MyDataConnectionRepository myDataConnectionRepository;
    private final AuthQueryFacade authQueryFacade;
    private final UserCommandFacade userCommandFacade;
    private final MyDataSyncService myDataSyncService;
    private final FinancialInstitutionRepository financialInstitutionRepository;
    private final CertificateService certificateService;

    @Transactional(readOnly = true)
    public List<FinancialInstitutionResponse> getFinancialInstitutions(String integrationType) {
        List<FinancialInstitution> institutions;
        if (integrationType != null && !integrationType.isBlank()) {
            institutions = financialInstitutionRepository.findByIntegrationTypesContaining(integrationType);
        } else {
            institutions = financialInstitutionRepository.findAll();
        }
        return institutions.stream()
                .map(fi -> FinancialInstitutionResponse.builder()
                        .institutionId(fi.getInstitutionId())
                        .institutionName(fi.getInstitutionName())
                        .integrationTypes(fi.getIntegrationTypes())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional
    public MyDataConnectionResponse connectMyData(Long userId, ConnectMyDataRequest request) {
        // 1. PIN 검증 (명시적 인증)
        certificateService.verifyPin(userId, request.getPin());

        UserSummaryResponse user = authQueryFacade.getUserById(userId);
        Long bankUserId = user.getBankUserId();
        
        if (bankUserId == null) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "은행 계정 연동이 먼저 수행되어야 합니다.");
        }

        // 2. 다중 기관 연동 처리
        if (request.getInstitutionIds() == null || request.getInstitutionIds().isEmpty()) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "연동할 금융사를 최소 하나 이상 선택해야 합니다.");
        }

        MyDataConnection lastSaved = null;
        for (String institutionId : request.getInstitutionIds()) {
            MyDataConnection connection = myDataConnectionRepository.findByBankUserIdAndInstitutionId(bankUserId, institutionId)
                    .orElseGet(() -> MyDataConnection.create(bankUserId, institutionId));

            if (connection.getMyDataConnectionId() != null) {
                connection.reconnect();
            }

            lastSaved = myDataConnectionRepository.save(connection);
        }

        // 3. 데이터 동기화 실행 (일괄 동기화)
        try {
            myDataSyncService.syncAll(bankUserId);
        } catch (Exception e) {
            // 동기화 실패 시에도 연동 자체는 유지하되 로그 기록 (또는 정책에 따라 예외 재발생 가능)
            // 여기서는 일단 에러 추적을 위해 로그만 남기거나 에러를 던질 수 있음. 
            // 현재는 500 에러의 원인을 찾기 위해 예외를 래핑해서 던짐.
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR, "데이터 동기화 중 오류가 발생했습니다: " + e.getMessage());
        }

        // 4. 온보딩 상태 업데이트
        userCommandFacade.updateOnboardingStatus(userId, OnboardingStatus.MY_DATA_CONNECTED);

        return MyDataConnectionResponse.from(lastSaved, userId);
    }

    @Transactional(readOnly = true)
    public List<MyDataConnectionResponse> getUsersMyDataConnections(Long userId) {
        Long bankUserId = getBankUserId(userId);
        return myDataConnectionRepository.findAllByBankUserId(bankUserId).stream()
                .map(conn -> MyDataConnectionResponse.from(conn, userId))
                .collect(Collectors.toList());
    }

    public MyDataConnectionResponse getMyDataConnectionById(Long userId, Long connectionId) {
        return MyDataConnectionResponse.from(getAndVerifyConnection(userId, connectionId), userId);
    }

    @Transactional
    public MyDataConnectionResponse patchMyDataConnection(Long userId, Long connectionId, PatchMyDataConnectionRequest request) {
        MyDataConnection connection = getAndVerifyConnection(userId, connectionId);
        
        if (request.getSyncRequested() != null && request.getSyncRequested()) {
            myDataSyncService.syncAll(connection.getBankUserId());
            connection.updateSyncTime();
        }
        
        // 추가적인 상태 갱신 로직이 필요하다면 여기서 처리
        
        return MyDataConnectionResponse.from(connection, userId);
    }

    @Transactional
    public void disconnectMyData(Long userId, Long connectionId) {
        getAndVerifyConnection(userId, connectionId).disconnect();
    }

    private Long getBankUserId(Long userId) {
        UserSummaryResponse user = authQueryFacade.getUserById(userId);
        Long bankUserId = user.getBankUserId();
        if (bankUserId == null) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융 계정 연동 정보가 없습니다.");
        }
        return bankUserId;
    }

    private MyDataConnection getAndVerifyConnection(Long userId, Long connectionId) {
        Long bankUserId = getBankUserId(userId);

        MyDataConnection connection = myDataConnectionRepository.findById(connectionId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND, "마이데이터 연동 정보를 찾을 수 없습니다."));

        if (!connection.getBankUserId().equals(bankUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN, "해당 연동 정보에 대한 권한이 없습니다.");
        }
        return connection;
    }
}
