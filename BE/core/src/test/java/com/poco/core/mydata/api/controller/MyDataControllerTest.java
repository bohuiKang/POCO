package com.poco.core.mydata.api.controller;

import com.poco.core.global.security.JwtTokenProvider;
import com.poco.core.global.security.LoginUserArgumentResolver;
import com.poco.core.mydata.api.request.ConnectMyDataRequest;
import com.poco.core.mydata.api.response.FinancialInstitutionResponse;
import com.poco.core.mydata.api.response.MyDataConnectionResponse;
import com.poco.core.mydata.application.service.MyDataService;
import com.poco.core.mydata.domain.model.MyDataConnectionStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(MyDataController.class)
@AutoConfigureMockMvc(addFilters = false) // Security Filter 무시
class MyDataControllerTest {

        @Autowired
        private MockMvc mockMvc;

        @MockitoBean
        private MyDataService myDataService;

        @MockitoBean
        private LoginUserArgumentResolver loginUserArgumentResolver;

        @MockitoBean
        private JwtTokenProvider jwtTokenProvider;

        @BeforeEach
        void setUp() throws Exception {
                // LoginUserArgumentResolver가 항상 userId 1L을 반환하도록 설정
                given(loginUserArgumentResolver.supportsParameter(any())).willReturn(true);
                given(loginUserArgumentResolver.resolveArgument(any(), any(), any(), any())).willReturn(1L);
        }

        @Test
        @DisplayName("금융사 목록 조회 API 테스트")
        void getFinancialInstitutions() throws Exception {
                // given
                List<FinancialInstitutionResponse> institutions = List.of(
                                FinancialInstitutionResponse.builder().institutionId("001").institutionName("한국은행")
                                                .build());
                given(myDataService.getFinancialInstitutions(null)).willReturn(institutions);

                // when & then
                mockMvc.perform(get("/api/v1/financial-institutions"))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.data[0].institutionName").value("한국은행"));
        }

        @Test
        @DisplayName("마이데이터 연동 API 테스트")
        void connectMyData() throws Exception {
                // given
                MyDataConnectionResponse response = MyDataConnectionResponse.builder()
                                .myDataConnectionId(1L)
                                .connectionStatus(MyDataConnectionStatus.CONNECTED.name())
                                .connectedAt(LocalDateTime.now())
                                .build();
                given(myDataService.connectMyData(anyLong(), any(ConnectMyDataRequest.class))).willReturn(response);

                // when & then
                mockMvc.perform(post("/api/v1/my-data-connections")
                                .content("{\"institutionCodes\": [\"001\"]}")
                                .contentType(MediaType.APPLICATION_JSON))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.data.myDataConnectionId").value(1));
        }

        @Test
        @DisplayName("마이데이터 연동 식별자로 조회 API 테스트")
        void getMyDataConnectionById() throws Exception {
                // given
                MyDataConnectionResponse response = MyDataConnectionResponse.builder()
                                .myDataConnectionId(1L)
                                .connectionStatus(MyDataConnectionStatus.CONNECTED.name())
                                .build();
                given(myDataService.getMyDataConnectionById(anyLong(), anyLong())).willReturn(response);

                // when & then
                mockMvc.perform(get("/api/v1/my-data-connections/1"))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.data.myDataConnectionId").value(1));
        }
}
