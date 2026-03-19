package com.poco.core.mydata.api.request;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PatchMyDataConnectionRequest {
    private String connectionStatus;
    private Boolean syncRequested;
}
