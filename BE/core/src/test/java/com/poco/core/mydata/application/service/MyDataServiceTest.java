package com.poco.core.mydata.application.service;

import com.poco.core.auth.api.facade.AuthQueryFacade;
import com.poco.core.auth.api.facade.UserCommandFacade;
import com.poco.core.auth.api.response.UserSummaryResponse;
import com.poco.core.auth.api.common.OnboardingStatus;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.mydata.api.request.ConnectMyDataRequest;
import com.poco.core.mydata.api.response.FinancialInstitutionResponse;
import com.poco.core.mydata.api.response.MyDataConnectionResponse;
import com.poco.core.mydata.domain.model.MyDataConnection;
import com.poco.core.mydata.domain.model.MyDataConnectionRepository;
import com.poco.core.mydata.domain.model.MyDataConnectionStatus;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MyDataServiceTest {

    @Mock
    private MyDataConnectionRepository myDataConnectionRepository;

    @Mock
    private AuthQueryFacade authQueryFacade;

    @Mock
    private UserCommandFacade userCommandFacade;

    @Mock
    private MyDataSyncService myDataSyncService;

    @InjectMocks
    private MyDataService myDataService;

    @Test
    @DisplayName("금융사 목록 조회 테스트")
    void getFinancialInstitutions() {
        List<FinancialInstitutionResponse> response = myDataService.getFinancialInstitutions();
        assertThat(response).isNotEmpty();
        assertThat(response.get(0).getInstitutionName()).isEqualTo("한국은행");
    }

    @Test
    @DisplayName("마이데이터 연동 성공 테스트")
    void connectMyData_Success() {
        // given
        Long userId = 1L;
        Long bankUserId = 100L;
        ConnectMyDataRequest request = mock(ConnectMyDataRequest.class);
        UserSummaryResponse user = mock(UserSummaryResponse.class);
        given(user.getBankUserId()).willReturn(bankUserId);
        given(authQueryFacade.getUserById(userId)).willReturn(user);
        given(myDataConnectionRepository.findByBankUserId(bankUserId)).willReturn(Optional.empty());
        
        MyDataConnection connection = MyDataConnection.create(bankUserId);
        ReflectionTestUtils.setField(connection, "mydataConnectionId", 1L);
        given(myDataConnectionRepository.save(any(MyDataConnection.class))).willReturn(connection);

        // when
        MyDataConnectionResponse response = myDataService.connectMyData(userId, request);

        // then
        assertThat(response.getMydataConnectionId()).isEqualTo(1L);
        assertThat(response.getConnectionStatus()).isEqualTo(MyDataConnectionStatus.CONNECTED.name());
        verify(userCommandFacade).updateOnboardingStatus(userId, OnboardingStatus.MYDATA_CONNECTED);
    }

    @Test
    @DisplayName("마이데이터 연동 실패 - 은행 계정 미연동")
    void connectMyData_Fail_NoBankUserId() {
        // given
        Long userId = 1L;
        ConnectMyDataRequest request = mock(ConnectMyDataRequest.class);
        UserSummaryResponse user = mock(UserSummaryResponse.class);
        given(user.getBankUserId()).willReturn(null);
        given(authQueryFacade.getUserById(userId)).willReturn(user);

        // when & then
        assertThatThrownBy(() -> myDataService.connectMyData(userId, request))
                .isInstanceOf(CustomException.class)
                .hasFieldOrPropertyWithValue("errorCode", ErrorCode.INVALID_INPUT_VALUE);
    }

    @Test
    @DisplayName("마이데이터 연동 정보 조회 테스트")
    void getMyDataConnection_Success() {
        // given
        Long userId = 1L;
        Long bankUserId = 100L;
        UserSummaryResponse user = mock(UserSummaryResponse.class);
        given(user.getBankUserId()).willReturn(bankUserId);
        given(authQueryFacade.getUserById(userId)).willReturn(user);

        MyDataConnection connection = MyDataConnection.create(bankUserId);
        ReflectionTestUtils.setField(connection, "mydataConnectionId", 1L);
        given(myDataConnectionRepository.findByBankUserId(bankUserId)).willReturn(Optional.of(connection));

        // when
        MyDataConnectionResponse response = myDataService.getMyDataConnection(userId);

        // then
        assertThat(response.getMydataConnectionId()).isEqualTo(1L);
    }

    @Test
    @DisplayName("마이데이터 연동 식별자로 조회 테스트")
    void getMyDataConnectionById_Success() {
        // given
        Long userId = 1L;
        Long bankUserId = 100L;
        Long connectionId = 1L;
        UserSummaryResponse user = mock(UserSummaryResponse.class);
        given(user.getBankUserId()).willReturn(bankUserId);
        given(authQueryFacade.getUserById(userId)).willReturn(user);

        MyDataConnection connection = MyDataConnection.create(bankUserId);
        ReflectionTestUtils.setField(connection, "mydataConnectionId", connectionId);
        given(myDataConnectionRepository.findById(connectionId)).willReturn(Optional.of(connection));

        // when
        MyDataConnectionResponse response = myDataService.getMyDataConnectionById(userId, connectionId);

        // then
        assertThat(response.getMydataConnectionId()).isEqualTo(connectionId);
    }

    @Test
    @DisplayName("마이데이터 연동 식별자로 해제 테스트")
    void disconnectMyData_Success() {
        // given
        Long userId = 1L;
        Long bankUserId = 100L;
        Long connectionId = 1L;
        UserSummaryResponse user = mock(UserSummaryResponse.class);
        given(user.getBankUserId()).willReturn(bankUserId);
        given(authQueryFacade.getUserById(userId)).willReturn(user);

        MyDataConnection connection = MyDataConnection.create(bankUserId);
        ReflectionTestUtils.setField(connection, "mydataConnectionId", connectionId);
        given(myDataConnectionRepository.findById(connectionId)).willReturn(Optional.of(connection));

        // when
        myDataService.disconnectMyData(userId, connectionId);

        // then
        assertThat(connection.getConnectionStatus()).isEqualTo(MyDataConnectionStatus.DISCONNECTED);
    }
}
