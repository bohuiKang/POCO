package com.poco.core.mydata.api.response;

import com.poco.core.mydata.domain.model.MyDataConnection;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Schema(description = "마이데이터 연동 정보 응답")
public class MyDataConnectionResponse {

    @Schema(description = "연동 식별자", example = "1")
    private Long mydataConnectionId;

    @Schema(description = "사용자 식별자", example = "1")
    private Long userId;

    @Schema(description = "기관 식별자", example = "shinhan")
    private String institutionId;

    @Schema(description = "연동 상태 (CONNECTED, DISCONNECTED, REVOKED)", example = "CONNECTED")
    private String connectionStatus;

    @Schema(description = "연동 시각")
    private LocalDateTime connectedAt;

    @Schema(description = "마지막 동기화 시각")
    private LocalDateTime lastSyncedAt;

    public static MyDataConnectionResponse from(MyDataConnection connection, Long userId) {
        return MyDataConnectionResponse.builder()
                .mydataConnectionId(connection.getMydataConnectionId())
                .userId(userId)
                .institutionId(connection.getInstitutionId())
                .connectionStatus(connection.getConnectionStatus().name())
                .connectedAt(connection.getConnectedAt())
                .lastSyncedAt(connection.getLastSyncedAt())
                .build();
    }
}
